import { z } from 'zod';
import { body,json,route } from '@/lib/server/http';
import { deleteMedia,updateMedia } from '@/lib/server/media';
type Context={params:Promise<{id:string}>};
export async function PATCH(request:Request,context:Context){return route(request,async()=>{const {id}=await context.params;z.string().uuid().parse(id);const input=await body(request,z.object({alt:z.string().max(200)}),4096);return json({asset:updateMedia(id,input.alt)});});}
export async function DELETE(request:Request,context:Context){return route(request,async()=>{const {id}=await context.params;z.string().uuid().parse(id);await deleteMedia(id);return json({ok:true});});}
