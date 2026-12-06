import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { dataDir, getDb } from './db';
import { HttpError } from './errors';
import { isMediaReferenced } from './content';

export const MAX_IMAGE_BYTES=8*1024*1024;
export interface MediaAsset { id:string; url:string; alt:string; width:number; height:number; bytes:number; createdAt:string }
interface MediaRow { id:string; filename:string; alt:string; width:number; height:number; bytes:number; created_at:string }
export interface Crop { left:number; top:number; width:number; height:number }
function dto(row:MediaRow):MediaAsset{return {id:row.id,url:`/media/${row.filename}`,alt:row.alt,width:row.width,height:row.height,bytes:row.bytes,createdAt:row.created_at};}
export function listMedia():MediaAsset[]{return (getDb().prepare('SELECT * FROM media_asset ORDER BY created_at DESC').all() as MediaRow[]).map(dto);}
export function getMedia(id:string):MediaAsset|null{const row=getDb().prepare('SELECT * FROM media_asset WHERE id=?').get(id) as MediaRow|undefined;return row?dto(row):null;}
export async function uploadMedia(buffer:Buffer,mime:string,alt:string,crop?:Crop):Promise<MediaAsset>{
 if(!['image/jpeg','image/png','image/webp'].includes(mime))throw new HttpError(415,'IMAGE_TYPE','Разрешены только JPEG, PNG и WebP.');
 if(buffer.length>MAX_IMAGE_BYTES)throw new HttpError(413,'IMAGE_SIZE','Изображение должно быть не больше 8 МБ.');
 let result:Buffer;
 let dimensions:{width:number;height:number};
 try{
  const input=sharp(buffer,{limitInputPixels:24_000_000,failOn:'warning',animated:false}); const info=await input.metadata();
  if(!info.width||!info.height||!['jpeg','png','webp'].includes(info.format||'')||(info.pages||1)>1)throw new Error('Unsupported image');
  if(mime!==`image/${info.format==='jpeg'?'jpeg':info.format}`)throw new Error('MIME mismatch');
  const rotated=(info.orientation||0)>=5; const width=rotated?info.height:info.width; const height=rotated?info.width:info.height;
  let pipeline=input.rotate();
  if(crop){if(crop.left<0||crop.top<0||crop.width<1||crop.height<1||crop.left+crop.width>width||crop.top+crop.height>height)throw new Error('Invalid crop');pipeline=pipeline.extract(crop);}
  result=await pipeline.resize({width:1920,height:1920,fit:'inside',withoutEnlargement:true}).webp({quality:85,effort:4}).toBuffer();
  const outputInfo=await sharp(result).metadata();dimensions={width:outputInfo.width!,height:outputInfo.height!};
 }catch{throw new HttpError(400,'INVALID_IMAGE','Файл не является поддерживаемым изображением или область обрезки некорректна.');}
 const id=randomUUID();const filename=`${id}.webp`;const createdAt=new Date().toISOString();
 await mkdir(path.join(dataDir(),'media'),{recursive:true,mode:0o700});
 const dest=path.join(dataDir(),'media',filename);await writeFile(dest,result,{flag:'wx',mode:0o600});
 try{getDb().prepare('INSERT INTO media_asset(id,filename,alt,width,height,bytes,created_at) VALUES(?,?,?,?,?,?,?)').run(id,filename,alt,dimensions.width,dimensions.height,result.length,createdAt);}catch(error){await unlink(dest);throw error;}
 return {id,url:`/media/${filename}`,alt,...dimensions,bytes:result.length,createdAt};
}
export function updateMedia(id:string,alt:string):MediaAsset{
 const result=getDb().prepare('UPDATE media_asset SET alt=? WHERE id=?').run(alt,id);
 if(!result.changes)throw new HttpError(404,'MEDIA_NOT_FOUND','Изображение не найдено.');return getMedia(id)!;
}
export async function deleteMedia(id:string):Promise<void>{
 const asset=getMedia(id);if(!asset)throw new HttpError(404,'MEDIA_NOT_FOUND','Изображение не найдено.');
 if(isMediaReferenced(asset.url))throw new HttpError(409,'MEDIA_IN_USE','Изображение используется в черновике или сохранённой публикации. Сначала удалите ссылки на него.');
 // The single Node process cannot interleave another synchronous database write between the check and deletion.
 getDb().prepare('DELETE FROM media_asset WHERE id=?').run(id);
 try{await unlink(path.join(dataDir(),'media',`${id}.webp`));}catch(error){if((error as NodeJS.ErrnoException).code!=='ENOENT')throw error;}
}
