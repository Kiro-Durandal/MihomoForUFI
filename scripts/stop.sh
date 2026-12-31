#!/system/bin/sh

set -u

D=$(dirname "$0")
. "$D/env.sh"

stop_one() {
  STOP_PID=${1:-}
  kill "$STOP_PID" 2>/dev/null || true
  COUNT=0
  while [ "$COUNT" -lt 5 ] && is_mihomo_pid "$STOP_PID"; do
    sleep 1
    COUNT=$((COUNT + 1))
  done
  if is_mihomo_pid "$STOP_PID"; then
    kill -9 "$STOP_PID" 2>/dev/null || return 1
    # Wait for the ports to be released before letting the caller replace the core.
    for WAIT_TRY in 1 2 3; do
      is_mihomo_pid "$STOP_PID" || return 0
      sleep 1
    done
    is_mihomo_pid "$STOP_PID" && return 1
  fi
  return 0
}

# Firewall cleanup must remain available even if the binary, configuration or
# PID file is missing.
"$D/firewall-stop.sh" || exit 1

P=$(read_first_line "$PIDFILE") || P=''
if is_mihomo_pid "$P"; then stop_one "$P" || exit 1; fi

# Clean up any additional exact-path Mihomo processes left by an interrupted
# legacy start. Never match or kill unrelated processes by name alone.
for PROC_DIR in /proc/[0-9]*; do
  EXTRA_PID=${PROC_DIR##*/}
  if is_mihomo_pid "$EXTRA_PID"; then stop_one "$EXTRA_PID" || exit 1; fi
done

rm -f "$PIDFILE"
echo "Mihomo stopped."
