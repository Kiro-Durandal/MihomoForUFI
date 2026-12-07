#!/system/bin/sh

# Shared Mihomo runtime settings.
BASE=/data/f50-mihomo
BIN=$BASE/bin/mihomo
CFG=$BASE/config/config.yaml
LOG=$BASE/logs/mihomo.log
PIDFILE=$BASE/run/mihomo.pid
PENDING_MARKER=$BASE/run/setup-pending

LAN_IF=br0
LAN_NET4=192.168.0.0/24
TPROXY_PORT=7894
DNS_PORT=1053

MARK=0x40000000
MARK_MASK=0x40000000
ROUTE_TABLE=2022
RULE_PREF=9000

MANGLE_CHAIN4=F50_MIHOMO
DNS_CHAIN4=F50_MIHOMO_DNS
MANGLE_CHAIN6=F50_MIHOMO6

TABLE_MARKER4=$BASE/run/owns-route-table4-$ROUTE_TABLE
TABLE_MARKER6=$BASE/run/owns-route-table6-$ROUTE_TABLE

# Keep compatibility with older helper scripts that source env.sh.
LAN_NET=$LAN_NET4
MANGLE_CHAIN=$MANGLE_CHAIN4
DNS_CHAIN=$DNS_CHAIN4
TABLE_MARKER=$TABLE_MARKER4

# The active log is trimmed only while Mihomo is stopped, before a new start.
LOG_MAX_BYTES=8388608
LOG_KEEP_BYTES=2097152
BOOT_LOG_MAX_BYTES=1048576
BOOT_LOG_KEEP_BYTES=262144

read_first_line() {
  FIRST_LINE=''
  IFS= read -r FIRST_LINE 2>/dev/null < "$1" || [ -n "${FIRST_LINE:-}" ] || return 1
  printf '%s\n' "$FIRST_LINE"
}

kernel_version() (
  [ -x "$BIN" ] || return 1
  KEY=$(stat -c '%d:%i:%s:%Y:%Z' "$BIN" 2>/dev/null) || KEY=''
  CACHE=$BASE/run/kernel-version
  if [ -n "$KEY" ] && [ -f "$CACHE" ]; then
    {
      IFS= read -r CACHED_KEY && IFS= read -r CACHED_VERSION
    } 2>/dev/null < "$CACHE" && [ "$KEY" = "$CACHED_KEY" ] && [ -n "$CACHED_VERSION" ] && {
      printf '%s\n' "$CACHED_VERSION"
      return 0
    }
  fi
  VERSION_OUTPUT=$("$BIN" -v 2>/dev/null) || return 1
  IFS= read -r VERSION_LINE <<EOF
$VERSION_OUTPUT
EOF
  [ -n "$VERSION_LINE" ] || return 1
  printf '%s\n' "$VERSION_LINE"
  if [ -n "$KEY" ] && [ -w "$BASE/run" ]; then
    umask 077
    if printf '%s\n%s\n' "$KEY" "$VERSION_LINE" > "$CACHE.$$"; then
      mv -f "$CACHE.$$" "$CACHE" 2>/dev/null || rm -f "$CACHE.$$"
    fi
  fi
)

file_size() {
  [ -f "$1" ] || { printf '0\n'; return; }
  FILE_BYTES=$(stat -c %s "$1" 2>/dev/null) || FILE_BYTES=$(wc -c < "$1" 2>/dev/null)
  printf '%s\n' "${FILE_BYTES:-0}"
}

valid_pid() {
  case "${1:-}" in ''|*[!0-9]*) return 1 ;; esac
  [ "$1" -gt 1 ] 2>/dev/null
}

unpack_mihomo() {
  if command -v gzip >/dev/null 2>&1; then
    gzip -dc "$1" > "$2" || return 1
  else
    toybox gzip -dc "$1" > "$2" || return 1
  fi
  chmod 700 "$2"
}

is_mihomo_pid() {
  valid_pid "$1" && kill -0 "$1" 2>/dev/null || return 1
  EXE=$(readlink "/proc/$1/exe" 2>/dev/null) || EXE=''
  case "$EXE" in
    "$BIN"|"$BIN (deleted)") return 0 ;;
    '') ;;
    *) return 1 ;;
  esac
  # Some firmware hides the exe link. Match the full executable argument.
  ARGV0=$(tr '\000' '\n' 2>/dev/null < "/proc/$1/cmdline" | sed -n '1p;1q')
  [ "$ARGV0" = "$BIN" ]
}

# ss column 5 names the local socket. A remote port does not count as a listener.
listeners_ready() {
  ss -lntu 2>/dev/null | awk -v proxy="$TPROXY_PORT" -v dns="$DNS_PORT" -v ctl="$1" '
    $1 == "tcp" || $1 == "udp" {
      port=$5; sub(/^.*:/, "", port)
      if (port == proxy) proxied[$1]=1
      if (port == dns) resolved[$1]=1
      if ($1 == "tcp" && port == ctl) controller=1
    }
    END {
      exit !(proxied["tcp"] && proxied["udp"] && resolved["tcp"] && resolved["udp"] &&
             (ctl == "" || controller))
    }
  '
}
