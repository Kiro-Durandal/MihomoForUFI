package main

import (
	"bytes"
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net"
	"net/url"
	"os"
	"os/exec"
	"os/signal"
	"path/filepath"
	"runtime"
	"strings"
	"syscall"
	"time"
)

type worker struct{ core, curl, dir, link, ua string }

func nonce() string { var b [12]byte; rand.Read(b[:]); return hex.EncodeToString(b[:]) }
func (w worker) write(file, data string) error {
	return os.WriteFile(filepath.Join(w.dir, file), []byte(data), 0600)
}

var failed = errors.New("无法获得有效业务节点")

func quote(s string) string {
	return "\"" + strings.NewReplacer("\\", "\\\\", "\"", "\\\"").Replace(s) + "\""
}
func (w worker) fetch(ctx context.Context, addr, auth string) (feed, error) {
	// URL, token and ephemeral proxy auth never become process arguments or logs.
	cfg := "url = " + quote(w.link) + "\nuser-agent = " + quote(w.ua) + "\nproxy = " + quote(addr) + "\n"
	if addr != "" {
		cfg += "proxy-user = " + quote(auth) + "\nnoproxy = \"\"\n"
	}
	cmd := exec.CommandContext(ctx, w.curl, "-q", "--globoff", "--silent", "--fail", "--location", "--max-redirs", "4", "--proto", "=https", "--proto-redir", "=https", "--connect-timeout", "6", "--max-time", "18", "--max-filesize", fmt.Sprint(limit), "--config", "-")
	cmd.Stdin = strings.NewReader(cfg)
	pipe, e := cmd.StdoutPipe()
	if e != nil || cmd.Start() != nil {
		return feed{}, failed
	}
	data, e := io.ReadAll(io.LimitReader(pipe, limit+1))
	pipe.Close()
	if cmd.Wait() != nil || e != nil || len(data) > limit {
		return feed{}, failed
	}
	return readFeed(data)
}
func (w worker) check(ctx context.Context, nodes []object) bool {
	body := encoded(object{"proxies": nodes, "rules": []string{"MATCH,DIRECT"}})
	if w.write("check.yaml", body) != nil {
		return false
	}
	test, cancel := context.WithTimeout(ctx, 8*time.Second)
	defer cancel()
	return exec.CommandContext(test, w.core, "-t", "-d", w.dir, "-f", filepath.Join(w.dir, "check.yaml")).Run() == nil
}
func (w worker) through(ctx context.Context, n object) (feed, error) {
	// Probe both protocols. An existing local mixed port belongs to another
	// listener, even if it is the production core on this same device.
	port := 0
	addr := ""
	for trial := 0; trial < 12; trial++ {
		target := "127.0.0.1:0"
		if trial == 0 {
			target = "127.0.0.1:7892"
		}
		l, e := net.Listen("tcp4", target)
		if e != nil {
			continue
		}
		u, e := net.ListenPacket("udp4", l.Addr().String())
		if e == nil {
			port = l.Addr().(*net.TCPAddr).Port
			addr = l.Addr().String()
			u.Close()
		}
		l.Close()
		if port != 0 {
			break
		}
	}
	if port == 0 {
		return feed{}, failed
	}
	auth := "micatty:" + nonce()
	// This isolated core has a single egress. Redirects also use that egress.
	proxy := object{"mode": "rule", "allow-lan": false, "bind-address": "127.0.0.1", "mixed-port": port,
		"authentication": []string{auth}, "log-level": "silent", "proxies": []object{n}, "rules": []string{"MATCH," + name(n)}}
	if w.write("relay.yaml", encoded(proxy)) != nil {
		return feed{}, failed
	}
	cmd := exec.CommandContext(ctx, w.core, "-d", w.dir, "-f", filepath.Join(w.dir, "relay.yaml"))
	if cmd.Start() != nil {
		return feed{}, failed
	}
	done := make(chan struct{})
	go func() { cmd.Wait(); close(done) }()
	defer func() { cmd.Process.Kill(); <-done }()
	for i := 0; i < 40; i++ {
		select {
		case <-done:
			return feed{}, failed
		case <-ctx.Done():
			return feed{}, failed
		case <-time.After(100 * time.Millisecond):
		}
		if runtime.GOOS == "android" || runtime.GOOS == "linux" {
			table, err := readSockets("/proc", cmd.Process.Pid)
			if err != nil {
				return feed{}, err
			}
			a := endpoint{host: "127.0.0.1", port: port}
			own, foreign := table.owners(a, true)
			if foreign {
				return feed{}, failed
			}
			if !own {
				continue
			}
		}
		c, err := net.DialTimeout("tcp4", addr, 100*time.Millisecond)
		if err == nil {
			c.Close()
			return w.fetch(ctx, "http://"+addr, auth)
		}
	}
	return feed{}, failed
}

func (w worker) prepare(ctx context.Context, raw, mode string) error {
	base, old, e := strip(raw)
	if e != nil {
		return e
	}
	d, e := document([]byte(base))
	if e != nil {
		return e
	}
	m := provider(d)
	if old != "" {
		if e = w.write("old", old); e != nil {
			return e
		}
	}
	if mode == "STAGE_CLEAR" {
		if old == "" {
			return modified
		}
		return w.write("candidate", base)
	}
	if mode != "STAGE_TWO" {
		return layout
	}
	w.link = get(m, "url")
	u, e := url.Parse(w.link)
	if e != nil || u.Scheme != "https" || u.User != nil || u.Hostname() == "" || len(w.link) > 4096 || strings.ContainsAny(w.link, "\r\n\x00") {
		return errors.New("只支持不含用户名和密码的 HTTPS 订阅地址")
	}
	w.ua = "FlClash/v0.8.93 clash-verge Platform/android"
	if v := field(field(m, "header"), "User-Agent"); v != nil && len(v.Content) > 0 {
		w.ua = v.Content[0].Value
	}
	if strings.ContainsAny(w.ua, "\r\n\x00") {
		return layout
	}
	first, e := w.fetch(ctx, "", "")
	if e != nil {
		return errors.New("直连获取第一阶段 YAML 失败，请检查链接、证书和网络")
	}
	p, e := extract(first, strings.ToLower(u.Hostname()))
	if e != nil {
		return e
	}
	cache := "main-stage2-" + nonce() + ".yaml"
	if _, e = p.merge(base, cache); e != nil {
		return e
	}
	if !w.check(ctx, p.Nodes) {
		var valid []object
		for _, n := range p.Nodes {
			if w.check(ctx, []object{n}) {
				valid = append(valid, n)
			}
		}
		if len(valid) == 0 {
			return errors.New("内核无法解析引导节点")
		}
		p.Nodes = valid
	}
	for i, n := range p.Nodes {
		if ctx.Err() != nil {
			break
		}
		next, e := w.through(ctx, n)
		if e != nil {
			continue
		}
		if encoded(next.Nodes) == encoded(first.Nodes) {
			continue
		}
		nodes := p.business(next)
		if len(nodes) == 0 || !w.check(ctx, nodes) {
			continue
		}
		p.Nodes[0], p.Nodes[i] = p.Nodes[i], p.Nodes[0]
		merged, e := p.merge(base, cache)
		if e != nil {
			return e
		}
		for file, data := range map[string]string{
			"candidate": merged, "cache": cache, "payload": encoded(object{"proxies": nodes}),
			"selection": encoded(object{"name": name(n)}),
			"stats":     fmt.Sprintf("relay_count=%d\nrule_count=%d\nrelay_attempt=%d\n", len(p.Nodes), len(p.Rules), i+1),
		} {
			if e = w.write(file, data); e != nil {
				return e
			}
		}
		return nil
	}
	return errors.New("中转失败或二次响应只有引导节点和提示信息，未覆盖原配置")
}

// Require at least one real in-memory proxy before the shell commits.
func activeCount(r io.Reader) int {
	var v struct{ Proxies []struct{ Name, Type string } }
	if json.NewDecoder(io.LimitReader(r, 16<<20)).Decode(&v) != nil {
		return 0
	}
	count := 0
	for _, n := range v.Proxies {
		name := strings.TrimSpace(n.Name)
		switch strings.ToUpper(name) {
		case "", "COMPATIBLE", "DIRECT", "REJECT", "PASS":
			continue
		}
		switch strings.ToLower(n.Type) {
		case "compatible", "direct", "reject", "pass":
			continue
		}
		if !tip.MatchString(name) && !relayName.MatchString(name) {
			count++
		}
	}
	return count
}
func active(r io.Reader) bool { return activeCount(r) > 0 }
func run() error {
	if len(os.Args) >= 2 && os.Args[1] == "ports" {
		return portCommand(os.Args[2:])
	}
	if len(os.Args) == 2 && os.Args[1] == "active" {
		if count := activeCount(os.Stdin); count > 0 {
			fmt.Printf("effective_nodes=%d\n", count)
			return nil
		}
		return failed
	}
	if len(os.Args) == 3 && os.Args[1] == "provider-id" {
		raw, err := os.ReadFile(os.Args[2])
		if err != nil {
			return layout
		}
		doc, err := document(raw)
		if err != nil {
			return err
		}
		if link := get(provider(doc), "url"); link != "" {
			fmt.Printf("%x\n", sha256.Sum256([]byte(link)))
		}
		return nil
	}
	if len(os.Args) == 2 && os.Args[1] == "version" {
		fmt.Println("stage2-v2")
		return nil
	}
	if len(os.Args) != 6 {
		return layout
	}
	raw, e := os.ReadFile(os.Args[2])
	if e != nil {
		return layout
	}
	w := worker{core: os.Args[3], curl: os.Args[4], dir: os.Args[5]}
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM, syscall.SIGHUP)
	defer stop()
	ctx, cancel := context.WithTimeout(ctx, 100*time.Second)
	defer cancel()
	return w.prepare(ctx, string(bytes.TrimPrefix(raw, []byte{0xef, 0xbb, 0xbf})), os.Args[1])
}
func main() {
	if e := run(); e != nil {
		var pe *os.PathError
		if errors.As(e, &pe) {
			fmt.Fprintln(os.Stderr, "无法写入订阅临时文件")
		} else {
			fmt.Fprintln(os.Stderr, e)
		}
		os.Exit(1)
	}
}
