import { z } from 'zod';
import { boundedBody,json,route } from '@/lib/server/http';
import { HttpError } from '@/lib/server/errors';
import { listMedia,MAX_IMAGE_BYTES,uploadMedia } from '@/lib/server/media';
export async function GET(request:Request){return route(request,()=>json({media:listMedia()}));}
export async function POST(request:Request){return route(request,async()=>{
 const contentType=request.headers.get('content-type')||'';
 if(!contentType.startsWith('multipart/form-data;'))throw new HttpError(415,'CONTENT_TYPE','Ожидается загрузка файла.');
 const bytes=await boundedBody(request,MAX_IMAGE_BYTES+65536);
 let form:FormData;try{form=await new Request(request.url,{method:'POST',headers:{'content-type':contentType},body:bytes as BodyInit}).formData();}catch{throw new HttpError(400,'INVALID_MULTIPART','Не удалось прочитать файл.');}
 const file=form.get('file');if(!(file instanceof File))throw new HttpError(400,'FILE_REQUIRED','Выберите файл.');
 const alt=z.string().max(200).parse(form.get('alt')||'');
 const rawCrop=form.get('crop');let crop: {left:number;top:number;width:number;height:number}|undefined;
 if(rawCrop){let value:unknown;try{value=JSON.parse(String(rawCrop));}catch{throw new HttpError(400,'CROP','Некорректная область обрезки.');}crop=z.object({left:z.number().int().nonnegative(),top:z.number().int().nonnegative(),width:z.number().int().positive(),height:z.number().int().positive()}).parse(value);}
 return json({asset:await uploadMedia(Buffer.from(await file.arrayBuffer()),file.type,alt,crop)},201);
});}
