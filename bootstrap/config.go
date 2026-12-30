package main

import (
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"fmt"
	"regexp"
	"strings"

	"go.yaml.in/yaml/v3"
)

var layout = errors.New("需要标准 MiCatty 分块配置，或存在订阅更新同名项、字段冲突")
var modified = errors.New("二阶段管理块已被手动修改或不完整，未覆盖原配置")

const marker = "# MiCatty:stage2 "
const end = "# MiCatty:end"

var cacheName = regexp.MustCompile("^main-stage2-[0-9a-f]{24}[.]yaml$")

func field(n *yaml.Node, key string) *yaml.Node {
	if n == nil || n.Kind != yaml.MappingNode {
		return nil
	}
	for i := 0; i < len(n.Content); i += 2 {
		if n.Content[i].Value == key {
			return n.Content[i+1]
		}
	}
	return nil
}
func provider(d *yaml.Node) *yaml.Node { return field(field(d, "proxy-providers"), "main") }
func get(n *yaml.Node, key string) string {
	v := field(n, key)
	if v != nil && v.Kind == yaml.ScalarNode {
		return v.Value
	}
	return ""
}

// Patch line ranges identified by the YAML parser. Preserve unrelated comments,
// key order and user lists. Refuse to remove edited blocks on a mode switch.
func block(kind, body, restore string) string {
	data := base64.RawStdEncoding.EncodeToString([]byte(restore))
	return marker + kind + " " + fmt.Sprintf("%x", sha256.Sum256([]byte(body+"\n"+data))) + " " + data + "\n" + body + "\n" + end
}
func strip(raw string) (string, string, error) {
	lines := strings.Split(strings.ReplaceAll(raw, "\r\n", "\n"), "\n")
	var out []string
	kinds := map[string]bool{}
	for i := 0; i < len(lines); i++ {
		l := lines[i]
		if !strings.HasPrefix(l, marker) {
			if l == end {
				return "", "", modified
			}
			out = append(out, l)
			continue
		}
		a := strings.Split(strings.TrimPrefix(l, marker), " ")
		if len(a) != 3 || kinds[a[0]] {
			return "", "", modified
		}
		kinds[a[0]] = true
		start := i
		i++
		for i < len(lines) && lines[i] != end {
			i++
		}
		if i == len(lines) {
			return "", "", modified
		}
		restore, e := base64.RawStdEncoding.DecodeString(a[2])
		if e != nil || block(a[0], strings.Join(lines[start+1:i], "\n"), string(restore)) != strings.Join(lines[start:i+1], "\n") {
			return "", "", modified
		}
		if len(restore) > 0 {
			out = append(out, string(restore))
		}
	}
	old := ""
	if len(kinds) > 0 {
		if len(kinds) != 4 || !kinds["nodes"] || !kinds["group"] || !kinds["rules"] || !kinds["main"] {
			return "", "", modified
		}
		d, e := document([]byte(raw))
		if e != nil {
			return "", "", modified
		}
		old = strings.TrimPrefix(get(provider(d), "path"), "./providers/")
		if !cacheName.MatchString(old) {
			return "", "", modified
		}
	}
	return strings.Join(out, "\n"), old, nil
}

func (p plan) merge(base string, cache string) (string, error) {
	d, e := document([]byte(base))
	if e != nil {
		return "", e
	}
	m := provider(d)
	if get(m, "type") != "http" || field(m, "exclude-filter") != nil || get(m, "proxy") == "" || get(m, "path") == "" || !cacheName.MatchString(cache) {
		return "", layout
	}
	// Replace only the two scalar fields, even when unrelated fields separate them.
	lines := strings.Split(base, "\n")
	path, proxy := field(m, "path").Line-1, field(m, "proxy").Line-1
	if path >= proxy || !strings.HasPrefix(lines[path], "    path:") || !strings.HasPrefix(lines[proxy], "    proxy:") || proxy-path > 3 {
		return "", layout
	}
	for _, l := range lines[path+1 : proxy] {
		if !strings.HasPrefix(l, "    interval:") {
			return "", layout
		}
	}
	original := strings.Join(lines[path:proxy+1], "\n")
	body := append([]string{"    path: ./providers/" + cache}, lines[path+1:proxy]...)
	body = append(body, "    proxy: "+group, "    exclude-filter: "+encoded(p.exclude()))
	lines[path] = block("main", strings.Join(body, "\n"), original)
	skip := map[int]bool{}
	for i := path + 1; i <= proxy; i++ {
		skip[i] = true
	}
	existing := map[string]bool{"DIRECT": true, "GLOBAL": true, "REJECT": true, "PASS": true, "COMPATIBLE": true, "REJECT-DROP": true}
	for _, k := range []string{"proxy-groups", "proxies"} {
		if seq := field(d, k); seq != nil {
			for _, item := range seq.Content {
				existing[get(item, "name")] = true
			}
		}
	}
	if existing[group] {
		return "", layout
	}
	existing[group] = true
	var names []string
	var nodes []any
	for _, n := range p.Nodes {
		if existing[name(n)] {
			return "", layout
		}
		existing[name(n)] = true
		names = append(names, name(n))
		nodes = append(nodes, n)
	}
	if p.Direct {
		names = append(names, "DIRECT")
	}
	var rules []any
	for _, r := range p.Rules {
		rules = append(rules, r)
	}
	for _, part := range []struct {
		key, kind string
		items     []any
	}{
		{"proxies", "nodes", nodes},
		{"proxy-groups", "group", []any{object{"name": group, "type": "select", "proxies": names}}},
		{"rules", "rules", rules},
	} {
		list := field(d, part.key)
		var rows []string
		prefix := "- "
		pos := 0
		if list == nil && part.key == "proxies" {
			rows = append(rows, "proxies:")
			pos = field(d, "proxy-providers").Line - 2
			if pos < 0 || !strings.HasPrefix(lines[pos], "proxy-providers:") {
				return "", layout
			}
		} else {
			if list == nil || list.Kind != yaml.SequenceNode || list.Style&yaml.FlowStyle != 0 || len(list.Content) == 0 {
				return "", layout
			}
			pos = list.Line - 1
			prefix = strings.Repeat(" ", list.Column-1) + "- "
			if !strings.HasPrefix(lines[pos], prefix) {
				return "", layout
			}
		}
		for _, item := range part.items {
			rows = append(rows, prefix+encoded(item))
		}
		lines[pos] = block(part.kind, strings.Join(rows, "\n"), "") + "\n" + lines[pos]
	}
	out := make([]string, 0, len(lines))
	for i, l := range lines {
		if !skip[i] {
			out = append(out, l)
		}
	}
	merged := strings.Join(out, "\n")
	if len(merged) > 3<<20 {
		return "", layout
	}
	check, _, err := strip(merged)
	if err != nil || check != base {
		return "", layout
	}
	return merged, nil
}
