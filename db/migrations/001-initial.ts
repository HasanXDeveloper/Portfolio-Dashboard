/** Immutable migration; increment user_version for future changes. */
export const initialMigration = `
CREATE TABLE IF NOT EXISTS owner (
 id INTEGER PRIMARY KEY CHECK(id=1), username TEXT NOT NULL UNIQUE,
 password_hash TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS session (
 token_hash TEXT PRIMARY KEY, owner_id INTEGER NOT NULL REFERENCES owner(id),
 expires_at INTEGER NOT NULL, created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS session_expiry ON session(expires_at);
CREATE TABLE IF NOT EXISTS draft (
 id INTEGER PRIMARY KEY CHECK(id=1), revision INTEGER NOT NULL,
 content TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS snapshot (
 id TEXT PRIMARY KEY, content TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS publication (
 id INTEGER PRIMARY KEY CHECK(id=1), snapshot_id TEXT NOT NULL REFERENCES snapshot(id)
);
CREATE TABLE IF NOT EXISTS media_asset (
 id TEXT PRIMARY KEY, filename TEXT NOT NULL UNIQUE, alt TEXT NOT NULL,
 width INTEGER NOT NULL, height INTEGER NOT NULL, bytes INTEGER NOT NULL,
 created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS integration_cache (
 key TEXT PRIMARY KEY, data TEXT NOT NULL, etag TEXT,
 updated_at INTEGER NOT NULL, retry_after INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS rate_limit (
 key TEXT PRIMARY KEY, attempts INTEGER NOT NULL, reset_at INTEGER NOT NULL
);
`;
