package main

import (
	"strings"
	"testing"
)

func TestNodeCheckAndNestedRelays(t *testing.T) {
	if activeCount(strings.NewReader(`{"proxies":[{"name":"COMPATIBLE"},{"name":"订阅专用节点"},{"name":"剩余流量 1G"},{"name":"US"},{"name":"X","type":"Direct"}]}`)) != 1 {
		t.Fatal("invalid business count")
	}
	for _, tc := range []struct {
		members string
		want    int
		bad     bool
	}{
		{"['Relay [A]+', B]", 2, false}, {"[订阅更新]", 0, true}, {"[unknown]", 1, false},
	} {
		doc := strings.Replace(example, "['Relay [A]+', B, DIRECT]", "[nested]}\n- {name: nested, type: select, proxies: "+tc.members, 1)
		feed, err := readFeed([]byte(doc))
		if err != nil {
			t.Fatal(err)
		}
		p, err := extract(feed, "sub.example.org")
		if (err != nil) != tc.bad || len(p.Nodes) != tc.want {
			t.Fatalf("%s: %d %v", tc.members, len(p.Nodes), err)
		}
	}
}
func TestSSOwnership(t *testing.T) {
	raw := "tcp LISTEN 0 50 *:7894 *:* users:((\"mihomo\",pid=42,fd=3))\nudp UNCONN 0 0 [::]:7894 *:* users:((\"mihomo\",pid=42,fd=4))"
	for _, tc := range []struct {
		s  string
		ok bool
	}{
		{raw, true}, {strings.Replace(raw, "pid=42", "pid=420", 1), false}, {strings.Split(raw, "\n")[0], false}, {strings.ReplaceAll(raw, "pid=", "other="), false},
	} {
		list, err := socketsFromSS(tc.s, true, 42)
		if err != nil || list.v6Ready(endpoint{port: 7894}) != tc.ok {
			t.Fatal(err, tc.s)
		}
	}
	if _, err := socketsFromSS("unexpected", false, 42); err == nil {
		t.Fatal("accepted invalid ss output")
	}
}
