'use client';
import {useEffect,useState} from 'react';
import type {Locale} from '@/lib/shared/schema';
import {Sun,Moon} from 'lucide-react';
import {AnimatedNumber} from './AnimatedNumber';
export function Clock({timezone,hour12,locale}:{timezone:string;hour12:boolean;locale:Locale}){
 const [now,setNow]=useState<Date|null>(null);
 useEffect(()=>{
  const update=()=>{if(!document.hidden)setNow(new Date());};
  setNow(new Date());const timer=setInterval(update,1000*60);
  document.addEventListener('visibilitychange',update);
  return()=>{clearInterval(timer);document.removeEventListener('visibilitychange',update);};
 },[]);
 const time=now?new Intl.DateTimeFormat(locale,{timeZone:timezone,hour:'2-digit',minute:'2-digit',hour12}).format(now):'—:—';
 const zone=timezone==='Etc/UTC'?'UTC':timezone.split('/').at(-1)?.replaceAll('_',' ');
 const hour=now?Number(new Intl.DateTimeFormat('en',{timeZone:timezone,hour:'2-digit',hourCycle:'h23'}).format(now)):12;
 const minute=now?Number(new Intl.DateTimeFormat('en',{timeZone:timezone,minute:'2-digit'}).format(now)):0;
 const daylight=hour>=6&&hour<19;const SkyIcon=daylight?Sun:Moon;
 return <div className={`clock-content ${daylight?'daytime':'nighttime'}`}><div className="clock-orbit" aria-hidden="true"><svg viewBox="0 0 48 48"><circle className="clock-track" cx="24" cy="24" r="21"/><circle className="clock-progress" cx="24" cy="24" r="21" strokeDasharray="132" strokeDashoffset={132*(1-minute/60)}/></svg><SkyIcon size={16}/></div><div className="clock-value"><AnimatedNumber value={time}/></div><div className="clock-meta"><span>{zone}</span><small>{now?new Intl.DateTimeFormat(locale,{timeZone:timezone,day:'numeric',month:'short'}).format(now):' '}</small></div></div>;
}
