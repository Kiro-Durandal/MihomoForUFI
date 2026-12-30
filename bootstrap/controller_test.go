package main

import (
	"bytes"
	"io"
	"net"
	"net/http"
	"net/url"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

// Run the real controller against only the generated group, filters and seeded
// HTTP provider. No TProxy, live subscriptions, DNS, remote rules or UI.
func testController(t *testing.T, w worker, candidate string) {
	t.Helper()
	d, e := document([]byte(candidate))
	if e != nil {
		t.Fatal(e)
	}
	var nodes []object
	var groups []object
	var main object
	if field(d, "proxies").Decode(&nodes) != nil || field(d, "proxy-groups").Decode(&groups) != nil || provider(d).Decode(&main) != nil {
		t.Fatal("bad config")
	}
	delete(main, "health-check")
	main["url"] = "http://127.0.0.1:19593/fixture"
	l, e := net.Listen("tcp4", "127.0.0.1:0")
	if e != nil {
		t.Fatal(e)
	}
	addr := l.Addr().String()
	l.Close()
	body := encoded(object{"external-controller": addr, "proxies": nodes, "proxy-groups": groups[:1], "proxy-providers": object{"main": main}, "rules": []string{"MATCH,REJECT"}})
	if w.write("controller.yaml", body) != nil {
		t.Fatal("write config")
	}
	cmd := exec.Command(w.core, "-d", w.dir, "-f", filepath.Join(w.dir, "controller.yaml"))
	var log bytes.Buffer
	cmd.Stdout = &log
	cmd.Stderr = &log
	if e = cmd.Start(); e != nil {
		t.Fatal(e)
	}
	defer func() {
		cmd.Process.Kill()
		cmd.Wait()
		if t.Failed() {
			t.Log(log.String())
		}
	}()
	client := http.Client{Timeout: 6 * time.Second, Transport: &http.Transport{}}
	defer client.CloseIdleConnections()
	call := func(method, path, body string) (int, string) {
		req, _ := http.NewRequest(method, "http://"+addr+path, strings.NewReader(body))
		req.Header.Set("Content-Type", "application/json")
		resp, e := client.Do(req)
		if e != nil {
			return 0, e.Error()
		}
		defer resp.Body.Close()
		data, _ := io.ReadAll(resp.Body)
		return resp.StatusCode, string(data)
	}
	const path = "/providers/proxies/main"
	for i := 0; i < 50; i++ {
		if c, b := call("GET", path, ""); c == 200 && active(strings.NewReader(b)) {
			break
		}
		if i == 49 {
			t.Fatal("no seeded main")
		}
		time.Sleep(80 * time.Millisecond)
	}
	selectNode := func(node string) {
		if c, b := call("PUT", "/proxies/"+url.PathEscape(group), encoded(object{"name": node})); c != 204 {
			t.Fatal("select", c, b)
		}
	}
	cache := filepath.Join(w.dir, main["path"].(string))
	before, _ := os.ReadFile(cache)
	selectNode("订阅专用甲")
	if c, b := call("PUT", path, ""); c < 400 {
		t.Fatal("accepted expired notice", c, b)
	}
	after, _ := os.ReadFile(cache)
	if len(before) == 0 || !bytes.Equal(before, after) {
		t.Fatal("bad update overwrote cache")
	}
	selectNode("订阅专用乙")
	if c, b := call("PUT", path, ""); c != 204 {
		t.Fatal("provider update", c, b)
	}
	if c, b := call("GET", path, ""); c != 200 || !strings.Contains(b, "business") {
		t.Fatal("missing business node", c)
	}
}
