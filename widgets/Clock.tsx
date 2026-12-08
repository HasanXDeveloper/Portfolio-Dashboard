'use client';
import {useEffect,useState} from 'react';
import type {Locale,Widget} from '@/lib/shared/schema';
export function Clock({timezone,hour12,locale,size='S'}:{timezone:string;hour12:boolean;locale:Locale;size?:Widget['size']}){
 const [now,setNow]=useState<Date|null>(null);
 useEffect(()=>{const update=()=>{if(!document.hidden)setNow(new Date());};update();const timer=setInterval(update,60000);document.addEventListener('visibilitychange',update);return()=>{clearInterval(timer);document.removeEventListener('visibilitychange',update);};},[]);
 const time=now?new Intl.DateTimeFormat(locale,{timeZone:timezone,hour:'2-digit',minute:'2-digit',hour12}).format(now):'—:—';
 const hour=now?Number(new Intl.DateTimeFormat('en',{timeZone:timezone,hour:'2-digit',hourCycle:'h23'}).format(now)):0;
 const minute=now?Number(new Intl.DateTimeFormat('en',{timeZone:timezone,minute:'2-digit'}).format(now)):0;
 const zone=timezone==='Etc/UTC'?'UTC':timezone.split('/').at(-1)?.replaceAll('_',' ');
 return <div className="clock-content"><div className="clock-digital"><time className="clock-value" suppressHydrationWarning>{time}</time><div className="clock-meta"><span>{zone}</span><small>{now?new Intl.DateTimeFormat(locale,{timeZone:timezone,weekday:'short',day:'numeric',month:'short'}).format(now):' '}</small></div></div>
  {size!=='S'&&<svg className="clock-face" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" strokeWidth=".6" opacity=".35"/>{[0,90,180,270].map(angle=><path key={angle} d="M50 8v5" stroke="currentColor" opacity=".5" transform={`rotate(${angle} 50 50)`}/>)}<path d="M50 50V25" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" transform={`rotate(${hour*30+minute/2} 50 50)`}/><path d="M50 50V15" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" transform={`rotate(${minute*6} 50 50)`}/></svg>}
 </div>;
}
