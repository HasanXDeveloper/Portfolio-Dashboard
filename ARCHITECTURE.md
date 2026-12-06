# Architecture
One persistent Next.js Node service on the owner's VPS. SQLite WAL and optimized local media share a persistent data directory; no serverless runtime and no replicas. The reverse proxy terminates HTTPS.

## Boundaries
- `lib/shared/schema.ts`: versioned content validation, safe URLs, public DTO; registry metadata and defaults.
- `lib/shared/layout.ts`: responsive layouts, bounds, local serialization/migration.
- `lib/server`: prepared SQLite statements, owner/session auth, content transactions, media and cached integrations.
- `app/(public)`, `app/projects`: SSR public snapshot and indexable details. Interactive controls are client islands.
- `components/dashboard`, `widgets`: shared shell and registry renderers. Grid editor loaded on demand.
- `app/admin`, `components/admin`: protected owner editor; structured fields, never raw JSON editing.
- `app/api`: validated handlers, uniform errors, private no-store, same-origin mutation checks.
- `db/migrations`, `scripts`: schema/bootstrap, backup/restore and deployment.

## Decisions
Content is versioned JSON validated by Zod, alongside normalized security/media/cache records. A draft revision provides optimistic concurrency. Publish strips unpublished projects and hidden widgets and writes a validated immutable snapshot in a transaction. Visitors never read the draft; preview requires authentication. The last five snapshots support rollback.

Sessions use cryptographically random opaque tokens with hashed storage, expiry/revocation, secure HttpOnly SameSite cookies. Passwords use a supported memory-hard hash. Public registration is absent. Environment and private file permissions protect secrets.

Author breakpoint layouts are independent of visitor local layouts. Local data is versioned by published snapshot ID; no visitor write reaches the database. Mobile/keyboard use reorder and size controls. CSS container queries vary card content.

CSS backdrop blur + translucent borders is the baseline glass implementation. Heavy SVG displacement is omitted unless measured evidence supports it. A single CSS token source and Motion presets avoid duplicated systems. System fonts avoid external requests.

A blank owner draft contains no invented identity or claims. Design-only fixtures are explicitly labeled and excluded from production publication.
