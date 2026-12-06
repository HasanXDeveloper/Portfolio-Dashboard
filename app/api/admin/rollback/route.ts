import { z } from 'zod';
import { rollbackSnapshot } from '@/lib/server/content';
import { body,json,route } from '@/lib/server/http';
export async function POST(request:Request){return route(request,async()=>{const input=await body(request,z.object({id:z.string().uuid(),revision:z.number().int().positive()}),4096);return json(rollbackSnapshot(input.id,input.revision));});}
