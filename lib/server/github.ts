import { z } from 'zod';
import { getDb } from './db';
import { HttpError } from './errors';
import { rateLimit } from './auth';
import type { GithubData } from '../shared/github';
export type { GithubData, GithubRepository } from '../shared/github';

const TTL=30*60*1000;
const usernameSchema=z.string().min(1).max(39).regex(/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/);
const remoteUrl=z.string().url().refine(value=>{const url=new URL(value);return url.protocol==='https:'&&url.hostname==='github.com';});
const profileSchema=z.object({public_repos:z.number().int().nonnegative(),followers:z.number().int().nonnegative()});
const repositoriesSchema=z.array(z.object({name:z.string().max(200),description:z.string().nullable(),html_url:remoteUrl,language:z.string().nullable(),stargazers_count:z.number().int().nonnegative(),updated_at:z.string(),private:z.boolean()})).max(100);
interface CacheRow {data:string;etag:string|null;updated_at:number;retry_after:number}
interface CachedPayload {data:GithubData;profile:z.infer<typeof profileSchema>;repos:z.infer<typeof repositoriesSchema>}
const pending=new Map<string,Promise<GithubData>>();
function empty(username:string,status:GithubData['status'],message?:string):GithubData{return {username,repoCount:0,followers:0,stars:0,sampleSize:0,repositories:[],updatedAt:null,status,...(message?{message}:{})};}
function fromCache(row:CacheRow):CachedPayload|null{try{return JSON.parse(row.data) as CachedPayload;}catch{return null;}}
async function requestGitHub(url:string,etag?:string):Promise<{response:Response;json:unknown}> {
 const headers:Record<string,string>={Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'Portfolio-Dashboard'};
 if(process.env.GITHUB_TOKEN)headers.Authorization=`Bearer ${process.env.GITHUB_TOKEN}`;
 if(etag)headers['If-None-Match']=etag;
 const response=await fetch(url,{headers,signal:AbortSignal.timeout(7000),redirect:'error',cache:'no-store'});
 if(response.status===304)return {response,json:null};
 if(!response.ok)throw new HttpError(response.status===403||response.status===429?429:502,'GITHUB_UNAVAILABLE','GitHub временно недоступен.');
 const size=response.headers.get('content-length');if(size&&Number(size)>2*1024*1024)throw new Error('GitHub response too large');
 const reader=response.body?.getReader();if(!reader)throw new Error('Empty GitHub response');
 const chunks:Uint8Array[]=[];let bytes=0;
 try{while(true){const next=await reader.read();if(next.done)break;bytes+=next.value.byteLength;if(bytes>2*1024*1024){await reader.cancel();throw new Error('GitHub response too large');}chunks.push(next.value);}}finally{reader.releaseLock();}
 return {response,json:JSON.parse(Buffer.concat(chunks).toString('utf8'))};
}
async function refresh(username:string,row:CacheRow|undefined):Promise<GithubData>{
 const cached=row?fromCache(row):null;let etags:{profile?:string;repos?:string}={};try{etags=JSON.parse(row?.etag||'{}');}catch{}
 const key=`github:${username}`;const now=Date.now();
 try{
  const [profileReply,reposReply]=await Promise.all([
   requestGitHub(`https://api.github.com/users/${encodeURIComponent(username)}`,etags.profile),
   requestGitHub(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=100&type=owner`,etags.repos),
  ]);
  const profile=profileSchema.parse(profileReply.response.status===304?cached?.profile:profileReply.json);
  const repos=repositoriesSchema.parse(reposReply.response.status===304?cached?.repos:reposReply.json).filter(repo=>!repo.private);
  const data:GithubData={username,repoCount:profile.public_repos,followers:profile.followers,stars:repos.reduce((sum,r)=>sum+r.stargazers_count,0),sampleSize:repos.length,repositories:repos.slice(0,6).map(repo=>({name:repo.name,description:repo.description||'',url:repo.html_url,language:repo.language||'',stars:repo.stargazers_count,updatedAt:repo.updated_at})),updatedAt:new Date(now).toISOString(),status:'ok'};
  const nextEtags={profile:profileReply.response.headers.get('etag')||etags.profile,repos:reposReply.response.headers.get('etag')||etags.repos};
  getDb().prepare('INSERT INTO integration_cache(key,data,etag,updated_at,retry_after) VALUES(?,?,?,?,0) ON CONFLICT(key) DO UPDATE SET data=excluded.data,etag=excluded.etag,updated_at=excluded.updated_at,retry_after=0').run(key,JSON.stringify({data,profile,repos}),JSON.stringify(nextEtags),now);
  return data;
 }catch{
  const data=cached?.data?.updatedAt?{...cached.data,status:'stale' as const,message:'Не удалось обновить GitHub. Показаны сохранённые публичные данные.'}:empty(username,'error','GitHub временно недоступен. Попробуйте позже.');
  getDb().prepare('INSERT INTO integration_cache(key,data,etag,updated_at,retry_after) VALUES(?,?,?,?,?) ON CONFLICT(key) DO UPDATE SET retry_after=excluded.retry_after').run(key,JSON.stringify({data,profile:null,repos:[]}),null,0,now+15*60*1000);
  return data;
 }
}
export async function getGithubData(input:string,force=false):Promise<GithubData>{
 if(!input)return empty('','disabled');const username=usernameSchema.parse(input).toLowerCase();
 const row=getDb().prepare('SELECT data,etag,updated_at,retry_after FROM integration_cache WHERE key=?').get(`github:${username}`) as CacheRow|undefined;
 const cached=row?fromCache(row):null;const now=Date.now();
 if(!force&&row&&cached){
  if(row.retry_after>now)return cached.data.updatedAt?{...cached.data,status:'stale',message:'GitHub временно недоступен. Показаны сохранённые публичные данные.'}:{...cached.data,status:'error'};
  if(row.updated_at+TTL>now)return {...cached.data,status:'ok'};
 }
 const inFlight=pending.get(username);if(inFlight)return inFlight;
 if(force)rateLimit(`github-refresh:${username}`,2,60);
 const promise=refresh(username,row).finally(()=>pending.delete(username));pending.set(username,promise);return promise;
}
export function clearGithubCache(username:string):void {if(username)getDb().prepare('DELETE FROM integration_cache WHERE key=?').run(`github:${username.toLowerCase()}`);}

/** SSR never waits for a remote provider; this service runs in one persistent Node process. */
export function getPublicGithubData(input:string):GithubData{
 if(!input)return empty('','disabled');const username=usernameSchema.parse(input).toLowerCase();
 const row=getDb().prepare('SELECT data,etag,updated_at,retry_after FROM integration_cache WHERE key=?').get(`github:${username}`) as CacheRow|undefined;
 const cached=row?fromCache(row):null;const now=Date.now();
 if(row&&cached){
  if(row.retry_after>now)return cached.data.updatedAt?{...cached.data,status:'stale',message:'GitHub временно недоступен. Показаны сохранённые публичные данные.'}:{...cached.data,status:'error'};
  if(row.updated_at+TTL>now)return {...cached.data,status:'ok'};
 }
 void getGithubData(username).catch(()=>undefined);
 return cached?.data?.updatedAt?{...cached.data,status:'stale',message:'Показаны сохранённые данные. Обновление выполняется.'}:empty(username,'loading','Данные GitHub обновляются.');
}
