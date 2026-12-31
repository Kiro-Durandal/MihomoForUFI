package main

import (
	"bufio"
	"context"
	"encoding/hex"
	"errors"
	"fmt"
	"net/netip"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"strconv"
	"strings"
	"syscall"
	"time"
)

var unavailable = errors.New("无法读取内核套接字归属，请检查 Root 对 /proc/net 和 /proc/PID/fd 的访问权限")

func isBusy(err error) bool { return errors.Is(err, syscall.EADDRINUSE) }

type socket struct {
	proto string
	ip    netip.Addr
	port  int
	owned bool
}
type sockets []socket

// Linux /proc/net shows network addresses as native-endian uint32 words.
// The release target is little-endian Android arm64.
func decodeAddress(word string) (netip.Addr, int, error) {
	var zero netip.Addr
	addr, p, ok := strings.Cut(word, ":")
	if !ok || len(p) != 4 || (len(addr) != 8 && len(addr) != 32) {
		return zero, 0, unavailable
	}
	raw, err := hex.DecodeString(addr)
	if err != nil {
		return zero, 0, unavailable
	}
	for i := 0; i < len(raw); i += 4 {
		raw[i], raw[i+1], raw[i+2], raw[i+3] = raw[i+3], raw[i+2], raw[i+1], raw[i]
	}
	ip, _ := netip.AddrFromSlice(raw)
	port, err := strconv.ParseUint(p, 16, 16)
	if err != nil {
		return zero, 0, unavailable
	}
	return ip.Unmap(), int(port), nil
}
func readSockets(base string, pid int) (sockets, error) {
	owned := map[string]bool{}
	if pid > 1 {
		fd := filepath.Join(base, strconv.Itoa(pid), "fd")
		entries, e := os.ReadDir(fd)
		if e != nil {
			return nil, unavailable
		}
		for _, f := range entries {
			link, err := os.Readlink(filepath.Join(fd, f.Name()))
			if err != nil {
				if os.IsNotExist(err) {
					continue
				} // concurrent close
				return nil, unavailable
			}
			if strings.HasPrefix(link, "socket:[") && strings.HasSuffix(link, "]") {
				owned[link[8:len(link)-1]] = true
			}
		}
	}
	return socketRows(base, owned)
}
func socketRows(base string, owned map[string]bool) (sockets, error) {
	var rows sockets
	for _, name := range []string{"tcp", "udp", "tcp6", "udp6"} {
		f, err := os.Open(filepath.Join(base, "net", name))
		if err != nil {
			return nil, unavailable
		}
		defer f.Close()
		scan := bufio.NewScanner(f)
		if !scan.Scan() || !strings.Contains(scan.Text(), "local_address") {
			return nil, unavailable
		}
		tcp := name[0] == 't'
		for scan.Scan() {
			fields := strings.Fields(scan.Text())
			if len(fields) < 10 {
				return nil, unavailable
			}
			if tcp && fields[3] != "0A" || !tcp && fields[3] != "07" {
				continue
			}
			ip, port, err := decodeAddress(fields[1])
			if err != nil {
				return nil, err
			}
			rows = append(rows, socket{name[:3], ip, port, fields[9] != "0" && owned[fields[9]]})
		}
		if scan.Err() != nil {
			return nil, unavailable
		}
	}
	return rows, nil
}
func (s socket) intersects(a endpoint) bool {
	if s.port != a.port {
		return false
	}
	host, _ := netip.ParseAddr(a.host)
	return a.host == "" || host.IsUnspecified() || s.ip.IsUnspecified() || s.ip == host.Unmap()
}
func (s socket) accepts(a endpoint) bool {
	host, _ := netip.ParseAddr(a.host)
	if a.host == "" || host.IsUnspecified() {
		return s.ip.IsUnspecified() && (a.host != "::" || s.ip.Is6())
	}
	return s.ip == host.Unmap()
}
func (ss sockets) owners(a endpoint, tcpOnly bool) (own, foreign bool) {
	for _, s := range ss {
		if (tcpOnly && s.proto != "tcp") || !s.intersects(a) {
			continue
		}
		if s.owned {
			own = true
		} else {
			foreign = true
		}
	}
	return
}
func (ss sockets) verify(p endpoints) error {
	for i, a := range p {
		for _, proto := range []string{"tcp", "udp"} {
			if i == control && proto == "udp" {
				continue
			}
			found := false
			for _, s := range ss {
				if s.proto != proto || !s.intersects(a) {
					continue
				}
				if !s.owned {
					return fmt.Errorf("%s %s %s 存在其他进程的监听", a.name, proto, a.address())
				}
				if s.accepts(a) {
					found = true
				}
			}
			if !found {
				return fmt.Errorf("未确认当前 Mihomo 持有 %s %s %s", a.name, proto, a.address())
			}
		}
	}
	return nil
}

// When Android restricts /proc, request separate address families to disambiguate *.
// Unattributed sockets always count as foreign. Never infer ownership from a name.
func socketsFromSS(raw string, ipv6 bool, pid int) (sockets, error) {
	rows := sockets{}
	owner := regexp.MustCompile(`\bpid=([0-9]+)[,)]`)
	for _, row := range strings.Split(raw, "\n") {
		f := strings.Fields(row)
		if len(f) == 0 || f[0] == "Netid" {
			continue
		}
		if len(f) < 6 || (f[0] != "tcp" && f[0] != "udp") {
			return nil, unavailable
		}
		if (f[0] == "tcp" && f[1] != "LISTEN") || (f[0] == "udp" && f[1] != "UNCONN") {
			return nil, unavailable
		}
		addr := f[4]
		if strings.HasPrefix(addr, "*:") {
			if ipv6 {
				addr = "[::]" + addr[1:]
			} else {
				addr = "0.0.0.0" + addr[1:]
			}
		}
		ap, err := netip.ParseAddrPort(addr)
		if err != nil || ap.Addr().Is6() != ipv6 {
			return nil, unavailable
		}
		owners := owner.FindAllStringSubmatch(strings.Join(f[6:], " "), -1)
		own := pid > 1 && len(owners) > 0
		for _, m := range owners {
			if m[1] != strconv.Itoa(pid) {
				own = false
			}
		}
		rows = append(rows, socket{f[0], ap.Addr().WithZone("").Unmap(), int(ap.Port()), own})
	}
	return rows, nil
}
func fallbackSockets(pid int) (sockets, error) {
	ctx, cancel := context.WithTimeout(context.Background(), 4*time.Second)
	defer cancel()
	var all sockets
	for _, family := range []string{"-4", "-6"} {
		data, err := exec.CommandContext(ctx, "ss", family, "-lntup").Output()
		if err != nil {
			return nil, unavailable
		}
		rows, err := socketsFromSS(string(data), family == "-6", pid)
		if err != nil {
			return nil, err
		}
		all = append(all, rows...)
	}
	if pid > 1 {
		for _, row := range all {
			if row.owned {
				return all, nil
			}
		}
		return nil, unavailable
	}
	return all, nil
}
func (ss sockets) v6Ready(a endpoint) bool {
	udp, tcp := false, false
	for _, s := range ss {
		if s.port != a.port || !s.ip.Is6() || !s.ip.IsUnspecified() {
			continue
		}
		if !s.owned {
			return false
		}
		if s.proto == "udp" {
			udp = true
		}
		if s.proto == "tcp" {
			tcp = true
		}
	}
	return udp && tcp
}
