#!/system/bin/sh

# Read-only snapshot. Print states and aggregate counters, never the raw
# tethering dump, interface addresses, connection tuples or Mihomo config.
set -u

tethering_status() {
  awk '
    /^[[:space:]]*Log:[[:space:]]*$/ { exit }
    /^[[:space:]]*Offload HALs started[[:space:]]*$/ { hw="hal_started" }
    /^[[:space:]]*Offload HALs not started[[:space:]]*$/ { hw="hal_not_started" }
    /^[[:space:]]*Offload disabled[[:space:]]*$/ { hw="disabled" }
    /^[[:space:]]*mIsBpfEnabled:[[:space:]]*true[[:space:]]*$/ { bpf="enabled" }
    /^[[:space:]]*mIsBpfEnabled:[[:space:]]*false[[:space:]]*$/ { bpf="disabled" }
    END {
      if (hw != "") print "hardware_offload=" hw
      if (bpf != "") print "bpf_offload_config=" bpf
    }
  '
}

tproxy_totals() {
  RULE_COUNTERS=$("$1" -t mangle -L "$2" -n -v -x 2>/dev/null) || {
    printf '%s_tproxy_counters=unavailable\n' "$3"
    return
  }
  printf '%s\n' "$RULE_COUNTERS" | awk -v family="$3" '
    $1 ~ /^[0-9]+$/ && $2 ~ /^[0-9]+$/ && $3 == "TPROXY" {
      rules++
      if ($4 == "tcp" || $4 == "udp") { packets[$4]+=$1; bytes[$4]+=$2 }
    }
    # Within MiCatty IPv4 mangle, UDP RETURN rows with no port match are
    # the explicit direct destinations. The DNS return has a dpt:53 match.
    family == "ipv4" && $1 ~ /^[0-9]+$/ && $3 == "RETURN" && $4 == "udp" && NF == 9 {
      direct_rules++; direct_packets+=$1
    }
    END {
      if (!rules) { print family "_tproxy_counters=unavailable"; exit }
      printf "%s_tproxy_tcp_packets=%.0f\n%s_tproxy_udp_packets=%.0f\n", family, packets["tcp"], family, packets["udp"]
      printf "%s_tproxy_tcp_bytes=%.0f\n%s_tproxy_udp_bytes=%.0f\n", family, bytes["tcp"], family, bytes["udp"]
      if (family == "ipv4")
        printf "ipv4_direct_udp_rules=%.0f\nipv4_direct_udp_packets=%.0f\n", direct_rules, direct_packets
    }
  '
}

DUMP_STATUS=$(dumpsys -t 3 tethering --short 2>/dev/null | tethering_status)
case "$DUMP_STATUS" in
  *hardware_offload=*|*bpf_offload_config=*) ;;
  *)
    DUMP_STATUS=$(dumpsys -t 3 connectivity tethering 2>/dev/null | tethering_status)
    ;;
esac
case "$DUMP_STATUS" in *hardware_offload=*) ;; *) printf 'hardware_offload=unknown\n' ;; esac
case "$DUMP_STATUS" in *bpf_offload_config=*) ;; *) printf 'bpf_offload_config=unknown\n' ;; esac
[ -z "$DUMP_STATUS" ] || printf '%s\n' "$DUMP_STATUS"

case "$(settings get global tether_offload_disabled 2>/dev/null)" in
  0) printf 'hardware_offload_setting=allowed\n' ;;
  1) printf 'hardware_offload_setting=disabled\n' ;;
  null) printf 'hardware_offload_setting=default\n' ;;
  *) printf 'hardware_offload_setting=unknown\n' ;;
esac

# HAL and BPF fields describe the Android tethering service.
# Repeat this snapshot around an isolated game session; counters are cumulative.
tproxy_totals iptables F50_MIHOMO ipv4
tproxy_totals ip6tables F50_MIHOMO6 ipv6
