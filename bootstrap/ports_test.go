package main

import (
	"fmt"
	"net"
	"net/netip"
	"os"
	"path/filepath"
	"runtime"
	"strconv"
	"strings"
	"testing"
)

func TestPortPlan(t *testing.T) {
	raw, e := os.ReadFile("../config/config.template.yaml")
	if e != nil {
		t.Fatal(e)
	}
	src := strings.ReplaceAll(strings.ReplaceAll(string(raw), "\r\n", "\n"), "\n", "\r\n")
	src = strings.Replace(src, "port: 7892", "port: 7892 # 自定义注释 7892", 1)
	p, e := parsePorts([]byte(src))
	if e != nil {
		t.Fatal(e)
	}
	plan, e := choosePorts(p, func(i int, a endpoint) (bool, error) { return i == control || a.port > 17890, nil })
	if e != nil || plan[mixed].port != 17891 || plan[transparent].port != 17892 || plan[resolver].port != 17893 || plan[control].port != 9099 {
		t.Fatal(plan, e)
	}
	edited, e := rewritePorts([]byte(src), p, plan)
	want := strings.NewReplacer("port: 7892", "port: 17891", "port: 7894", "port: 17892", "':1053'", "':17893'").Replace(src)
	if e != nil || string(edited) != want {
		t.Fatal("non-local YAML edit", e)
	}
	saved, e := parsePorts(edited)
	if e != nil {
		t.Fatal(e)
	}
	again, e := choosePorts(saved, func(i int, a endpoint) (bool, error) { return true, nil })
	if e != nil || again != saved {
		t.Fatal("unstable ports", e)
	}
	if _, err := choosePorts(p, func(i int, a endpoint) (bool, error) { return i != control, nil }); err == nil || !strings.Contains(err.Error(), "9099") {
		t.Fatal("controller reassigned", err)
	}
	if _, err := choosePorts(p, func(i int, a endpoint) (bool, error) { return i == control, nil }); err == nil {
		t.Fatal("exhaustion")
	}
	if _, err := parsePorts([]byte(strings.Replace(src, "f50-tproxy", "legacy", 1))); err != nil {
		t.Fatal("unique legacy tproxy rejected", err)
	}
}

func TestPIDAndProtocol(t *testing.T) {
	data, e := os.ReadFile("../config/config.template.yaml")
	if e != nil {
		t.Fatal(e)
	}
	p, e := parsePorts(data)
	if e != nil {
		t.Fatal(e)
	}
	dir := t.TempDir()
	if _, err := readSockets(dir, 42); err == nil {
		t.Fatal("inaccessible proc accepted")
	}
	dirNet := filepath.Join(dir, "net")
	if err := os.Mkdir(dirNet, 0700); err != nil {
		t.Fatal(err)
	}
	local := "0100007F"
	any6 := strings.Repeat("0", 32)
	row := func(ip string, port, ino int, state string) string {
		return fmt.Sprintf(" 1: %s:%04X 00000000:0000 %s 0:0 0:0 0 0 0 %d 0\n", ip, port, state, ino)
	}
	for name, rows := range map[string]string{
		"tcp":  row(local, 7892, 11, "0A") + row(local, 7892, 99, "01"),
		"udp":  row(local, 7892, 12, "07"),
		"tcp6": row(any6, 7894, 13, "0A") + row(any6, 1053, 15, "0A") + row(any6, 9099, 17, "0A"),
		"udp6": row(any6, 7894, 14, "07") + row(any6, 1053, 16, "07"),
	} {
		if err := os.WriteFile(filepath.Join(dirNet, name), []byte(" sl local_address rem_address st\n"+rows), 0600); err != nil {
			t.Fatal(err)
		}
	}
	owned := map[string]bool{}
	for i := 11; i <= 17; i++ {
		owned[strconv.Itoa(i)] = true
	}
	ss, e := socketRows(dir, owned)
	if e != nil || ss.verify(p) != nil || len(ss) != 7 {
		t.Fatal(ss, e, ss.verify(p))
	}
	for i := 11; i <= 17; i++ {
		delete(owned, strconv.Itoa(i))
		rows, err := socketRows(dir, owned)
		if err != nil || rows.verify(p) == nil {
			t.Fatal("foreign inode accepted", i, err)
		}
		owned[strconv.Itoa(i)] = true
	}
	ss = ss[1:]
	if ss.verify(p) == nil {
		t.Fatal("missing mixed accepted")
	}
	if runtime.GOOS == "linux" {
		fd := filepath.Join(dir, "42", "fd")
		if err := os.MkdirAll(fd, 0700); err != nil {
			t.Fatal(err)
		}
		for ino := range owned {
			if err := os.Symlink("socket:["+ino+"]", filepath.Join(fd, ino)); err != nil {
				t.Fatal(err)
			}
		}
		rows, err := readSockets(dir, 42)
		if err != nil || rows.verify(p) != nil {
			t.Fatal("fd lookup", err)
		}
	}
}

func TestBindBusy(t *testing.T) {
	for _, proto := range []string{"tcp", "udp"} {
		var port int
		if proto == "tcp" {
			l, e := net.Listen("tcp4", "127.0.0.1:0")
			if e != nil {
				t.Fatal(e)
			}
			defer l.Close()
			port = l.Addr().(*net.TCPAddr).Port
		} else {
			l, e := net.ListenPacket("udp4", "127.0.0.1:0")
			if e != nil {
				t.Fatal(e)
			}
			defer l.Close()
			port = l.LocalAddr().(*net.UDPAddr).Port
		}
		if err := tryBind(endpoint{host: "127.0.0.1", port: port}, false); err == nil || (!isBusy(err) && runtime.GOOS != "windows") {
			t.Fatal(proto, err)
		}
	}
}

// A running installation may use the IPv4 wildcard and the hotspot address
// for its controller. Neither address should be rewritten during an upgrade.
func TestLegacyUpgradePorts(t *testing.T) {
	const original = `external-controller: 192.168.0.1:9099
listeners:
  - name: f50-tproxy
    type: tproxy
    listen: 0.0.0.0
    port: 7894
    udp: true
  - name: f50-local
    type: mixed
    listen: 127.0.0.1
    port: 7892
    udp: true
dns:
  enable: true
  listen: ':1053'
  ipv6: true
  fake-ip-range6: fdfe:dcba:9876::1/64
`
	for _, src := range []string{original, strings.ReplaceAll(original, "\n", "\r\n"), strings.ReplaceAll(original, "    udp: true\n", "")} {
		p, err := parsePorts([]byte(src))
		if err != nil {
			t.Fatal(err)
		}
		if p[transparent].host != "0.0.0.0" || p[control].address() != "192.168.0.1:9099" || p[mixed].address() != "127.0.0.1:7892" || p[resolver].port != 1053 {
			t.Fatal("changed endpoint")
		}
		ss := sockets{}
		for i, a := range p {
			host := a.host
			if host == "" {
				host = "::"
			}
			addr := netip.MustParseAddr(host)
			ss = append(ss, socket{"tcp", addr, a.port, true})
			if i != control {
				ss = append(ss, socket{"udp", addr, a.port, true})
			}
		}
		if err = ss.verify(p); err != nil {
			t.Fatal(err)
		}
		plan := func() (endpoints, error) {
			return choosePorts(p, func(i int, a endpoint) (bool, error) {
				_, other := ss.owners(a, i == control)
				return !other, nil
			})
		}
		same, err := plan()
		if err != nil {
			t.Fatal(err)
		}
		got, err := rewritePorts([]byte(src), p, same)
		if err != nil || string(got) != src {
			t.Fatal("upgrade modified a working config", err)
		}
		ss = append(ss, socket{"udp", netip.IPv4Unspecified(), 7894, false})
		if ss.verify(p) == nil {
			t.Fatal("foreign UDP socket accepted")
		}
		moved, err := plan()
		if err != nil {
			t.Fatal(err)
		}
		got, err = rewritePorts([]byte(src), p, moved)
		if err != nil || string(got) != strings.Replace(src, "port: 7894", "port: 17890", 1) {
			t.Fatal("nonlocal change", err)
		}
	}
	for _, bad := range []struct{ from, to, want string }{
		{"listen: 0.0.0.0", "listen: 127.0.0.1", "tproxy.listen"},
		{"listen: 127.0.0.1", "listen: 0.0.0.0", "mixed.listen"},
		{"port: 7894", "port: 0", "tproxy.port"},
		{"udp: true", "udp: false", "udp"},
		{"':1053'", "':70000'", "dns.listen"},
		{"192.168.0.1:9099", "192.168.0.1:abc", "external-controller"},
	} {
		_, err := parsePorts([]byte(strings.Replace(original, bad.from, bad.to, 1)))
		if err == nil || !strings.Contains(err.Error(), bad.want) {
			t.Fatalf("missing diagnostic for %s: %v", bad.want, err)
		}
	}
}
