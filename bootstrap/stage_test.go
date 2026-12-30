package main

import (
	"bytes"
	"context"
	"fmt"
	"io"
	"net"
	"net/http"
	"net/http/httptest"
	"net/url"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

const example = `
proxies:
- name: 'Relay [A]+'
  type: anytls
  server: relay.example.org
  port: 443
  password: __TEST__
  client-fingerprint: chrome
- {name: B, type: vless, server: next.example.org, port: 443, reality-opts: {short-id: '0001', public-key: sample}}
- {name: 订阅专用诱饵, type: http, server: extra.example.org, port: 443}
proxy-groups:
- {name: 订阅更新, type: select, proxies: ['Relay [A]+', B, DIRECT]}
rules:
- DOMAIN-SUFFIX,example.org,订阅更新
- IP-CIDR,192.0.2.1/32,订阅更新,no-resolve
- DOMAIN-SUFFIX,org,订阅更新
- DOMAIN-SUFFIX,other.org,订阅更新
- DOMAIN-KEYWORD,sub,订阅更新
- IP-CIDR,127.0.0.1/32,订阅更新
- IP-CIDR,0.0.0.0/0,订阅更新
- MATCH,订阅更新
external-controller: malicious
`
const key = "main-stage2-0123456789abcdef01234567.yaml"

func template(t *testing.T) string {
	t.Helper()
	b, e := os.ReadFile("../config/config.template.yaml")
	if e != nil {
		t.Fatal(e)
	}
	return strings.ReplaceAll(strings.Replace(string(b), "__SUBSCRIPTION_URL__", "https://sub.example.org/data", 1), "\r\n", "\n")
}
func TestImport(t *testing.T) {
	f, e := readFeed([]byte(example))
	if e != nil {
		t.Fatal(e)
	}
	p, e := extract(f, "sub.example.org")
	if e != nil {
		t.Fatal(e)
	}
	if len(p.Nodes) != 2 || len(p.Rules) != 2 || !p.Direct || !strings.HasPrefix(p.Rules[0], "DOMAIN-SUFFIX,") || !strings.HasSuffix(p.Rules[1], ",no-resolve") {
		t.Fatal(p)
	}
	if len(p.business(f)) > 0 {
		t.Fatal("accepted original response")
	}
	for _, base := range []string{template(t), "proxies:\n  - {name: personal, type: direct}\n" + template(t)} {
		got, e := p.merge(base, key)
		if e != nil {
			t.Fatal(e)
		}
		if !strings.Contains(got, "\"short-id\":\"0001\"") || strings.Contains(got, "malicious") || strings.Contains(got, "诱饵") || !strings.Contains(got, "    proxy: 订阅更新\n") {
			t.Fatal("merged fields")
		}
		clear, old, e := strip(got)
		if e != nil || old != key || base != clear {
			t.Fatal("not reversible", e)
		}
		if _, _, e = strip(strings.Replace(got, "Relay", "Manual", 1)); e == nil {
			t.Fatal("overwrote user edit")
		}
		if _, e = p.merge(strings.Replace(base, "name: 规则更新", "name: 订阅更新", 1), key); e == nil {
			t.Fatal("unmanaged collision")
		}
	}
	f.Groups = nil
	f.Rules = nil
	p, e = extract(f, "sub.example.org")
	if e != nil || len(p.Nodes) != 1 || p.Rules[0] != "DOMAIN,sub.example.org,订阅更新" {
		t.Fatal("keyword fallback")
	}
	f.Nodes = nil
	if _, e = extract(f, "sub.example.org"); e == nil {
		t.Fatal("missing candidates")
	}
	if _, ok := rule("DOMAIN-SUFFIX,co.uk,订阅更新", "x.co.uk"); ok {
		t.Fatal("public suffix")
	}
	for _, bad := range []string{example + "\nproxies: []", example + "\n---\nmore: 2", "proxies: [*missing]", "<html>error"} {
		if _, err := readFeed([]byte(bad)); err == nil {
			t.Fatal("malformed accepted")
		}
	}
	if active(strings.NewReader("{\"proxies\":[{\"name\":\"COMPATIBLE\"}]}")) {
		t.Fatal("empty main")
	}
}

// Stand-in for Android curl. Decode only the fixture address, then actually
// issue CONNECT through the temporary Mihomo to a local mock upstream.
func TestMain(m *testing.M) {
	if len(os.Args) > 1 && os.Args[1] == "-q" {
		config, _ := io.ReadAll(os.Stdin)
		if !bytes.Contains(config, []byte("FlClash/")) {
			os.Exit(3)
		}
		if bytes.Contains(config, []byte("\nproxy = \"\"")) {
			fmt.Print(os.Getenv("MI_FIXTURE_FIRST"))
			os.Exit(0)
		}
		var addr, auth string
		for _, line := range strings.Split(string(config), "\n") {
			if strings.HasPrefix(line, "proxy = ") {
				fmt.Sscanf(line, "proxy = %q", &addr)
			}
			if strings.HasPrefix(line, "proxy-user = ") {
				fmt.Sscanf(line, "proxy-user = %q", &auth)
			}
		}
		u, _ := url.Parse(addr)
		if u.Hostname() != "127.0.0.1" || auth == "" {
			os.Exit(2)
		}
		user, pw, _ := strings.Cut(auth, ":")
		u.User = url.UserPassword(user, pw)
		c := http.Client{Transport: &http.Transport{Proxy: http.ProxyURL(u)}, Timeout: 8 * time.Second}
		r, e := c.Get("http://127.0.0.1:19593/fixture")
		if e != nil || r.StatusCode != 200 {
			os.Exit(3)
		}
		io.Copy(os.Stdout, r.Body)
		os.Exit(0)
	}
	os.Exit(m.Run())
}

func TestCore(t *testing.T) {
	core := os.Getenv("MI_TEST_CORE")
	if core == "" {
		t.Skip("set MI_TEST_CORE to a test Mihomo v1.19.34")
	}
	relay := func(body string) *httptest.Server {
		return httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			if r.Method != "CONNECT" || r.Host != "127.0.0.1:19593" {
				w.WriteHeader(403)
				return
			}
			c, rw, _ := w.(http.Hijacker).Hijack()
			defer c.Close()
			fmt.Fprint(c, "HTTP/1.1 200 OK\r\n\r\n")
			c.SetReadDeadline(time.Now().Add(4 * time.Second))
			if _, err := http.ReadRequest(rw.Reader); err != nil {
				return
			}
			fmt.Fprintf(c, "HTTP/1.1 200 OK\r\nContent-Length: %d\r\nConnection: close\r\n\r\n%s", len(body), body)
		}))
	}
	bad := relay("proxies: [{name: 订阅已过期, type: http, server: 127.0.0.1, port: 443}]")
	defer bad.Close()
	good := relay("proxies: [{name: business, type: http, server: 127.0.0.1, port: 1234}]")
	defer good.Close()
	sample := fmt.Sprintf("proxies:\n- {name: 订阅专用甲, type: http, server: 127.0.0.1, port: %d}\n- {name: 订阅专用乙, type: http, server: 127.0.0.1, port: %d}\n", bad.Listener.Addr().(*net.TCPAddr).Port, good.Listener.Addr().(*net.TCPAddr).Port)
	t.Setenv("MI_FIXTURE_FIRST", sample)
	exe, _ := os.Executable()
	w := worker{dir: t.TempDir(), core: core, curl: exe}
	ctx, cancel := context.WithTimeout(context.Background(), 40*time.Second)
	defer cancel()
	base := template(t)
	if e := w.prepare(ctx, base, "STAGE_TWO"); e != nil {
		t.Fatal(e)
	}
	read := func(k string) string {
		b, e := os.ReadFile(filepath.Join(w.dir, k))
		if e != nil {
			t.Fatal(e)
		}
		return string(b)
	}
	if !strings.Contains(read("stats"), "relay_attempt=2") || !strings.Contains(read("payload"), "business") {
		t.Fatal("did not retry", read("stats"))
	}
	candidate := read("candidate")
	if e := os.Mkdir(filepath.Join(w.dir, "providers"), 0700); e != nil {
		t.Fatal(e)
	}
	w.write("providers/"+read("cache"), read("payload"))
	out, e := exec.CommandContext(ctx, core, "-t", "-d", w.dir, "-f", filepath.Join(w.dir, "candidate")).CombinedOutput()
	if e != nil {
		t.Fatalf("candidate: %s (%v)", out, e)
	}
	testController(t, w, candidate)
	if e = w.prepare(ctx, candidate, "STAGE_CLEAR"); e != nil || read("candidate") != base {
		t.Fatal("clear", e)
	}
}
