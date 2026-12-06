import { z } from 'zod';
import { publishDraft } from '@/lib/server/content';
import { body,json,route } from '@/lib/server/http';
export async function POST(request:Request){return route(request,async()=>{const input=await body(request,z.object({revision:z.number().int().positive()}),4096);return json({snapshot:publishDraft(input.revision)});});}
