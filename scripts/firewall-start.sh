#!/system/bin/sh

set -u
# The batch and fallback paths split only validated address tokens.
set -f

D=$(dirname "$0")
. "$D/env.sh"

ip6t() { ip6tables -w 15 "$@"; }

fail() {
  printf 'ERROR: %s\n' "$*" >&2
  "$D/firewall-stop.sh" >/dev/null 2>&1 || true
  exit 1
}

# Each rule is defined once. The same arguments go to restore or to the
# compatibility path, so DNS interception and bypass order stay identical.
firewall_rule() {
  if [ "$FIREWALL_MODE" = batch ]; then
    printf '%s\n' "$*"
  else
    "$TABLES_COMMAND" -w 15 -t "$TABLE" "$@"
  fi
}

apply_table() {
  TABLES_COMMAND=$1
  TABLE=$2
  RULES=$3
  RESTORE=$TABLES_COMMAND-restore

  if command -v "$RESTORE" >/dev/null 2>&1; then
    if (
      printf '*%s\n' "$TABLE"
      FIREWALL_MODE=batch
      "$RULES" && printf 'COMMIT\n'
    ) | "$RESTORE" -w 15 --noflush; then
      return 0
    fi
    # One table with COMMIT last. A rejected batch leaves no partial rules
    # in this table. The individual path also refuses an existing chain.
    printf 'WARN: %s %s batch install failed; trying individual rules.\n' "$RESTORE" "$TABLE" >&2
  fi

  FIREWALL_MODE=individual
  "$RULES"
}

rules4_mangle() {
  firewall_rule -N "$MANGLE_CHAIN4" || return 1
  for PROTOCOL in udp tcp; do
    firewall_rule -A "$MANGLE_CHAIN4" -p "$PROTOCOL" --dport 53 -j RETURN || return 1
  done
  for NET4 in $IPV4_BYPASS; do
    firewall_rule -A "$MANGLE_CHAIN4" -d "$NET4" -j RETURN || return 1
  done
  for DIRECT_IP in $DIRECT_IPV4; do
    firewall_rule -A "$MANGLE_CHAIN4" -d "$DIRECT_IP/32" -p udp -j RETURN || return 1
  done
  for PROTOCOL in tcp udp; do
    firewall_rule -A "$MANGLE_CHAIN4" -p "$PROTOCOL" -j TPROXY \
      --on-port "$TPROXY_PORT" --tproxy-mark "$MARK/$MARK_MASK" || return 1
  done
  firewall_rule -I PREROUTING 1 -i "$LAN_IF" -s "$LAN_NET4" -j "$MANGLE_CHAIN4"
}

rules4_nat() {
  firewall_rule -N "$DNS_CHAIN4" || return 1
  for PROTOCOL in udp tcp; do
    firewall_rule -A "$DNS_CHAIN4" -p "$PROTOCOL" -j REDIRECT --to-ports "$DNS_PORT" || return 1
  done
  for PROTOCOL in udp tcp; do
    firewall_rule -I PREROUTING 1 -i "$LAN_IF" -s "$LAN_NET4" \
      -p "$PROTOCOL" --dport 53 -j "$DNS_CHAIN4" || return 1
  done
}

rules6_mangle() {
  firewall_rule -N "$MANGLE_CHAIN6" || return 1
  # The fake-IP range can be ULA. Intercept it before local/ULA returns.
  for PROTOCOL in tcp udp; do
    firewall_rule -A "$MANGLE_CHAIN6" -d "$FAKE_IP6_RANGE" -p "$PROTOCOL" -j TPROXY \
      --on-port "$TPROXY_PORT" --tproxy-mark "$MARK/$MARK_MASK" || return 1
  done
  for NET6 in $LAN_PREFIXES6 ::/128 ::1/128 ::ffff:0:0/96 64:ff9b::/96 64:ff9b:1::/48 100::/64 2001:db8::/32 fe80::/10 fc00::/7 ff00::/8; do
    firewall_rule -A "$MANGLE_CHAIN6" -d "$NET6" -j RETURN || return 1
  done
  for PROTOCOL in tcp udp; do
    firewall_rule -A "$MANGLE_CHAIN6" -p "$PROTOCOL" -j TPROXY \
      --on-port "$TPROXY_PORT" --tproxy-mark "$MARK/$MARK_MASK" || return 1
  done
  firewall_rule -I PREROUTING 1 -i "$LAN_IF" -j "$MANGLE_CHAIN6"
}

read_fake_ip6_range() {
  awk '
    /^[[:space:]]*fake-ip-range6[[:space:]]*:/ {
      value=$0
      sub(/^[^:]*:[[:space:]]*/, "", value)
      sub(/[[:space:]]+#.*/, "", value)
      gsub(/^[[:space:]]+/, "", value)
      gsub(/[[:space:]]+$/, "", value)
      if ((substr(value,1,1) == "\"" && substr(value,length(value),1) == "\"") ||
          (substr(value,1,1) == "\047" && substr(value,length(value),1) == "\047")) {
        value=substr(value,2,length(value)-2)
      }
      print value
      exit
    }
  ' "$CFG" 2>/dev/null
}

read_direct_ipv4() {
  # Require an explicit top-level DNS mapping. A nested match is ambiguous,
  # so a duplicate or unsupported layout disables this optional bypass.
  FAKE_IPV4=$(awk '
    /^[^[:space:]#]/ {
      dns=($0 ~ /^dns[[:space:]]*:[[:space:]]*(#.*)?$/)
      blocks+=dns; indent=0; next
    }
    dns && /^ +[^[:space:]#-]/ {
      match($0, /^ +/)
      if (!indent || RLENGTH < indent) indent=RLENGTH
    }
    dns && /^  fake-ip-range[[:space:]]*:/ {
      value=$0; sub(/^[^:]*:[[:space:]]*/, "", value)
      sub(/[[:space:]]+#.*/, "", value); sub(/[[:space:]]+$/, "", value)
      if (value ~ /^".*"$/ || value ~ /^\047.*\047$/) value=substr(value,2,length(value)-2)
      ranges++
    }
    END { if (blocks == 1 && indent == 2 && ranges == 1) print value; else exit 1 }
  ' "$CFG" 2>/dev/null) || return 1

  awk -v fake="$FAKE_IPV4" -v special="$IPV4_BYPASS 100.64.0.0/10 192.0.0.0/24 192.0.2.0/24 198.18.0.0/15 198.51.100.0/24 203.0.113.0/24" '
    function ipv4(text, octet, i, address) {
      if (split(text, octet, /\./) != 4) return -1
      for (i=1; i<=4; i++) {
        if (octet[i] !~ /^(0|[1-9][0-9]*)$/ || octet[i] > 255) return -1
        address=address*256+octet[i]
      }
      return address
    }
    BEGIN {
      total=split(fake " " special, cidrs, " ")
      for (i=1; i<=total; i++) {
        if (split(cidrs[i], range, "/") != 2 || range[2] !~ /^(0|[1-9][0-9]?)$/ || range[2] > 32)
          exit 1
        address=ipv4(range[1]); if (address < 0) exit 1
        block=2^(32-range[2])
        lower[i]=int(address/block)*block
        upper[i]=lower[i]+block-1
      }
    }
    {
      sub(/#.*/, ""); sub(/^[[:space:]]+/, ""); sub(/[[:space:]]+$/, "")
      if ($0 == "") next
      address=ipv4($0); if (address < 0) exit 1
      for (i=1; i<=total; i++) if (address >= lower[i] && address <= upper[i]) exit 1
      if (!seen[$0]++) {
        if (++count > 32) exit 1
        print $0
      }
    }
  ' "$BASE/config/direct-ipv4.txt" 2>/dev/null
}

# Preflight exits without tearing down existing rules. Restore consumes text
# rather than argv, so allow only single-token interface and CIDR settings.
mkdir -p "$BASE/run" || { printf 'ERROR: 无法创建运行目录\n' >&2; exit 1; }
[ -n "$LAN_IF" ] || { echo 'ERROR: 未识别唯一热点接口，请在版本管理中指定接口和网段' >&2; exit 1; }
case "$LAN_IF" in ''|*[!A-Za-z0-9_.:-]*) printf 'ERROR: 无效的热点接口名\n' >&2; exit 1 ;; esac
case "$LAN_NET4" in
  ''|*[!0-9./]*) printf 'ERROR: 无效的 IPv4 热点网段\n' >&2; exit 1 ;;
esac
load_ports || { echo 'ERROR: 端口配置无效，未启用转发' >&2; exit 1; }
listeners_ready || { echo 'ERROR: 监听进程归属不符，未启用转发' >&2; exit 1; }
for PORT in "$TPROXY_PORT" "$DNS_PORT"; do
  case "$PORT" in ''|*[!0-9]*) printf 'ERROR: 无效的防火墙端口\n' >&2; exit 1 ;; esac
done
ip link show "$LAN_IF" >/dev/null 2>&1 || { printf 'ERROR: 找不到热点接口 %s\n' "$LAN_IF" >&2; exit 1; }
ip6t -t mangle -S >/dev/null 2>&1 || { printf 'ERROR: 设备缺少 IPv6 mangle 表\n' >&2; exit 1; }
grep -qx 'TPROXY' /proc/net/ip6_tables_targets 2>/dev/null || { printf 'ERROR: 内核缺少 IPv6 TPROXY target\n' >&2; exit 1; }

FAKE_IP6_RANGE=$(read_fake_ip6_range)
case "$FAKE_IP6_RANGE" in
  *:*/*)
    case "$FAKE_IP6_RANGE" in
      *[!0-9A-Fa-f:./]*) printf 'ERROR: 配置缺少有效的 dns.fake-ip-range6\n' >&2; exit 1 ;;
    esac
    ;;
  *) printf 'ERROR: 配置缺少有效的 dns.fake-ip-range6\n' >&2; exit 1 ;;
esac

# Route output contains normalized networks. Only pass IPv6 CIDR tokens to restore.
LAN_PREFIXES6=$(ip -6 route show dev "$LAN_IF" scope link 2>/dev/null |
  awk '$1 ~ /^[0-9A-Fa-f:.]+\/[0-9]+$/ && $1 ~ /:/ && !seen[$1]++ {print $1}')

IPV4_BYPASS='0.0.0.0/8 10.0.0.0/8 127.0.0.0/8 169.254.0.0/16 172.16.0.0/12 192.168.0.0/16 224.0.0.0/4 240.0.0.0/4'
DIRECT_IPV4=''
if [ -e "$BASE/config/direct-ipv4.txt" ]; then
  if [ ! -f "$BASE/config/direct-ipv4.txt" ] || ! DIRECT_IPV4=$(read_direct_ipv4); then
    DIRECT_IPV4=''
    printf 'WARN: 已忽略 direct-ipv4.txt，请检查服务器地址与 IPv4 Fake-IP 地址池。\n' >&2
  fi
fi

LEGACY_TABLE_MARKER=$BASE/run/owns-route-table-$ROUTE_TABLE
EXISTING4=$(ip route show table "$ROUTE_TABLE" 2>/dev/null || true)
if [ -n "$EXISTING4" ] && [ ! -f "$TABLE_MARKER4" ] && [ ! -f "$LEGACY_TABLE_MARKER" ]; then
  printf 'ERROR: IPv4 route table %s is owned by another component:\n%s\n' "$ROUTE_TABLE" "$EXISTING4" >&2
  exit 1
fi

EXISTING6=$(ip -6 route show table "$ROUTE_TABLE" 2>/dev/null || true)
if [ -n "$EXISTING6" ] && [ ! -f "$TABLE_MARKER6" ]; then
  printf 'ERROR: IPv6 route table %s is owned by another component:\n%s\n' "$ROUTE_TABLE" "$EXISTING6" >&2
  exit 1
fi

# Start from a known state. The stop script removes both current and legacy
# IPv4 rules as well as any partially installed IPv6 rules.
"$D/firewall-stop.sh" || { echo 'ERROR: 原防火墙规则未清理' >&2; exit 1; }
printf '%s %s\n' "$LAN_IF" "$LAN_NET4" > "$BASE/run/hotspot.applied" || exit 1

touch "$TABLE_MARKER4" || fail "无法记录 IPv4 路由表所有权"
ip route add local 0.0.0.0/0 dev lo table "$ROUTE_TABLE" || fail "无法创建 IPv4 本地路由"
ip rule add pref "$RULE_PREF" fwmark "$MARK/$MARK_MASK" lookup "$ROUTE_TABLE" || fail "无法创建 IPv4 策略路由"

touch "$TABLE_MARKER6" || fail "无法记录 IPv6 路由表所有权"
ip -6 route add local ::/0 dev lo table "$ROUTE_TABLE" || fail "无法创建 IPv6 本地路由"
ip -6 rule add pref "$RULE_PREF" fwmark "$MARK/$MARK_MASK" lookup "$ROUTE_TABLE" || fail "无法创建 IPv6 策略路由"

# Apply DNS first so the IPv4 mangle chain can return port 53 to REDIRECT.
# IPv6 only needs mangle, including on devices without the IPv6 nat table.
apply_table iptables nat rules4_nat || fail "无法安装 IPv4 DNS 重定向"
apply_table iptables mangle rules4_mangle || fail "无法安装 IPv4 TProxy"
apply_table ip6tables mangle rules6_mangle || fail "无法安装 IPv6 TProxy"

if [ -n "$DIRECT_IPV4" ]; then
  printf 'IPv4 UDP direct destinations: %s\n' "$(printf '%s\n' "$DIRECT_IPV4" | wc -l)"
fi
echo "IPv4 and IPv6 TProxy enabled. fake-ip-range6=$FAKE_IP6_RANGE"
