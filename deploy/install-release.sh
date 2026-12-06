#!/usr/bin/env bash
set -euo pipefail
# Run as root from a tested checkout. Builds remain an explicit preceding step.
[[ $EUID -eq 0 ]] || { echo 'Run as root.' >&2; exit 1; }
task_source=$(cd "$(dirname "$0")/.." && pwd)
cd "$task_source"
[[ -f .next/standalone/server.js ]] || { echo 'Run npm run build first.' >&2; exit 1; }
[[ -f /etc/portfolio/environment ]] || { echo 'Create /etc/portfolio/environment first.' >&2; exit 1; }
id portfolio >/dev/null 2>&1 || useradd --system --home-dir /var/lib/portfolio --shell /usr/sbin/nologin portfolio
install -d -o portfolio -g portfolio -m 750 /var/lib/portfolio
chown -R portfolio:portfolio /var/lib/portfolio
install -d -m 755 /srv/portfolio/releases
task_release="/srv/portfolio/releases/$(date -u +%Y%m%dT%H%M%SZ)-$(git rev-parse --short HEAD)"
mkdir "$task_release"
cp -a .next/standalone/. "$task_release/"
mkdir -p "$task_release/.next"
cp -a .next/static "$task_release/.next/"
cp -a public "$task_release/"
cp -a db "$task_release/"
mkdir -p "$task_release/.next/cache"
chown -R root:portfolio "$task_release"
chmod -R u=rwX,g=rX,o= "$task_release"
chown portfolio:portfolio "$task_release/.next/cache"
chmod 750 "$task_release/.next/cache"
task_previous=$(readlink -e /srv/portfolio/current || true)
if [[ -f /var/lib/portfolio/portfolio.sqlite ]]; then
    "$task_source/deploy/backup.sh"
fi
ln -s "$task_release" /srv/portfolio/current.next
mv -Tf /srv/portfolio/current.next /srv/portfolio/current
install -m 644 deploy/portfolio.service /etc/systemd/system/portfolio.service
systemctl daemon-reload
systemctl enable portfolio.service
systemctl restart portfolio.service
for task_attempt in $(seq 1 20); do
    if curl --fail --silent http://127.0.0.1:3000/api/health >/dev/null; then
        printf 'Active release: %s\nPrevious release: %s\n' "$task_release" "$task_previous"
        exit 0
    fi
    sleep 1
done
echo 'Health check failed. Keeping failed release for inspection.' >&2
if [[ -n "$task_previous" && -d "$task_previous" ]]; then
    ln -s "$task_previous" /srv/portfolio/current.next
    mv -Tf /srv/portfolio/current.next /srv/portfolio/current
    systemctl restart portfolio.service
    echo 'Previous code restored. Database changes are NOT automatically reversed.' >&2
else
    systemctl stop portfolio.service
fi
exit 1
