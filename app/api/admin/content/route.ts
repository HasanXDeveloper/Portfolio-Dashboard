import { z } from 'zod';
import { contentSchema } from '@/lib/shared/schema';
import { getDraft,getSnapshotVersions,saveDraft } from '@/lib/server/content';
import { listMedia } from '@/lib/server/media';
import { body,json,route } from '@/lib/server/http';
export async function GET(request:Request){return route(request,()=>json({draft:getDraft(),snapshots:getSnapshotVersions(),media:listMedia()}));}
export async function PUT(request:Request){return route(request,async()=>{const input=await body(request,z.object({revision:z.number().int().positive(),content:contentSchema}));return json({draft:saveDraft(input.content,input.revision)});});}
