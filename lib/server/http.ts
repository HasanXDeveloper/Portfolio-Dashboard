import { ZodError, type ZodType } from 'zod';
import { HttpError } from './errors';
import { requireOwner } from './auth';

export const PRIVATE_HEADERS = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' };
export function json(data: unknown, status = 200): Response { return Response.json(data, { status, headers: PRIVATE_HEADERS }); }
export function appOrigin(): string {
 const configured = process.env.APP_ORIGIN || (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:3000');
 if (!configured) throw new HttpError(503, 'CONFIGURATION', 'Адрес сайта ещё не настроен.');
 return new URL(configured).origin;
}
export function checkOrigin(request: Request): void {
 if (request.headers.get('origin') !== appOrigin()) throw new HttpError(403, 'ORIGIN', 'Запрос отклонён. Обновите страницу.');
 const fetchSite = request.headers.get('sec-fetch-site');
 if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'none') throw new HttpError(403, 'ORIGIN', 'Запрос отклонён.');
}
export async function boundedBody(request: Request, limit = 2 * 1024 * 1024): Promise<Uint8Array> {
 const declared = request.headers.get('content-length');
 if (declared && Number(declared) > limit) throw new HttpError(413, 'BODY_LIMIT', 'Файл или запрос слишком большой.');
 if (!request.body) return new Uint8Array();
 const reader = request.body.getReader(); const chunks: Uint8Array[] = []; let size = 0;
 try {
  while (true) { const result = await reader.read(); if (result.done) break; size += result.value.byteLength;
   if (size > limit) { await reader.cancel(); throw new HttpError(413, 'BODY_LIMIT', 'Файл или запрос слишком большой.'); } chunks.push(result.value); }
 } finally { reader.releaseLock(); }
 const buffer = new Uint8Array(size); let offset = 0; for (const chunk of chunks) { buffer.set(chunk, offset); offset += chunk.byteLength; } return buffer;
}
export async function body<T>(request: Request, schema: ZodType<T>, limit = 2 * 1024 * 1024): Promise<T> {
 if (!request.headers.get('content-type')?.includes('application/json')) throw new HttpError(415, 'CONTENT_TYPE', 'Ожидается JSON.');
 const bytes = await boundedBody(request, limit);
 let parsed: unknown; try { parsed = JSON.parse(new TextDecoder().decode(bytes)); } catch { throw new HttpError(400, 'INVALID_JSON', 'Некорректный JSON.'); }
 return schema.parse(parsed);
}
export async function route(request: Request, callback: () => Promise<Response> | Response, options: { public?: boolean } = {}): Promise<Response> {
 try {
  if (!options.public) await requireOwner();
  if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method)) checkOrigin(request);
  return await callback();
 } catch (error) {
  if (error instanceof ZodError) return json({ error: { code: 'VALIDATION', message: 'Проверьте заполненные поля.', details: error.issues.map(i => ({ path: i.path.join('.'), message: i.message })) } }, 400);
  if (error instanceof HttpError) return json({ error: { code: error.code, message: error.message, ...(error.details ? { details: error.details } : {}) } }, error.status);
  console.error('Request failed', { route: new URL(request.url).pathname, type: error instanceof Error ? error.name : 'Unknown' });
  return json({ error: { code: 'INTERNAL', message: 'Не удалось выполнить запрос. Попробуйте ещё раз.' } }, 500);
 }
}
