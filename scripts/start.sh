#!/system/bin/sh

set -u

D=$(dirname "$0")
. "$D/env.sh"

case "${1:-}" in
  '') CONFIG_VALIDATED=0 ;;
  --validated-config) CONFIG_VALIDATED=1 ;;
  --ports-planned) CONFIG_VALIDATED=2 ;;
  *) echo "Unknown start option: $1" >&2; exit 1 ;;
esac

trim_log_before_start() {
  [ -f "$LOG" ] || return 0
  SIZE=$(file_size "$LOG")
  [ "$SIZE" -gt "$LOG_MAX_BYTES" ] 2>/dev/null || return 0

  TEMP_LOG=$BASE/logs/.mihomo.previous.$$.tmp
  if tail -c "$LOG_KEEP_BYTES" "$LOG" > "$TEMP_LOG" 2>/dev/null; then
    chmod 600 "$TEMP_LOG" 2>/dev/null || true
    mv "$TEMP_LOG" "$LOG.previous" || return 1
    : > "$LOG" || return 1
    chmod 600 "$LOG" 2>/dev/null || true
    printf 'Trimmed Mihomo log from %s bytes; preserved the last %s bytes in %s.previous\n' \
      "$SIZE" "$LOG_KEEP_BYTES" "$LOG"
  else
    rm -f "$TEMP_LOG"
    return 1
  fi
}

mkdir -p "$BASE/bin" "$BASE/config" "$BASE/providers" "$BASE/logs" "$BASE/run" || exit 1
[ -x "$BIN" ] || { echo "Missing executable: $BIN"; exit 1; }
[ -f "$CFG" ] || { echo "Missing config: $CFG"; exit 1; }
[ ! -f "$PENDING_MARKER" ] || [ "$CONFIG_VALIDATED" -eq 2 ] || { echo 'Configuration is pending.' >&2; exit 1; }

if [ -f "$PIDFILE" ]; then
  P=$(read_first_line "$PIDFILE") || P=''
  if is_mihomo_pid "$P"; then
    "$D/firewall-start.sh" || exit $?
    echo "Already running; TProxy rules refreshed: $P"
    exit 0
  fi
  echo "Removing stale or foreign PID file: ${P:-empty}" >&2
  rm -f "$PIDFILE"
fi

for PROC_DIR in /proc/[0-9]*; do
  FOUND_PID=${PROC_DIR##*/}
  if is_mihomo_pid "$FOUND_PID"; then
    printf '%s\n' "$FOUND_PID" > "$PIDFILE"
    "$D/firewall-start.sh" || exit $?
    echo "Recovered running Mihomo and refreshed TProxy rules, PID=$FOUND_PID"
    exit 0
  fi
done

# All cold starts go through the serialized preflight and rollback path.
case "$CONFIG_VALIDATED" in
  0) exec sh "$D/ufi-backend.sh" restart ;;
  1) exec sh "$D/ufi-backend.sh" restart --validated-config ;;
esac
trim_log_before_start || { echo "Failed to trim oversized Mihomo log" >&2; exit 1; }

nohup "$BIN" -d "$BASE" -f "$CFG" </dev/null >>"$LOG" 2>&1 &
P=$!
printf '%s\n' "$P" > "$PIDFILE"
READY=0
WAIT_TRY=0
while [ "$WAIT_TRY" -lt 30 ]; do
  sleep 1
  if ! is_mihomo_pid "$P"; then break; fi
  if listeners_ready 2>/dev/null; then READY=1; break; fi
  WAIT_TRY=$((WAIT_TRY + 1))
done

if [ "$READY" -ne 1 ]; then
  listeners_ready || true
  if is_mihomo_pid "$P"; then
    kill "$P" 2>/dev/null || true
  fi
  rm -f "$PIDFILE"
  echo 'ERROR: 未确认 Mixed、TProxy、DNS 和控制器监听属于本次启动的 Mihomo，未启用转发。' >&2
  exit 1
fi

"$D/firewall-start.sh"
RESULT=$?
if [ "$RESULT" -ne 0 ]; then
  if is_mihomo_pid "$P"; then
    kill "$P" 2>/dev/null || true
    sleep 1
    if is_mihomo_pid "$P"; then kill -9 "$P" 2>/dev/null || true; fi
  fi
  rm -f "$PIDFILE"
  exit "$RESULT"
fi

echo "Mihomo started, PID=$P"
