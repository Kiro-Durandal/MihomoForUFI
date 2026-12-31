#!/system/bin/sh

set -u

D=$(dirname "$0")
. "$D/env.sh"

echo "== process =="
if [ -f "$PIDFILE" ]; then
  P=$(read_first_line "$PIDFILE") || P=''
  if is_mihomo_pid "$P"; then echo "running PID=$P"; else echo "stale or foreign pid"; fi
else
  echo "stopped"
fi

echo "== ports =="
print_ports || echo '端口配置不可用'
if listeners_ready; then echo 'verified=1'; else echo 'verified=0'; fi

echo "== IPv4 policy route =="
ip rule show 2>/dev/null | grep "^$RULE_PREF:" || true
ip route show table "$ROUTE_TABLE" 2>/dev/null || true

echo "== IPv6 policy route =="
ip -6 rule show 2>/dev/null | grep "^$RULE_PREF:" || true
ip -6 route show table "$ROUTE_TABLE" 2>/dev/null || true

echo "== IPv4 chains =="
iptables -t mangle -S "$MANGLE_CHAIN4" 2>/dev/null || true
iptables -t nat -S "$DNS_CHAIN4" 2>/dev/null || true

echo "== IPv6 chain =="
ip6tables -t mangle -S "$MANGLE_CHAIN6" 2>/dev/null || true

echo "== log bytes =="
printf 'current=%s\nprevious=%s\n' "$(file_size "$LOG")" "$(file_size "$LOG.previous")"

echo "== recent log =="
tail -n 40 "$LOG" 2>/dev/null || true
