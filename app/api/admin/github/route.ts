import { z } from 'zod';
import { body,json,route } from '@/lib/server/http';
import { getDraft,saveDraft } from '@/lib/server/content';
import { clearGithubCache,getGithubData } from '@/lib/server/github';
export async function GET(request:Request){return route(request,async()=>json({github:await getGithubData(getDraft().content.settings.githubUsername)}));}
export async function POST(request:Request){return route(request,async()=>{const input=await body(request,z.object({action:z.enum(['test','refresh','disconnect']),username:z.string().max(39).optional(),revision:z.number().int().positive().optional()}),4096);const draft=getDraft();const username=input.username??draft.content.settings.githubUsername;
 if(input.action==='disconnect'){const previousUsername=draft.content.settings.githubUsername;draft.content.settings.githubUsername='';const saved=saveDraft(draft.content,input.revision??draft.revision);clearGithubCache(previousUsername);return json({draft:saved,github:await getGithubData('')});}
 return json({github:await getGithubData(username,true)});
});}
