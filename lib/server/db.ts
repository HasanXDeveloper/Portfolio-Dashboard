import Database from 'better-sqlite3';
import { mkdirSync, chmodSync } from 'node:fs';
import path from 'node:path';
import { initialMigration } from '../../db/migrations/001-initial';
import { emptyContent } from '../shared/registry';

let instance: Database.Database | undefined;
let instancePath: string | undefined;
export function dataDir(): string { return path.resolve(process.env.DATA_DIR || 'data'); }
export function getDb(): Database.Database {
 const filename = path.join(dataDir(), 'portfolio.sqlite');
 if (instance && filename === instancePath) return instance;
 if (instance) instance.close();
 mkdirSync(dataDir(), { recursive: true, mode: 0o700 });
 mkdirSync(path.join(dataDir(), 'media'), { recursive: true, mode: 0o700 });
 const db = new Database(filename);
 // SQLite sidecars inherit the database permissions when WAL is first enabled.
 chmodSync(filename, 0o600);
 db.pragma('journal_mode = WAL'); db.pragma('foreign_keys = ON'); db.pragma('busy_timeout = 5000');
 const version = db.pragma('user_version', { simple: true }) as number;
 if (version > 1) { db.close(); throw new Error('Unsupported database schema version'); }
 if (version === 0) db.transaction(() => { db.exec(initialMigration); db.pragma('user_version = 1'); })();
 db.prepare('INSERT OR IGNORE INTO draft(id,revision,content,updated_at) VALUES(1,1,?,?)').run(JSON.stringify(emptyContent()), new Date().toISOString());
 chmodSync(filename, 0o600);
 instance = db; instancePath = filename;
 return db;
}
export function closeDb(): void { instance?.close(); instance = undefined; instancePath = undefined; }
