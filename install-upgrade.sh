#!/system/bin/sh

# Transactional Mihomo 2.6-RC2.7 dual-stack upgrade.
# Default: install, restart, verify, and automatically roll back on failure.
# Use --stage-only to install without restarting the currently running service.

set -u
umask 077

D=$(dirname "$0")
. "$D/scripts/env.sh" || exit 1
SCRIPTS=$BASE/scripts
INSTALL_LOCK=$BASE/run/install-v26.lock
BACKEND_LOCK=$BASE/run/ufi-backend.lock
LAST_BACKUP=$BASE/run/last-v26-upgrade-backup
FILES='env.sh firewall-start.sh firewall-stop.sh start.sh stop.sh status.sh boot-start.sh uninstall.sh ufi-backend.sh stage2 frontend.js'
STAGE_HELPER="$BASE/run/.stage2-new.$$"
BACKUP_READY=0
BACKUP_DIR=''
NEW_CORE=''
KEEP_CORE=0
RESTORE_RUNTIME=0
HAVE_BACKEND_LOCK=0

say() { printf '%s\n' "$*"; }

release_lock() {
  rm -f "$STAGE_HELPER"
  if [ -n "${PORT_CHECK:-}" ]; then rm -f "$PORT_CHECK"; fi
  if [ -n "$NEW_CORE" ]; then rm -f "$NEW_CORE"; fi
  if [ "$HAVE_BACKEND_LOCK" -eq 1 ]; then
    rm -f "$BACKEND_LOCK/pid" 2>/dev/null || true
    rmdir "$BACKEND_LOCK" 2>/dev/null || true
  fi
  rm -f "$INSTALL_LOCK/pid" 2>/dev/null || true
  rmdir "$INSTALL_LOCK" 2>/dev/null || true
}

retain_upgrade_backup() {
  # Only the copy created by this invocation; older user backups are untouched.
  case "$BACKUP_DIR" in "$BASE"/backups/upgrade-v26-[0-9]*) ;; *) return 1 ;; esac
  [ ! -L "$BACKUP_DIR" ] || return 1
  if [ "$(sed -n '1p' "$LAST_BACKUP" 2>/dev/null || true)" = "$BACKUP_DIR" ]; then rm -f "$LAST_BACKUP"; fi
  # Keep exactly one version for manual rollback, including a replaced core.
  previous=$BASE/backups/micatty-previous
  [ ! -L "$previous" ] || return 1
  [ ! -e "$previous" ] || [ -f "$previous/verified" ] || return 1
  for item in $FILES .mihomo-previous; do
    if [ -s "$BACKUP_DIR/$item" ]; then
      sha256sum < "$BACKUP_DIR/$item" > "$BACKUP_DIR/$item.sha" || return 1
    fi
  done
  touch "$BACKUP_DIR/verified" || return 1
  if [ -d "$previous" ]; then mv "$previous" "$BACKUP_DIR.old" || return 1; fi
  if ! mv "$BACKUP_DIR" "$previous"; then
    if [ -d "$BACKUP_DIR.old" ]; then mv "$BACKUP_DIR.old" "$previous"; fi
    return 1
  fi
  if [ -d "$BACKUP_DIR.old" ]; then rm -rf "$BACKUP_DIR.old"; fi
}

acquire_lock() {
  if mkdir "$INSTALL_LOCK" 2>/dev/null; then
    if ! printf '%s\n' "$$" > "$INSTALL_LOCK/pid"; then
      rmdir "$INSTALL_LOCK" 2>/dev/null || true
      die '无法记录升级锁'
    fi
    return 0
  fi

  OLD_PID=$(sed -n '1p' "$INSTALL_LOCK/pid" 2>/dev/null || true)
  [ -n "$OLD_PID" ] || die '另一个升级操作正在取得锁，请稍后再试'
  case "$OLD_PID" in
    ''|*[!0-9]*) OLD_PID='' ;;
  esac
  if [ -n "$OLD_PID" ] && kill -0 "$OLD_PID" 2>/dev/null; then
    die "另一个 2.6 升级或回退操作正在运行（PID $OLD_PID）"
  fi

  rm -f "$INSTALL_LOCK/pid" 2>/dev/null || true
  rmdir "$INSTALL_LOCK" 2>/dev/null || die "发现无法自动清理的升级锁：$INSTALL_LOCK"
  mkdir "$INSTALL_LOCK" 2>/dev/null || die '无法取得升级锁'
  if ! printf '%s\n' "$$" > "$INSTALL_LOCK/pid"; then
    rmdir "$INSTALL_LOCK" 2>/dev/null || true
    die '无法记录升级锁'
  fi
}

lock_backend() {
  if ! mkdir "$BACKEND_LOCK" 2>/dev/null; then
    OWNER_PID=$(read_first_line "$BACKEND_LOCK/pid") || OWNER_PID=''
    if [ -z "$OWNER_PID" ] || { valid_pid "$OWNER_PID" && kill -0 "$OWNER_PID" 2>/dev/null; }; then
      die '另一个后端操作正在运行，请稍后升级'
    fi
    rm -f "$BACKEND_LOCK/pid" && rmdir "$BACKEND_LOCK" && mkdir "$BACKEND_LOCK" ||
      die '无法取得后端升级锁'
  fi
  HAVE_BACKEND_LOCK=1
  printf '%s\n' "$$" > "$BACKEND_LOCK/pid" || die '无法记录后端升级锁'
}

restore_files() {
  [ "$BACKUP_READY" -eq 1 ] || return 0
  for NAME in $FILES; do
    if [ -f "$BACKUP_DIR/$NAME" ]; then
      cp "$BACKUP_DIR/$NAME" "$SCRIPTS/.$NAME.restore.$$" || return 1
      chmod 700 "$SCRIPTS/.$NAME.restore.$$" 2>/dev/null || true
      mv "$SCRIPTS/.$NAME.restore.$$" "$SCRIPTS/$NAME" || return 1
    elif [ -f "$BACKUP_DIR/.missing-$NAME" ]; then
      rm -f "$SCRIPTS/$NAME" || return 1
    fi
  done
}

die() {
  say "ERROR: $*" >&2
  if [ "$BACKUP_READY" -eq 1 ]; then
    say '正在恢复升级前脚本……' >&2
    if [ "$RESTORE_RUNTIME" -eq 1 ]; then sh "$SCRIPTS/stop.sh" >/dev/null 2>&1 || true; fi
    if [ "$KEEP_CORE" -eq 1 ]; then
      if mv -f "$BACKUP_DIR/.mihomo-previous" "$BIN"; then
        KEEP_CORE=0
      else
        say "ERROR: 旧内核备份位于 $BACKUP_DIR/.mihomo-previous" >&2
      fi
    fi
    if restore_files; then
      if [ "$RESTORE_RUNTIME" -eq 1 ] && [ "$KEEP_CORE" -eq 0 ]; then
        RESTORE_OPTION=
        if grep -q -- '--ports-planned' "$SCRIPTS/start.sh"; then RESTORE_OPTION=--ports-planned; fi
        if sh "$SCRIPTS/start.sh" $RESTORE_OPTION; then
          say '已恢复升级前脚本与服务。' >&2
        else
          say "ERROR: 旧版脚本已恢复，重新启动失败。备份位于 $BACKUP_DIR" >&2
        fi
      fi
    else
      say "ERROR: 自动恢复脚本失败；备份位于 $BACKUP_DIR" >&2
    fi
  fi
  exit 1
}

source_for() {
  case "$1" in
    stage2) printf '%s\n' "$STAGE_HELPER" ;;
    frontend.js) printf '%s/frontend.js\n' "$D" ;;
    ufi-backend.sh) printf '%s/ufi-backend.sh\n' "$D" ;;
    *) printf '%s/scripts/%s\n' "$D" "$1" ;;
  esac
}

read_config_value() {
  KEY=$1
  awk -v wanted="$KEY" '
    $0 ~ "^[[:space:]]*" wanted "[[:space:]]*:" {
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

[ "$(id -u 2>/dev/null)" = "0" ] || die '请在 UFI-Tools TTYD 的 Root 环境执行'
[ -d "$SCRIPTS" ] || die "未找到 $SCRIPTS"
[ -x "$BIN" ] || die "未找到可执行 Mihomo：$BIN"
[ -f "$CFG" ] || die "未找到配置：$CFG"
PENDING_UPGRADE=0
STAGE_ONLY=0
UPDATE_CORE=0
for FLAG in "$@"; do
  case "$FLAG" in
    --pending) PENDING_UPGRADE=1 ;;
    --stage-only) STAGE_ONLY=1 ;;
    --update-core) UPDATE_CORE=1 ;;
    *) die "未知升级选项：$FLAG" ;;
  esac
done
if [ "$PENDING_UPGRADE" -eq 1 ]; then
  [ -f "$BASE/run/setup-pending" ] || die '待配置升级模式缺少 setup-pending 标记'
  grep -q '    url: __SUBSCRIPTION_URL__' "$CFG" || die '待配置标记与订阅占位符不一致，拒绝升级'
fi
[ "$STAGE_ONLY:$UPDATE_CORE" != '1:1' ] || die '更换内核须验证启动，请移除 --no-start'

mkdir -p "$BASE/run" "$BASE/backups" || die '无法创建升级工作目录'
acquire_lock
trap release_lock EXIT
trap 'die "升级被中断"' HUP INT TERM
lock_backend
[ ! -f "$BASE/run/config-transaction/active" ] || die "存在未完成的配置操作，请先在旧管理器重启服务进行恢复"

say '== 升级预检 =='
unpack_mihomo "$D/stage2.gz" "$STAGE_HELPER" || die '二阶段工具解压失败'
[ "$("$STAGE_HELPER" version)" = stage2-v2 ] || die '二阶段工具自检失败'
for NAME in $FILES; do
  SOURCE=$(source_for "$NAME")
  [ -f "$SOURCE" ] || die "升级包缺少 $SOURCE"
  [ "$NAME" = stage2 ] || [ "$NAME" = frontend.js ] || sh -n "$SOURCE" || die "$NAME 语法校验失败"
  say "OK: $NAME"
done

ip6tables -t mangle -S >/dev/null 2>&1 || die '设备缺少 IPv6 mangle 表'
grep -qx 'TPROXY' /proc/net/ip6_tables_targets 2>/dev/null || die '设备内核缺少 IPv6 TPROXY target'

TOP_IPV6=$(awk -F':[[:space:]]*' '/^ipv6[[:space:]]*:/ {print $2; exit}' "$CFG" 2>/dev/null | tr -d " '\"\r")
[ "$TOP_IPV6" = 'true' ] || die '配置顶层 ipv6 不是 true'

DNS_IPV6=$(awk -F':[[:space:]]*' '
  /^dns[[:space:]]*:/ {in_dns=1; next}
  /^[^[:space:]]/ {in_dns=0}
  in_dns && /^[[:space:]]+ipv6[[:space:]]*:/ {print $2; exit}
' "$CFG" 2>/dev/null | tr -d " '\"\r")
[ "$DNS_IPV6" = 'true' ] || die '配置中的 dns.ipv6 不是 true'

FAKE_IP6_RANGE=$(read_config_value fake-ip-range6)
case "$FAKE_IP6_RANGE" in
  *:*/*) say "OK: fake-ip-range6=$FAKE_IP6_RANGE" ;;
  *) die '配置缺少有效的 dns.fake-ip-range6' ;;
esac

CHECK_BIN=$BIN
if [ "$UPDATE_CORE" -eq 1 ]; then
  [ -f "$D/runtime/mihomo.gz" ] || die '升级内核需使用完整 arm64 安装包'
  NEW_CORE=$(mktemp "$BASE/bin/.mihomo-new.XXXXXX") || die '无法暂存新版内核'
  unpack_mihomo "$D/runtime/mihomo.gz" "$NEW_CORE" || die '无法解压新版内核'
  "$NEW_CORE" -v || die '新版内核无法在此设备运行'
  if cmp -s "$NEW_CORE" "$BIN"; then
    say '当前内核与完整包一致。'
  else
    CHECK_BIN=$NEW_CORE
  fi
fi
if [ "$PENDING_UPGRADE" -eq 0 ]; then
  if [ "$STAGE_ONLY" -eq 0 ]; then
    PORT_CHECK=$(mktemp "$BASE/run/.portcheck.XXXXXXXX") || die '无法创建端口预检副本'
    cat "$CFG" > "$PORT_CHECK" || die '无法复制预检配置'
    CHECK_PID=$(read_first_line "$PIDFILE") || CHECK_PID=0
    if ! is_mihomo_pid "$CHECK_PID"; then CHECK_PID=0; fi
    [ -s "$PORT_CHECK" ] || die '端口预检副本为空，未停止现有服务'
    PORT_RESULT=$("$STAGE_HELPER" ports plan "$PORT_CHECK" "$CHECK_PID" 2>&1) ||
      die "端口预检未通过，未停止现有服务。$PORT_RESULT"
    rm -f "$PORT_CHECK"
    PORT_CHECK=
  fi
  "$CHECK_BIN" -t -d "$BASE" -f "$CFG" || die '内核未通过现有配置校验'
else
  say 'INFO: 待配置后端保留订阅占位符；跳过尚无法执行的 Mihomo 配置校验。'
fi

STAMP=$(date +%s 2>/dev/null || echo 0)$$
BACKUP_DIR=$BASE/backups/upgrade-v26-$STAMP
mkdir "$BACKUP_DIR" || die '无法创建升级备份目录'

for NAME in $FILES; do
  if [ -f "$SCRIPTS/$NAME" ]; then
    cp "$SCRIPTS/$NAME" "$BACKUP_DIR/$NAME" || die "备份 $NAME 失败"
    chmod 600 "$BACKUP_DIR/$NAME" 2>/dev/null || true
  else
    : > "$BACKUP_DIR/.missing-$NAME" || die "记录新增文件 $NAME 失败"
    chmod 600 "$BACKUP_DIR/.missing-$NAME" 2>/dev/null || true
  fi
done
BACKUP_READY=1
printf '%s\n' "$BACKUP_DIR" > "$LAST_BACKUP" || die '无法记录回退点'
chmod 600 "$LAST_BACKUP" 2>/dev/null || true
say "升级前脚本已备份：$BACKUP_DIR"

if [ "$CHECK_BIN" != "$BIN" ]; then
  if [ "$PENDING_UPGRADE" -eq 0 ]; then
    PID=$(read_first_line "$PIDFILE") || PID=''
    if is_mihomo_pid "$PID"; then RESTORE_RUNTIME=1; fi
    sh "$SCRIPTS/stop.sh" || die '停止旧内核失败'
  fi
  # Keep the old inode for rollback, falling back to a copy if needed.
  ln "$BIN" "$BACKUP_DIR/.mihomo-previous" 2>/dev/null ||
    cp -p "$BIN" "$BACKUP_DIR/.mihomo-previous" || die '无法保存旧内核'
  KEEP_CORE=1
  mv -f "$NEW_CORE" "$BIN" || die '替换内核失败'
fi

for NAME in $FILES; do
  SOURCE=$(source_for "$NAME")
  TEMP=$SCRIPTS/.$NAME.new.$$
  cp "$SOURCE" "$TEMP" || die "复制 $NAME 失败"
  MODE=700; [ "$NAME" != frontend.js ] || MODE=600
  chmod "$MODE" "$TEMP" || die "设置 $NAME 权限失败"
  mv "$TEMP" "$SCRIPTS/$NAME" || die "安装 $NAME 失败"
done

say 'Beta 2.6-RC2.7 脚本已安装，沿用现有配置。'

if [ "$PENDING_UPGRADE" -eq 1 ]; then
  BACKUP_READY=0
  KEEP_CORE=0
  retain_upgrade_backup || say 'WARN: 无法建立手动回退点'
  say '待配置后端升级完成；保持 Mihomo 停止，不设置开机自启。'
  exit 0
fi

if [ "$STAGE_ONLY" -eq 1 ]; then
  BACKUP_READY=0
  retain_upgrade_backup || say 'WARN: 无法建立手动回退点'
  say '已按 stage-only 模式保留当前进程。下次重启 Mihomo 时启用 RC2.7 脚本。'
  exit 0
fi

say '== 首次双栈重启与健康检查 =='
RESTORE_RUNTIME=1
if OUTPUT=$(sh "$SCRIPTS/ufi-backend.sh" restart --upgrade "$$" 2>&1); then
  RESTORE_RUNTIME=0
  BACKUP_READY=0
  KEEP_CORE=0
  say "$OUTPUT"
  say '升级成功：IPv4 与 IPv6 TProxy 健康检查均已通过。'
  retain_upgrade_backup || say 'WARN: 无法建立手动回退点'
  exit 0
fi

say "$OUTPUT" >&2
die '双栈启动失败，正在恢复升级前版本'
