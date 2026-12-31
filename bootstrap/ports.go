package main

import (
	"bytes"
	"errors"
	"fmt"
	"io"
	"net"
	"net/netip"
	"os"
	"strconv"
	"strings"

	"go.yaml.in/yaml/v3"
)

// Fixed order is shared with env.sh. No shell code or arbitrary YAML scalar
// crosses this interface. Plan modifies only a caller-owned private candidate.
const (
	mixed = iota
	transparent
	resolver
	control
)

type endpoint struct {
	name, host string
	port       int
	node       *yaml.Node
}
type endpoints [4]endpoint

var badPorts = errors.New("自动换端口时无法安全定位原 YAML 数值，未写入配置")

// Keep diagnostics independent of the YAML contents: they can contain private URLs.
func parsePorts(raw []byte) (endpoints, error) {
	var out endpoints
	var doc, extra yaml.Node
	if len(raw) > 3<<20 {
		return out, errors.New("端口预检无法读取大于 3 MB 的配置")
	}
	dec := yaml.NewDecoder(bytes.NewReader(raw))
	if dec.Decode(&doc) != nil || len(doc.Content) != 1 || dec.Decode(&extra) != io.EOF {
		return out, errors.New("配置不是有效的单份 YAML，无法读取端口")
	}
	root := doc.Content[0]
	unique := func(n *yaml.Node) bool {
		if n == nil || n.Kind != yaml.MappingNode {
			return false
		}
		keys := map[string]bool{}
		for i := 0; i < len(n.Content); i += 2 {
			key := n.Content[i].Value
			if keys[key] || key == "<<" {
				return false
			}
			keys[key] = true
		}
		return true
	}
	if !unique(root) {
		return out, errors.New("配置顶层无效，含有重复键或合并键")
	}
	if !unique(field(root, "dns")) {
		return out, errors.New("缺少 dns 或 dns 中含有重复键、合并键")
	}
	listeners := field(root, "listeners")
	if listeners == nil || listeners.Kind != yaml.SequenceNode {
		return out, errors.New("缺少 listeners 列表，需包含 Mixed 和 TProxy 监听器")
	}
	for i, kind := range []string{"mixed", "tproxy"} {
		wanted := []string{"f50-local", "f50-tproxy"}[i]
		var named, candidate *yaml.Node
		count := 0
		for _, n := range listeners.Content {
			if get(n, "name") == wanted {
				if named != nil {
					return out, fmt.Errorf("listeners 中存在重复的 %s", wanted)
				}
				named = n
			}
			if get(n, "type") == kind {
				candidate = n
				count++
			}
		}
		n := named
		if n == nil {
			if count != 1 {
				return out, fmt.Errorf("找不到 %s，且无法唯一确定类型为 %s 的监听器", wanted, kind)
			}
			n = candidate
		}
		if !unique(n) || get(n, "type") != kind || get(n, "name") == "" {
			return out, fmt.Errorf("listeners 第 %d 行的 %s 监听器名称、类型或键无效", n.Line, kind)
		}
		// Mihomo initializes both listener types with UDP enabled. A missing
		// field is distinct from explicitly turning off UDP.
		if field(n, "udp") != nil && !strings.EqualFold(get(n, "udp"), "true") {
			return out, fmt.Errorf("listeners 第 %d 行的 %s 需启用 udp", n.Line, kind)
		}
		host := get(n, "listen")
		if i == mixed && host != "127.0.0.1" {
			return out, fmt.Errorf("listeners 第 %d 行的 mixed.listen 需为 127.0.0.1", n.Line)
		}
		if i == transparent {
			if host == "" && field(n, "listen") == nil {
				host = "0.0.0.0"
			}
			ip, err := netip.ParseAddr(host)
			if err != nil || !ip.IsUnspecified() {
				return out, fmt.Errorf("listeners 第 %d 行的 tproxy.listen 需为 0.0.0.0 或 ::", n.Line)
			}
			host = ip.String()
		}
		port, e := strconv.Atoi(get(n, "port"))
		if e != nil || port < 1 || port > 65535 || get(n, "port") != strconv.Itoa(port) {
			return out, fmt.Errorf("listeners 第 %d 行的 %s.port 需为 1 至 65535 的单个端口", n.Line, kind)
		}
		out[i] = endpoint{kind, host, port, field(n, "port")}
	}
	for i, n := range []*yaml.Node{field(field(root, "dns"), "listen"), field(root, "external-controller")} {
		key := []string{"dns.listen", "external-controller"}[i]
		if n == nil || n.Kind != yaml.ScalarNode {
			return out, fmt.Errorf("缺少 %s 或字段类型无效", key)
		}
		h, s, e := net.SplitHostPort(n.Value)
		if e != nil {
			return out, fmt.Errorf("%s 地址格式无效，请使用 IP:端口 或 [IPv6]:端口", key)
		}
		if h != "" {
			if _, e := netip.ParseAddr(h); e != nil {
				return out, fmt.Errorf("%s 的监听 IP 无效", key)
			}
		}
		p, e := strconv.Atoi(s)
		if e != nil || p < 1 || p > 65535 || s != strconv.Itoa(p) {
			return out, fmt.Errorf("%s 端口需为 1 至 65535 的整数", key)
		}
		out[resolver+i] = endpoint{[]string{"DNS", "控制器"}[i], h, p, n}
	}
	return out, nil
}

// Apply byte-local edits. Reparse after every edit for inline mappings.
// Never reserialize a subscription or its comments, quoting and line endings.
func rewritePorts(raw []byte, before, after endpoints) ([]byte, error) {
	for i, old := range before {
		if old.port == after[i].port {
			continue
		}
		if i == control {
			return nil, badPorts
		}
		n := old.node
		if n.Anchor != "" || n.Line < 1 || n.Column < 1 {
			return nil, badPorts
		}
		lines := strings.Split(string(raw), "\n")
		if n.Line > len(lines) {
			return nil, badPorts
		}
		row := []rune(lines[n.Line-1])
		off := n.Column - 1
		if off >= len(row) {
			return nil, badPorts
		}
		if row[off] == '\'' || row[off] == '"' {
			off++
		}
		if !strings.HasPrefix(string(row[off:]), n.Value) {
			return nil, badPorts
		}
		val := strings.TrimSuffix(n.Value, strconv.Itoa(old.port)) + strconv.Itoa(after[i].port)
		lines[n.Line-1] = string(row[:off]) + val + string(row[off+len([]rune(n.Value)):])
		raw = []byte(strings.Join(lines, "\n"))
		next, e := parsePorts(raw)
		if e != nil {
			return nil, e
		}
		before = next
	}
	for i := range after {
		if before[i].port != after[i].port || before[i].host != after[i].host {
			return nil, badPorts
		}
	}
	return raw, nil
}
func (p endpoints) print() {
	fmt.Println(p[mixed].port, p[transparent].port, p[resolver].port, p[control].port)
}
func (a endpoint) address() string { return net.JoinHostPort(a.host, strconv.Itoa(a.port)) }
func tryBind(a endpoint, tcpOnly bool) error {
	ln, err := net.Listen("tcp", a.address())
	if err != nil {
		return err
	}
	defer ln.Close()
	if tcpOnly {
		return nil
	}
	u, err := net.ListenPacket("udp", a.address())
	if err != nil {
		return err
	}
	return u.Close()
}
func choosePorts(in endpoints, available func(int, endpoint) (bool, error)) (endpoints, error) {
	out := in
	// Keep unrelated ports stable even when the first choice is busy.
	reserved := map[int]bool{}
	used := map[int]bool{}
	for _, a := range in {
		reserved[a.port] = true
	}
	for _, i := range []int{control, mixed, transparent, resolver} {
		a := in[i]
		ok, err := available(i, a)
		if err != nil {
			return out, err
		}
		if i == control && !ok {
			return out, fmt.Errorf("控制器 TCP %s 已被占用，请在订阅窗口或控制器设置中另选端口", a.address())
		}
		if !ok || used[a.port] {
			found := false
			for p := 17890; p < 18146; p++ {
				if reserved[p] || used[p] {
					continue
				}
				a.port = p
				free, e := available(i, a)
				if e != nil {
					return out, e
				}
				if free {
					found = true
					break
				}
			}
			if !found {
				return out, fmt.Errorf("%s 没有可用的 TCP/UDP 端口（17890–18145）", a.name)
			}
		}
		out[i] = a
		used[a.port] = true
	}
	return out, nil
}
func portCommand(args []string) error {
	if len(args) != 3 {
		return errors.New("端口工具调用参数数量异常，请配套安装前后端")
	}
	mode, path := args[0], args[1]
	pid, e := strconv.Atoi(args[2])
	if e != nil || pid < 0 || pid == 1 {
		return errors.New("端口工具收到无效的进程编号，请核对运行状态")
	}
	raw, e := os.ReadFile(path)
	if e != nil {
		return errors.New("无法读取监听配置")
	}
	in, e := parsePorts(raw)
	if e != nil {
		return e
	}
	switch mode {
	case "show":
		family := 6
		if in[transparent].host == "0.0.0.0" {
			family = 4
		}
		fmt.Println(in[mixed].port, in[transparent].port, in[resolver].port, in[control].port, family)
		return nil
	case "verify", "verify6", "plan":
	default:
		return errors.New("端口工具不支持该操作")
	}
	table, e := readSockets("/proc", pid)
	if e != nil {
		table, e = fallbackSockets(pid)
	}
	if e != nil {
		return e
	}
	if mode == "verify6" {
		if !table.v6Ready(in[transparent]) {
			return errors.New("TProxy 尚未确认 IPv6 TCP 与 UDP 监听")
		}
		return nil
	}
	if mode == "verify" {
		if pid < 2 {
			return errors.New("内核未启动")
		}
		return table.verify(in)
	}
	out, e := choosePorts(in, func(i int, a endpoint) (bool, error) {
		own, other := table.owners(a, i == control)
		if other {
			return false, nil
		}
		if own {
			return true, nil
		} // A currently running core may retain its own ports.
		if err := tryBind(a, i == control); err != nil {
			if isBusy(err) {
				return false, nil
			}
			return false, fmt.Errorf("%s 无法绑定 %s，请检查监听地址与权限", a.name, a.address())
		}
		return true, nil
	})
	if e != nil {
		return e
	}
	updated, e := rewritePorts(raw, in, out)
	if e != nil {
		return e
	}
	if !bytes.Equal(raw, updated) {
		if e = os.WriteFile(path, updated, 0600); e != nil {
			return errors.New("无法保存候选端口配置")
		}
	}
	out.print()
	return nil
}
