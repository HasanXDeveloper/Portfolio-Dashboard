'use client';
import {useEffect,useState} from 'react';
import type {Locale} from '@/lib/shared/schema';
export function Clock({timezone,hour12,locale}:{timezone:string;hour12:boolean;locale:Locale}){const [now,setNow]=useState<Date|null>(null);useEffect(()=>{setNow(new Date());const timer=setInterval(()=>setNow(new Date()),60000);return()=>clearInterval(timer);},[]);return <div className="clock-content"><div className="clock-value" aria-live="off">{now?new Intl.DateTimeFormat(locale,{timeZone:timezone,hour:'2-digit',minute:'2-digit',hour12}).format(now):'—:—'}</div><p>{timezone.replaceAll('_',' ').replace('Etc/UTC','UTC')}</p><span className="small muted">{now?new Intl.DateTimeFormat(locale,{timeZone:timezone,weekday:'short',day:'numeric',month:'long'}).format(now):' '}</span></div>;}
