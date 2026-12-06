import { randomUUID } from 'node:crypto';
import { contentSchema, publicProjection, type Content, type Draft, type Snapshot } from '../shared/schema';
import { getDb } from './db';
import { HttpError } from './errors';

interface DraftRow { revision: number; content: string; updated_at: string }
interface SnapshotRow { id: string; content: string; created_at: string }
export function getDraft(): Draft {
 const row = getDb().prepare('SELECT revision,content,updated_at FROM draft WHERE id=1').get() as DraftRow;
 return { revision: row.revision, updatedAt: row.updated_at, content: contentSchema.parse(JSON.parse(row.content)) };
}
function snapshotFrom(row: SnapshotRow): Snapshot { return { id: row.id, createdAt: row.created_at, content: contentSchema.parse(JSON.parse(row.content)) }; }
export function getPublished(): Snapshot | null {
 const row = getDb().prepare('SELECT snapshot.id,content,created_at FROM snapshot JOIN publication ON publication.snapshot_id=snapshot.id WHERE publication.id=1').get() as SnapshotRow | undefined;
 return row ? snapshotFrom(row) : null;
}
export function getSnapshotVersions(): { id: string; createdAt: string }[] {
 return (getDb().prepare('SELECT id,created_at FROM snapshot ORDER BY rowid DESC LIMIT 5').all() as {id:string;created_at:string}[]).map(r=>({id:r.id,createdAt:r.created_at}));
}
export function mediaReferences(content: Content): Set<string> {
 const refs = [content.profile.avatar, ...content.projects.flatMap(p=>[p.cover,...p.gallery.map(g=>g.src)]), ...content.widgets.map(w=>w.image)];
 return new Set(refs.filter(Boolean));
}
export function validateMediaReferences(content: Content): void {
 const query = getDb().prepare('SELECT id FROM media_asset WHERE filename=?');
 const missing = [...mediaReferences(content)].filter(src=>!query.get(src.slice('/media/'.length)));
 if (missing.length) throw new HttpError(400, 'MISSING_MEDIA', 'Некоторые изображения отсутствуют в медиатеке. Сначала восстановите архив медиа или выберите изображения заново.', { count: missing.length });
}
function checkRevision(revision: number): void {
 const row = getDb().prepare('SELECT revision FROM draft WHERE id=1').get() as { revision:number };
 if (row.revision !== revision) throw new HttpError(409, 'REVISION_CONFLICT', 'Черновик изменён в другой вкладке. Сохраните копию изменений и обновите страницу.', { revision: row.revision });
}
export function saveDraft(content: unknown, revision: number): Draft {
 const valid = contentSchema.parse(content); validateMediaReferences(valid);
 return getDb().transaction(()=>{ checkRevision(revision); const now=new Date().toISOString();
  getDb().prepare('UPDATE draft SET content=?,revision=revision+1,updated_at=? WHERE id=1').run(JSON.stringify(valid),now);
  return getDraft();
 })();
}
function writeSnapshot(content: Content): Snapshot {
 const snapshot = { id:randomUUID(), createdAt:new Date().toISOString(), content:publicProjection(content) };
 const db=getDb();
 db.prepare('INSERT INTO snapshot(id,content,created_at) VALUES(?,?,?)').run(snapshot.id,JSON.stringify(snapshot.content),snapshot.createdAt);
 db.prepare('INSERT INTO publication(id,snapshot_id) VALUES(1,?) ON CONFLICT(id) DO UPDATE SET snapshot_id=excluded.snapshot_id').run(snapshot.id);
 db.prepare('DELETE FROM snapshot WHERE id NOT IN (SELECT id FROM snapshot ORDER BY rowid DESC LIMIT 5)').run();
 return snapshot;
}
export function publishDraft(revision: number): Snapshot {
 return getDb().transaction(()=>{ checkRevision(revision); const draft=getDraft(); validateMediaReferences(draft.content);
  if (!draft.content.profile.name.trim()) throw new HttpError(400,'PROFILE_REQUIRED','Перед публикацией укажите имя в профиле.');
  return writeSnapshot(draft.content);
 })();
}
export function rollbackSnapshot(id: string, revision: number): { draft: Draft; snapshot: Snapshot } {
 return getDb().transaction(()=>{ checkRevision(revision);
  const row=getDb().prepare('SELECT id,content,created_at FROM snapshot WHERE id=?').get(id) as SnapshotRow|undefined;
  if(!row)throw new HttpError(404,'SNAPSHOT_NOT_FOUND','Версия уже недоступна.');
  const content=snapshotFrom(row).content; validateMediaReferences(content);
  const snapshot = writeSnapshot(content);
  // Invalidate other tabs' pending publish/rollback actions while retaining private work.
  getDb().prepare('UPDATE draft SET revision=revision+1 WHERE id=1').run();
  return { draft: getDraft(), snapshot };
 })();
}
export function isMediaReferenced(url: string): boolean {
 if(mediaReferences(getDraft().content).has(url))return true;
 const rows=getDb().prepare('SELECT content FROM snapshot').all() as {content:string}[];
 return rows.some(row=>mediaReferences(contentSchema.parse(JSON.parse(row.content))).has(url));
}
export function isMediaPublic(url: string): boolean { const published=getPublished(); return !!published && mediaReferences(published.content).has(url); }
