# Status
Verified the owner data layer on 2026-12-06. All 28 schema, database, authentication, upload, publish/rollback and integration tests passed against temporary databases. CLI backup/restore passed SQLite integrity checks. Rollback preserves the private working draft and invalidates stale revisions. Original SPEC.md is on GitHub (da6ac89).

In progress: production build and browser tests of the owner workflow and responsive grid. No production service or owner is configured. Next: verify conflict handling and publish/rollback from the browser, record screenshots and the tested revision, then complete release verification. See ROADMAP.md for remaining stages.
