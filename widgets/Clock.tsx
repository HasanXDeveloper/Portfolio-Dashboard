'use client';
import {useEffect,useState} from 'react';
import type {Locale} from '@/lib/shared/schema';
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
 return <div className="clock-content"><div className="clock-value"><AnimatedNumber value={time}/></div><div className="clock-meta"><span>{zone}</span><small>{now?new Intl.DateTimeFormat(locale,{timeZone:timezone,day:'numeric',month:'short'}).format(now):' '}</small></div></div>;
}
