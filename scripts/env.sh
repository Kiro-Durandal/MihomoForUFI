#!/system/bin/sh

# Shared Mihomo runtime settings.
BASE=/data/f50-mihomo
BIN=$BASE/bin/mihomo
CFG=$BASE/config/config.yaml
LOG=$BASE/logs/mihomo.log
PIDFILE=$BASE/run/mihomo.pid
PENDING_MARKER=$BASE/run/setup-pending

# Select a private, directly attached hotspot subnet. Explicit overrides
# must match an address on that interface. Never source the settings file.
hotspot_pairs() {
  ip -o -4 addr show 2>/dev/null | awk '
    $3=="inet" && $2~/^[a-zA-Z0-9_.:@-]+$/ {
      split($2,dev,"@");split($4,a,"/");p=a[2]+0
      if(p<8 || p>30 || split(a[1],v,".")!=4)next
      if(!(v[1]==10 || (v[1]==192 && v[2]==168) || (v[1]==172 && v[2]>=16 && v[2]<=31)))next
      ip=0;for(i=1;i<=4;i++)ip=ip*256+v[i]
      step=2^(32-p);net=int(ip/step)*step
      cidr=sprintf("%d.%d.%d.%d/%d",int(net/16777216),int(net/65536)%256,int(net/256)%256,net%256,p)
      rank=dev[1]=="br0"?1:dev[1]~/^(ap|swlan|softap|wlan[0-9]+_ap|br|wifiap)[0-9]*$/?2:dev[1]~/^wlan[0-9]+$/&&ip-net==1?3:9
      print dev[1],cidr,rank
    }'
}
resolve_hotspot() {
  requested=
  if [ -s "$BASE/config/hotspot.conf" ]; then
    IFS= read -r requested < "$BASE/config/hotspot.conf" || return 1
  fi
  pair=$(hotspot_pairs | awk -v target="$requested" '
    BEGIN {best=9}
    target!="" {if($1" "$2==target){print target;exit};next}
    $3<best {best=$3;answer=$1" "$2;ambiguous=0;next}
    $3==best && answer!=$1" "$2 {ambiguous=1}
    END{if(target=="" && !ambiguous && best<9)print answer}')
  [ -n "$pair" ] || return 1
  LAN_IF=${pair%% *}; LAN_NET4=${pair#* }; LAN_NET=$LAN_NET4
}
LAN_IF=
LAN_NET4=
resolve_hotspot || true
MIXED_PORT=
TPROXY_PORT=
TPROXY_LISTEN=
DNS_PORT=
CONTROL_PORT=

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

# Only decimal numbers cross the helper boundary. The final field identifies the configured wildcard.
port_helper() {
  "$BASE/scripts/stage2" ports "$@"
}

load_ports() {
  PORT_VALUES=$(port_helper show "$CFG" 0) || return 1
  case "$PORT_VALUES" in *[!0-9\ ]*) return 1 ;; esac
  set -- $PORT_VALUES
  [ "$#" -eq 5 ] || return 1
  case "$5" in
    4) TPROXY_LISTEN=0.0.0.0 ;;
    6) TPROXY_LISTEN=:: ;;
    *) return 1 ;;
  esac
  MIXED_PORT=$1
  TPROXY_PORT=$2
  DNS_PORT=$3
  CONTROL_PORT=$4
}

listeners_ready() {
  LISTENER_PID=$(read_first_line "$PIDFILE") || return 1
  is_mihomo_pid "$LISTENER_PID" || return 1
  port_helper verify "$CFG" "$LISTENER_PID" || return 1
  is_mihomo_pid "$LISTENER_PID"
}

print_ports() {
  load_ports || return 1
  printf 'tproxy_listen=%s\n' "$TPROXY_LISTEN"
  printf 'mixed_port=%s\ntproxy_port=%s\ndns_port=%s\ncontroller_port=%s\n' \
    "$MIXED_PORT" "$TPROXY_PORT" "$DNS_PORT" "$CONTROL_PORT"
}
