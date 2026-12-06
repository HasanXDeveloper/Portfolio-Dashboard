# VPS release operations

The supported production shape is one Node 24 LTS service, one persistent SQLite database and media directory, and Caddy for HTTPS. Docker Compose is an alternative, not an additional replica. Do not run both against one data directory.

## First release

1. Install Node 24 LTS from the official release archive, verifying SHA256. Install Caddy using its [official signed repository](https://caddyserver.com/docs/install#debian-ubuntu-raspbian).
2. Run the repository's checks, tests, production build and isolated database backup/restore test. `next.config` must specify `output: 'standalone'`.
3. Create `/etc/portfolio/environment` as root, mode `600`, using `.env.example` with production values. Set the canonical origin to `https://x0vpn.xyz`, data directory to `/var/lib/portfolio`, and secure cookies. Never put secrets into shell arguments or Git.
4. Bootstrap the owner from the source checkout with `DATA_DIR=/var/lib/portfolio npm run bootstrap -- --username owner`; the CLI prompts for a hidden password. Do this before allowing public access. Do not publish demo data. The owner fills and publishes their real portfolio through `/admin`.
5. Run `sudo bash deploy/install-release.sh`. It copies the tested standalone release outside `/root`, restricts ownership, starts one nonroot service, and verifies `/api/health`. It does not configure DNS or the proxy.
6. Preserve the existing Caddy configuration; add only `deploy/Caddyfile` for `x0vpn.xyz` and `www.x0vpn.xyz`. Validate it with `caddy validate --config /etc/caddy/Caddyfile`, then reload Caddy.
7. With authorization for this zone only, point its apex and www records at this VPS. Keep other records and other domains unchanged. Obtain and verify origin HTTPS before enabling the Cloudflare proxy, then select Full (strict) for this zone. Verify the public URL and `/admin` after DNS propagates.

## Updates and rollback

Build/test first; `deploy/install-release.sh` creates a timestamped immutable release and swaps the `current` symlink. Existing data remains in `/var/lib/portfolio`. A failed health check restores the previous **code** release. Database schema changes must be backward compatible or explicitly planned with a tested backup/restore path. Never automatically downgrade a database schema.

To roll code back, stop the service, repoint `/srv/portfolio/current` to a known prior release, then start and check health. Keep the prior release until the update has passed an owner workflow smoke test. Do not run destructive migrations without explicit authorization.

## Backup and restore

`sudo bash deploy/backup.sh` briefly stops the service, archives the persistent data directory with media, verifies the archive, writes a checksum, and restarts the service even on error. Keep encrypted off-host copies under the owner's control. No external storage is configured automatically.

Run `python3 deploy/test-backup.py` as root to exercise the archive and restore against an isolated temporary database and media fixture. It never uses the production service or data directory.

Restore only into a new isolated directory first. Check the SHA256 sidecar, extract the archive to a mode-700 temporary directory, run `PRAGMA integrity_check` against the extracted database, and verify referenced media. An application JSON export is not a full database backup and contains no sessions or secrets.

After verification and owner authorization for replacing live data: stop the service, preserve the current data directory as another backup, move the restored directory to `/var/lib/portfolio`, set owner/group `portfolio`, mode `750` directories and `600` files, then start the matching code release. Do not restore an archive over a running WAL database. Secrets in `/etc/portfolio/environment` are backed up separately and privately.

## Observability and limits

`systemctl status portfolio` and `journalctl -u portfolio --since '10 minutes ago'` inspect application health. Caddy maintains certificates automatically. Application logs must omit credentials, cookies and private content. Port 3000 listens only on loopback; SQLite opens no network port. No tracking or paid service is required. Automatic deployments and scheduled remote backups are not configured.
