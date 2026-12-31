package main

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/netip"
	"regexp"
	"strconv"
	"strings"

	"go.yaml.in/yaml/v3"
	"golang.org/x/net/publicsuffix"
)

const group = "订阅更新"
const limit = 10 << 20
const noise = "订阅已过期|订阅信息过期|剩余流量|到期时间|节点变动日期|请连接订阅|请更新订阅|如您只看到|如通过代理更新|^如发现|订阅教程|订阅公告"
const special = "订阅专用|订阅引导|订阅更新|订阅中转|订阅服务器|订阅节点"

var tip = regexp.MustCompile(noise)
var relayName = regexp.MustCompile(special)
var invalid = errors.New("订阅不是受支持的单份 YAML，或包含重复字段、别名或过深嵌套")

type object = map[string]any
type feed struct {
	Nodes  []object `yaml:"proxies"`
	Groups []struct {
		Name    string   `yaml:"name"`
		Members []string `yaml:"proxies"`
	} `yaml:"proxy-groups"`
	Rules []string `yaml:"rules"`
}
type plan struct {
	Nodes  []object
	Rules  []string
	Direct bool
}

// Keep only data. Never execute or merge a downloaded configuration.
func document(data []byte) (*yaml.Node, error) {
	if len(data) > limit {
		return nil, invalid
	}
	dec := yaml.NewDecoder(bytes.NewReader(data))
	var d, extra yaml.Node
	if dec.Decode(&d) != nil || len(d.Content) != 1 || d.Content[0].Kind != yaml.MappingNode || dec.Decode(&extra) != io.EOF {
		return nil, invalid
	}
	left := 180000
	var safe func(*yaml.Node, int) bool
	safe = func(n *yaml.Node, level int) bool {
		left--
		if level > 32 || left < 0 || n.Kind == yaml.AliasNode || n.Tag == "!!merge" || strings.HasPrefix(n.Tag, "!") && !strings.HasPrefix(n.Tag, "!!") {
			return false
		}
		if n.Kind == yaml.MappingNode {
			seen := map[string]bool{}
			for i := 0; i < len(n.Content); i += 2 {
				k := n.Content[i]
				if k.Kind != yaml.ScalarNode || seen[k.Value] {
					return false
				}
				seen[k.Value] = true
			}
		}
		for _, c := range n.Content {
			if !safe(c, level+1) {
				return false
			}
		}
		return true
	}
	if !safe(d.Content[0], 0) {
		return nil, invalid
	}
	return d.Content[0], nil
}
func readFeed(data []byte) (feed, error) {
	var f feed
	d, e := document(data)
	if e != nil || d.Decode(&f) != nil || len(f.Nodes) == 0 || len(f.Nodes) > 4096 {
		return f, invalid
	}
	return f, nil
}
func name(n object) string { s, _ := n["name"].(string); return s }
func encoded(x any) string { b, _ := json.Marshal(x); return string(b) }
func clean(s string) bool {
	return s != "" && len(s) <= 256 && strings.TrimSpace(s) == s && !strings.ContainsAny(s, ",\r\n\t"+string(rune(96))+"\x00")
}
func supported(n object) bool {
	if !clean(name(n)) || tip.MatchString(name(n)) {
		return false
	}
	host, _ := n["server"].(string)
	p, err := strconv.Atoi(fmt.Sprint(n["port"]))
	data := encoded(n)
	if !clean(host) || err != nil || p <= 0 || p > 65535 || data == "" || len(data) > 32768 {
		return false
	}
	switch n["type"] {
	case "ss", "ssr", "vless", "vmess", "anytls", "trojan", "hysteria", "hysteria2", "tuic", "http", "socks5":
	default:
		return false
	}
	// No local file credentials, chains, plugins executing programs or route overrides.
	for k, v := range n {
		switch strings.ToLower(k) {
		case "certificate", "private-key", "ca", "ca-str", "dialer-proxy", "interface-name", "routing-mark", "ip-tables", "proxy-provider", "external-controller":
			return false
		case "plugin":
			if v != "obfs" && v != "v2ray-plugin" && v != "shadow-tls" {
				return false
			}
		}
	}
	return true
}

func rule(raw, host string) (string, bool) {
	a := strings.Split(raw, ",")
	for i := range a {
		a[i] = strings.TrimSpace(a[i])
	}
	if len(a) < 3 || len(a) > 4 || a[2] != group {
		return "", false
	}
	value := strings.ToLower(a[1])
	switch a[0] {
	case "DOMAIN", "DOMAIN-SUFFIX":
		if len(a) != 3 || !clean(value) || strings.ContainsAny(value, "/*+?#: ") || strings.HasPrefix(value, ".") {
			return "", false
		}
		if value != host && (a[0] != "DOMAIN-SUFFIX" || !strings.HasSuffix(host, "."+value)) {
			return "", false
		}
		if _, e := publicsuffix.EffectiveTLDPlusOne(value); e != nil {
			return "", false
		}
		return a[0] + "," + value + "," + group, true
	case "IP-CIDR", "IP-CIDR6":
		if len(a) == 4 && a[3] != "no-resolve" {
			return "", false
		}
		p, e := netip.ParsePrefix(value)
		ip := p.Addr()
		if e != nil || ip.Is4In6() || ip.Is4() != (a[0] == "IP-CIDR") || p.Bits() != ip.BitLen() || !ip.IsGlobalUnicast() || ip.IsPrivate() || netip.MustParsePrefix("100.64.0.0/10").Contains(ip) {
			return "", false
		}
		return a[0] + "," + p.String() + "," + group + ",no-resolve", true
	}
	return "", false
}

func extract(f feed, host string) (plan, error) {
	var out plan
	byName := map[string]object{}
	for _, n := range f.Nodes {
		key := name(n)
		if key == "" {
			continue
		}
		if _, ok := byName[key]; ok {
			return out, errors.New("引导订阅节点重名，无法确定出口")
		}
		byName[key] = n
	}
	var members []string
	groups := map[string][]string{}
	for _, g := range f.Groups {
		if g.Name == "" {
			continue
		}
		if _, ok := groups[g.Name]; ok || byName[g.Name] != nil {
			return out, errors.New("订阅组或节点重名")
		}
		groups[g.Name] = g.Members
	}
	pending, done := map[string]bool{}, map[string]bool{}
	var visit func(string, int) error
	visit = func(k string, depth int) error {
		list, ok := groups[k]
		if !ok {
			members = append(members, k)
			return nil
		}
		if pending[k] || depth > 4 {
			return errors.New("订阅更新组循环引用或嵌套过深")
		}
		if done[k] {
			return nil
		}
		pending[k] = true
		for _, next := range list {
			if err := visit(next, depth+1); err != nil {
				return err
			}
		}
		delete(pending, k)
		done[k] = true
		return nil
	}
	if _, ok := groups[group]; ok {
		if err := visit(group, 1); err != nil {
			return out, err
		}
	}
	hasStatic := false
	for _, k := range members {
		if supported(byName[k]) {
			hasStatic = true
			break
		}
	}
	if !hasStatic {
		for _, n := range f.Nodes {
			if strings.Contains(name(n), "订阅") {
				members = append(members, name(n))
			}
		}
	}
	seen := map[string]bool{}
	for _, k := range members {
		if k == "DIRECT" {
			out.Direct = true
			continue
		}
		if seen[k] || !supported(byName[k]) {
			continue
		}
		seen[k] = true
		out.Nodes = append(out.Nodes, byName[k])
	}
	if len(out.Nodes) == 0 || len(out.Nodes) > 12 {
		return out, errors.New("未识别到可用的静态订阅节点，或候选超过 12 个。请检查订阅方式")
	}
	hasDomain := false
	for _, s := range f.Rules {
		if r, ok := rule(s, host); ok && !seen[r] && len(out.Rules) < 8 {
			if strings.HasPrefix(r, "DOMAIN") {
				hasDomain = true
			}
			out.Rules = append(out.Rules, r)
			seen[r] = true
		}
	}
	if !hasDomain {
		if ip, e := netip.ParseAddr(host); e == nil {
			typ := "IP-CIDR6"
			if ip.Is4() {
				typ = "IP-CIDR"
			}
			r, ok := rule(typ+","+netip.PrefixFrom(ip, ip.BitLen()).String()+","+group, host)
			if !ok {
				return out, errors.New("订阅地址必须是公网地址")
			}
			if !seen[r] {
				out.Rules = append(out.Rules, r)
			}
		} else if r, ok := rule("DOMAIN,"+host+","+group, host); ok {
			out.Rules = append(out.Rules, r)
		} else {
			return out, errors.New("订阅域名无效")
		}
	}
	return out, nil
}
func (p plan) exclude() string {
	list := []string{noise, special}
	for _, n := range p.Nodes {
		list = append(list, "^"+regexp.QuoteMeta(name(n))+"$")
	}
	return strings.Join(list, "|")
}
func (p plan) business(f feed) []object {
	var result []object
	for _, n := range f.Nodes {
		if !supported(n) || relayName.MatchString(name(n)) {
			continue
		}
		same := false
		for _, r := range p.Nodes {
			if name(n) == name(r) || (n["server"] == r["server"] && fmt.Sprint(n["port"]) == fmt.Sprint(r["port"]) && n["type"] == r["type"]) {
				same = true
				break
			}
		}
		if !same {
			result = append(result, n)
		}
	}
	return result
}
