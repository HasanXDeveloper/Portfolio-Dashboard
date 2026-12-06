#!/usr/bin/env bash
set -euo pipefail
# Stops writes briefly so database + media are a consistent pair. Root only.
[[ $EUID -eq 0 ]] || { echo 'Run as root.' >&2; exit 1; }
task_data=${PORTFOLIO_BACKUP_DATA_DIR:-/var/lib/portfolio}
task_backups=${PORTFOLIO_BACKUP_DIR:-/var/backups/portfolio}
task_service=${PORTFOLIO_BACKUP_SERVICE:-portfolio.service}
[[ -d "$task_data" ]] || { echo 'Data directory missing.' >&2; exit 1; }
install -d -m 700 "$task_backups"
task_restart=false
if systemctl is-active --quiet "$task_service"; then
    task_restart=true
    systemctl stop "$task_service"
fi
trap 'if [[ "$task_restart" == true ]]; then systemctl start "$task_service"; fi' EXIT
task_backup="$task_backups/portfolio-$(date -u +%Y%m%dT%H%M%SZ).tar.gz"
umask 077
tar -czf "$task_backup" -C "$task_data" .
tar -tzf "$task_backup" >/dev/null
sha256sum "$task_backup" > "$task_backup.sha256"
printf 'Backup saved: %s\n' "$task_backup"
