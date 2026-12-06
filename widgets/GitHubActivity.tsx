'use client';
import {useState} from 'react';
import {m,AnimatePresence} from 'motion/react';
import {Github,ArrowUpRight,Star,GitBranch,Users} from 'lucide-react';
import type {GithubData} from '@/lib/shared/github';
import type {Locale,Widget} from '@/lib/shared/schema';
import {AnimatedNumber} from './AnimatedNumber';

export function GitHubActivity({data,locale,size}:{data?:GithubData|null;locale:Locale;size:Widget['size']}){
 const [selected,setSelected]=useState<number|null>(null);
 const ru=locale==='ru';
 if(!data||!['ok','stale'].includes(data.status))return <div className="github-empty"><div className="github-orbit" aria-hidden="true"><Github size={27} strokeWidth={1.2}/><span/><i/></div><p>{data?.status==='error'?(ru?'Временно недоступен':'Temporarily unavailable'):data?.status==='loading'?(ru?'Обновляется…':'Updating…'):(ru?'GitHub пока не подключён':'GitHub is not connected')}</p></div>;
 const months=Array.from({length:6},(_,index)=>{const date=new Date();date.setUTCMonth(date.getUTCMonth()-5+index,1);return {date,count:data.repositories.filter(repo=>repo.updatedAt.slice(0,7)===date.toISOString().slice(0,7)).length};});
 const max=Math.max(1,...months.map(month=>month.count));
 return <div className="github-content"><div className="github-heading"><a href={`https://github.com/${data.username}`} target="_blank" rel="noopener noreferrer">@{data.username}<ArrowUpRight size={13}/></a>{data.status==='stale'&&<small className="stale">{ru?'Кеш':'Cached'}</small>}</div><div className="github-stats">{[{value:data.repoCount,label:ru?'Репозитории':'Repositories',Icon:GitBranch},{value:data.stars,label:ru?'Звёзды*':'Stars*',Icon:Star},{value:data.followers,label:ru?'Подписчики':'Followers',Icon:Users}].map(({value,label,Icon})=><div key={label}><Icon size={12}/><strong><AnimatedNumber value={value}/></strong><span>{label}</span></div>)}</div>
  {size!=='S'&&<div className="repo-activity"><div className="repo-bars" role="group" aria-label={ru?'Месяцы обновления репозиториев из выборки':'Update months of sampled repositories'}>{months.map(({date,count},index)=><button key={date.toISOString()} className={selected===index?'selected':''} aria-pressed={selected===index} aria-label={`${date.toLocaleDateString(locale,{month:'long'})}: ${count}`} onPointerEnter={()=>setSelected(index)} onFocus={()=>setSelected(index)} onClick={()=>setSelected(index)}><m.span className="repo-bar" initial={false} animate={{height:Math.max(3,52*count/max)}} transition={{type:'spring',stiffness:300,damping:26}} data-active={count>0}/><small>{date.toLocaleDateString(locale,{month:'short'})}</small></button>)}</div><div className="chart-caption"><AnimatePresence mode="wait" initial={false}><m.p key={selected??'caption'} initial={{y:5,opacity:0}} animate={{y:0,opacity:1}} exit={{y:-4,opacity:0}} transition={{duration:.14}}>{selected===null?(ru?'Обновления репозиториев из выборки':'Sampled repository updates'):`${months[selected].date.toLocaleDateString(locale,{month:'long'})} · ${months[selected].count}`}</m.p></AnimatePresence></div></div>}
  {size==='L'&&<div className="repo-list">{data.repositories.slice(0,3).map(repo=><a href={repo.url} target="_blank" rel="noopener noreferrer" key={repo.name}>{repo.name}<span><Star size={11}/>{repo.stars}</span></a>)}</div>}
  <p className="github-source">{ru?'Обновлено':'Updated'} {data.updatedAt?new Date(data.updatedAt).toLocaleDateString(locale):'—'} · GitHub API<br/>{ru?`*${data.sampleSize} публичных репозиториев, максимум 100`:`*${data.sampleSize} public repositories, max. 100`}</p>
 </div>;
}
