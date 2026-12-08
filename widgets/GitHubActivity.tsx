'use client';
import {useState} from 'react';
import {Github,ArrowUpRight} from 'lucide-react';
import {CardEmpty} from '@/components/dashboard/CardEmpty';
import type {GithubData} from '@/lib/shared/github';
import type {Locale,Widget} from '@/lib/shared/schema';
export function GitHubActivity({data,locale,size}:{data?:GithubData|null;locale:Locale;size:Widget['size']}){
 const [selected,setSelected]=useState<number|null>(null);const ru=locale==='ru';
 if(!data||!['ok','stale'].includes(data.status))return <CardEmpty icon={Github}>{data?.status==='error'?(ru?'Временно недоступен':'Temporarily unavailable'):(ru?'GitHub пока не подключён':'GitHub is not connected')}</CardEmpty>;
 const source=ru?`Звёзды по выборке: ${data.sampleSize} публичных репозиториев, максимум 100`:`Stars from ${data.sampleSize} sampled public repositories, max 100`;
 const months=Array.from({length:data.updatedAt?6:0},(_,index)=>{const date=new Date(data.updatedAt!);date.setUTCMonth(date.getUTCMonth()-5+index,1);return{date,count:data.repositories.filter(repo=>repo.updatedAt.slice(0,7)===date.toISOString().slice(0,7)).length};});
 const max=Math.max(1,...months.map(month=>month.count));
 return <div className="github-content">
  {size!=='S'&&<div className="github-heading"><a href={`https://github.com/${data.username}`} target="_blank" rel="noopener noreferrer">@{data.username}<ArrowUpRight size={12}/></a>{data.status==='stale'&&<span>{ru?'Кеш':'Cached'}</span>}</div>}
  {size==='S'?<div className="github-compact"><strong>{data.repoCount}</strong><span>{ru?'репозитории':'repositories'}</span><small title={source}>{data.stars} {ru?'звёзд':'stars'} · {data.followers} {ru?'подписчиков':'followers'}</small></div>:<div className="github-stats">{[{value:data.repoCount,label:ru?'Репозитории':'Repositories'},{value:data.stars,label:ru?'Звёзды*':'Stars*'},{value:data.followers,label:ru?'Подписчики':'Followers'}].map(({value,label})=><div key={label}><strong>{value}</strong><span>{label}</span></div>)}</div>}
  {size==='L'&&<><div className="repo-activity"><div className="repo-bars" role="group" aria-label={ru?'Месяцы обновления репозиториев из выборки':'Sampled repository update months'}>{months.map(({date,count},index)=><button key={date.toISOString()} aria-pressed={selected===index} aria-label={`${date.toLocaleDateString(locale,{month:'long',timeZone:'UTC'})}: ${count}`} onClick={()=>setSelected(index)}><span className="repo-bar" style={{height:Math.max(3,52*count/max)}}/><small>{date.toLocaleDateString(locale,{month:'short',timeZone:'UTC'})}</small></button>)}</div><p>{selected===null?(ru?'Обновления репозиториев из выборки':'Sampled repository updates'):`${months[selected].date.toLocaleDateString(locale,{month:'long',timeZone:'UTC'})}: ${months[selected].count}`}</p></div><div className="repo-list">{data.repositories.slice(0,2).map(repo=><a href={repo.url} target="_blank" rel="noopener noreferrer" key={repo.name}><span>{repo.name}</span><span>{repo.stars} ★</span></a>)}</div></>}
  {size!=='S'&&<p className="github-source" title={source}>{data.updatedAt?new Date(data.updatedAt).toLocaleDateString(locale,{timeZone:'UTC'}):'—'} · GitHub API{size==='L'&&<><br/>{source}</>}</p>}
 </div>;
}
