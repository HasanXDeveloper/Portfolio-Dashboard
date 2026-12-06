import { randomUUID } from 'node:crypto';
import { mkdir, writeFile, rm, stat } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { Readable } from 'node:stream';
import { getDraft,mediaReferences } from './content';
import { dataDir } from './db';
import { listMedia } from './media';
import { PRIVATE_HEADERS } from './http';
import { HttpError } from './errors';

export function exportContent(){const draft=getDraft();const refs=mediaReferences(draft.content);return {schemaVersion:1,exportedAt:new Date().toISOString(),content:draft.content,media:listMedia().filter(asset=>refs.has(asset.url))};}
export async function exportArchive(request:Request):Promise<Response>{
 const exported=exportContent();
 const temporary=path.join(dataDir(),'tmp',randomUUID());await mkdir(temporary,{recursive:true,mode:0o700});
 const archive=path.join(temporary,'portfolio-content.tar.gz');
 const cleanup=()=>rm(temporary,{recursive:true,force:true});
 try{
  await writeFile(path.join(temporary,'content.json'),JSON.stringify(exported,null,2),{mode:0o600});
  const entries=exported.media.map(asset=>`media/${asset.id}.webp`);
  // No shell; filenames are application-generated UUIDs. Finish before sending success headers.
  await new Promise<void>((resolve,reject)=>{
   const child=spawn('tar',['-czf',archive,'-C',temporary,'content.json','-C',dataDir(),...entries],{stdio:['ignore','ignore','pipe'],timeout:60000});
   child.stderr.resume();
   const abort=()=>child.kill('SIGTERM');request.signal.addEventListener('abort',abort,{once:true});
   child.on('error',()=>{request.signal.removeEventListener('abort',abort);reject(new HttpError(503,'EXPORT_FAILED','Не удалось создать архив.'));});
   child.on('close',(code)=>{request.signal.removeEventListener('abort',abort);if(code===0&&!request.signal.aborted)resolve();else reject(new HttpError(503,'EXPORT_FAILED','Не удалось создать полный архив. Попробуйте ещё раз.'));});
   if(request.signal.aborted)abort();
  });
  const info=await stat(archive);const stream=createReadStream(archive);
  stream.on('close',()=>{void cleanup();});
  return new Response(Readable.toWeb(stream) as ReadableStream,{headers:{...PRIVATE_HEADERS,'Content-Type':'application/gzip','Content-Length':String(info.size),'Content-Disposition':'attachment; filename="portfolio-content.tar.gz"'}});
 }catch(error){await cleanup();throw error;}
}
