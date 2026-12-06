import { randomBytes, createHash } from 'node:crypto';
import { cookies } from 'next/headers';
import argon2 from 'argon2';
import { getDb } from './db';
import { HttpError } from './errors';

export const SESSION_COOKIE = 'portfolio_session';
export const SESSION_TTL_SECONDS = 12 * 60 * 60;
const ARGON_OPTIONS = { type: argon2.argon2id, memoryCost: 65536, timeCost: 3, parallelism: 1 };
export interface Owner { id: 1; username: string }
interface OwnerRow extends Owner { password_hash: string }
function tokenHash(token: string): string { return createHash('sha256').update(token).digest('hex'); }
export function rateLimit(key: string, max: number, windowSeconds: number): void {
 const db = getDb(); const now = Date.now();
 db.transaction(() => {
  db.prepare('DELETE FROM rate_limit WHERE reset_at < ?').run(now);
  const row = db.prepare('SELECT attempts,reset_at FROM rate_limit WHERE key=?').get(key) as { attempts:number; reset_at:number } | undefined;
  if (row && row.attempts >= max) throw new HttpError(429, 'RATE_LIMIT', 'Слишком много попыток. Попробуйте позже.');
  db.prepare('INSERT INTO rate_limit(key,attempts,reset_at) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET attempts=attempts+1').run(key, now + windowSeconds * 1000);
 })();
}
export async function hashPassword(password: string): Promise<string> {
 if (password.length < 14 || password.length > 256) throw new Error('Password must contain 14–256 characters');
 return argon2.hash(password, ARGON_OPTIONS);
}
export async function bootstrapOwner(username: string, password: string, reset = false): Promise<void> {
 if (!/^[a-zA-Z0-9_.-]{3,64}$/.test(username)) throw new Error('Username must contain 3–64 letters, digits, dot, underscore or hyphen');
 const db = getDb(); const existing = db.prepare('SELECT id FROM owner WHERE id=1').get();
 if (existing && !reset) throw new Error('Owner already exists. Use --reset to replace credentials and revoke all sessions.');
 const hash = await hashPassword(password); const now = new Date().toISOString();
 db.transaction(() => {
  db.prepare('INSERT INTO owner(id,username,password_hash,created_at,updated_at) VALUES(1,?,?,?,?) ON CONFLICT(id) DO UPDATE SET username=excluded.username,password_hash=excluded.password_hash,updated_at=excluded.updated_at').run(username.toLowerCase(), hash, now, now);
  db.prepare('DELETE FROM session').run();
 })();
}
let dummyHash: Promise<string> | undefined;
let activeAuthentications = 0;
export async function authenticate(username: string, password: string): Promise<string> {
 rateLimit('login:global', 40, 15 * 60);
 const normalized = username.toLowerCase(); rateLimit(`login:${normalized}`, 8, 15 * 60);
 // Argon2 deliberately consumes memory; cap simultaneous work on the single 768 MiB service.
 if(activeAuthentications >= 2) throw new HttpError(429,'LOGIN_BUSY','Вход уже обрабатывается. Попробуйте через несколько секунд.');
 activeAuthentications++;
 try {
 const db = getDb(); const owner = db.prepare('SELECT id,username,password_hash FROM owner WHERE username=?').get(normalized) as OwnerRow | undefined;
 if (!dummyHash) dummyHash = argon2.hash(randomBytes(32).toString('hex'), ARGON_OPTIONS);
 const valid = await argon2.verify(owner?.password_hash || await dummyHash, password);
 if (!valid || !owner) throw new HttpError(401, 'INVALID_CREDENTIALS', 'Неверный логин или пароль.');
 const token = randomBytes(32).toString('base64url'); const now = Date.now();
 db.transaction(() => {
  db.prepare('DELETE FROM session WHERE expires_at < ?').run(now);
  db.prepare('INSERT INTO session(token_hash,owner_id,expires_at,created_at) VALUES(?,1,?,?)').run(tokenHash(token), now + SESSION_TTL_SECONDS * 1000, now);
  db.prepare('DELETE FROM rate_limit WHERE key=?').run(`login:${normalized}`);
 })();
 return token;
 } finally { activeAuthentications--; }
}
export function ownerForToken(token: string | undefined): Owner | null {
 if (!token || !/^[a-zA-Z0-9_-]{43}$/.test(token)) return null;
 const row = getDb().prepare('SELECT owner.id,owner.username FROM session JOIN owner ON owner.id=session.owner_id WHERE token_hash=? AND expires_at>?').get(tokenHash(token), Date.now()) as Owner | undefined;
 return row || null;
}
export async function getOwner(): Promise<Owner | null> { return ownerForToken((await cookies()).get(SESSION_COOKIE)?.value); }
export async function requireOwner(): Promise<Owner> {
 const owner = await getOwner(); if (!owner) throw new HttpError(401, 'UNAUTHORIZED', 'Войдите в панель управления.'); return owner;
}
export async function setSessionCookie(token: string): Promise<void> {
 const secure = process.env.APP_ORIGIN?.startsWith('https://') || false;
 (await cookies()).set(SESSION_COOKIE, token, { httpOnly: true, secure, sameSite: 'strict', path: '/', maxAge: SESSION_TTL_SECONDS });
}
export function revokeToken(token: string | undefined): void { if (token) getDb().prepare('DELETE FROM session WHERE token_hash=?').run(tokenHash(token)); }
export async function logout(): Promise<void> { const jar = await cookies(); revokeToken(jar.get(SESSION_COOKIE)?.value); jar.delete(SESSION_COOKIE); }
