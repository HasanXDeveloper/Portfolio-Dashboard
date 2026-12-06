#!/usr/bin/env python3
"""Exercise the full filesystem backup/restore without touching live data."""

import hashlib
import os
from pathlib import Path
import sqlite3
import subprocess
import tarfile
import tempfile


with tempfile.TemporaryDirectory(prefix="portfolio-backup-test-") as temporary:
    root = Path(temporary)
    data = root / "data"
    media = data / "media"
    media.mkdir(parents=True)
    fixture = b"A byte-for-byte media backup fixture, not a public upload."
    (media / "fixture").write_bytes(fixture)
    with sqlite3.connect(data / "portfolio.sqlite") as connection:
        connection.execute("PRAGMA journal_mode=WAL")
        connection.execute("CREATE TABLE fixture (id INTEGER PRIMARY KEY, title TEXT NOT NULL)")
        connection.execute("INSERT INTO fixture (title) VALUES (?)", ("Restore test",))
    connection.close()
    env = {
        **os.environ,
        "PORTFOLIO_BACKUP_DATA_DIR": str(data),
        "PORTFOLIO_BACKUP_DIR": str(root / "backups"),
        "PORTFOLIO_BACKUP_SERVICE": "portfolio-backup-isolated-test.service",
    }
    subprocess.run(["bash", str(Path(__file__).with_name("backup.sh"))], env=env, check=True)
    archive = next((root / "backups").glob("*.tar.gz"))
    expected_hash = Path(str(archive) + ".sha256").read_text().split()[0]
    assert hashlib.sha256(archive.read_bytes()).hexdigest() == expected_hash
    restored = root / "restored"
    restored.mkdir()
    with tarfile.open(archive, "r:gz") as contents:
        # This archive is generated locally by this test, never a user upload.
        for member in contents.getmembers():
            target = (restored / member.name).resolve()
            assert target == restored or restored in target.parents
            assert not member.issym() and not member.islnk()
        contents.extractall(restored)
    with sqlite3.connect(restored / "portfolio.sqlite") as connection:
        assert connection.execute("PRAGMA integrity_check").fetchone()[0] == "ok"
        assert connection.execute("SELECT title FROM fixture").fetchone()[0] == "Restore test"
    assert (restored / "media" / "fixture").read_bytes() == fixture
    assert archive.stat().st_mode & 0o077 == 0
    print("PASS: isolated archive, checksum, SQLite restore/integrity, media and private permissions")
