import { z } from 'zod';
import { contentSchema } from '@/lib/shared/schema';
import { saveDraft,validateMediaReferences } from '@/lib/server/content';
import { body,json,route } from '@/lib/server/http';
export async function POST(request:Request){return route(request,async()=>{const input=await body(request,z.object({content:contentSchema,revision:z.number().int().positive(),preview:z.boolean()}));validateMediaReferences(input.content);
 if(input.preview)return json({preview:{name:input.content.profile.name,projects:input.content.projects.length,widgets:input.content.widgets.length,schemaVersion:input.content.schemaVersion},content:input.content});
 return json({draft:saveDraft(input.content,input.revision)});
});}
