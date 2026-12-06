import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { getOwner } from '@/lib/server/auth';
import { isMediaPublic } from '@/lib/server/content';
import { dataDir } from '@/lib/server/db';
export const dynamic='force-dynamic';
export async function GET(_request:Request,{params}:{params:Promise<{filename:string}>}){
 const {filename}=await params;
 if(!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\.webp$/.test(filename))return new Response(null,{status:404});
 const isPublic=isMediaPublic(`/media/${filename}`);
 if(!isPublic&&!await getOwner())return new Response(null,{status:404,headers:{'Cache-Control':'private, no-store'}});
 try{const buffer=await readFile(path.join(dataDir(),'media',filename));return new Response(buffer,{headers:{'Content-Type':'image/webp','Content-Length':String(buffer.length),'X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox",'Cache-Control':isPublic?'public, max-age=300':'private, no-store'}});}catch{return new Response(null,{status:404});}
}
