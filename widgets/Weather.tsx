'use client';
import {useEffect,useState} from 'react';
import {CloudSun} from 'lucide-react';
import type {Widget,Locale} from '@/lib/shared/schema';
import {weatherCondition,type WeatherResult} from '@/lib/shared/weather';
const degrees=(value:number|null)=>value===null?'—':`${Math.round(value)>0?'+':''}${Math.round(value)}°`;
export function Weather({widget,locale,preview=false,initial}:{widget:Widget;locale:Locale;preview?:boolean;initial?:WeatherResult}){
 const location=widget.weather,ru=locale==='ru';
 const [result,setResult]=useState<WeatherResult>(initial||{status:location.latitude===null?'unconfigured':'loading',city:location.city,country:location.country,updatedAt:null,data:null});
 useEffect(()=>{
  const controller=new AbortController();let cancelled=false;
  async function load(){
   if(location.latitude===null||location.longitude===null){setResult({status:'unconfigured',city:'',country:'',updatedAt:null,data:null});return;}
   try{
    const response=await fetch(preview?'/api/admin/weather':`/api/weather?widget=${encodeURIComponent(widget.id)}&v=${location.latitude}:${location.longitude}`,{method:preview?'POST':'GET',credentials:'same-origin',cache:'no-store',signal:controller.signal,...(preview?{headers:{'Content-Type':'application/json'},body:JSON.stringify(location)}:{})});
    if(!response.ok)throw Error('Weather unavailable');const body=await response.json();if(!cancelled)setResult(body.weather);
   }catch{if(!cancelled)setResult(current=>({...current,status:current.data?'stale':'error'}));}
  }
  void load();const timer=setInterval(()=>{if(!document.hidden)void load();},15*60*1000);
  return()=>{cancelled=true;controller.abort();clearInterval(timer);};
 // Location values, not card dimensions, drive requests.
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[widget.id,location.city,location.country,location.latitude,location.longitude,preview]);
 const data=result.data;
 if(!data)return <div className={`weather-empty weather-${result.status}`} role="status"><CloudSun size={35} strokeWidth={1.1}/><p>{result.status==='unconfigured'?(ru?'Город не выбран':'Choose a city'):result.status==='loading'?(ru?'Обновляем погоду':'Updating weather'):(ru?'Погода временно недоступна':'Weather is temporarily unavailable')}</p>{result.city&&<span>{result.city}</span>}</div>;
 const condition=weatherCondition(data.code,data.isDay,locale);
 const city=locale==='en'&&result.city==='Нью-Йорк'?'New York':result.city;
 const icon=<img className="weather-icon" src={`/weather/${condition.icon}.svg`} width={128} height={128} alt="" draggable={false}/>;
 return <div className={`weather-content weather-${condition.icon} ${result.status==='stale'?'weather-stale':''}`}>
  <div className="weather-overview"><div className="weather-summary"><span className="weather-city">{city}</span><div className="weather-temperature">{degrees(data.temperature)}</div><p className="weather-condition">{condition.label}</p><div className="weather-range"><span>{ru?'Макс.':'High'} {degrees(data.high)}</span><span>{ru?'Мин.':'Low'} {degrees(data.low)}</span></div></div><div className="weather-art">{icon}</div>
   {widget.size!=='S'&&<dl className="weather-details"><div><dt>{ru?'Ощущается':'Feels like'}</dt><dd>{degrees(data.feelsLike)}</dd></div><div><dt>{ru?'Ветер':'Wind'}</dt><dd>{Math.round(data.wind)} {ru?'м/с':'m/s'}</dd></div><div><dt>{ru?'Влажность':'Humidity'}</dt><dd>{Math.round(data.humidity)}%</dd></div></dl>}
  </div>
  {widget.size==='L'&&<div className="weather-hourly" aria-label={ru?'Прогноз по часам':'Hourly forecast'}>{data.hours.map(hour=>{const info=weatherCondition(hour.code,hour.isDay,locale);return <div key={hour.time}><time dateTime={new Date(hour.time).toISOString()}>{new Intl.DateTimeFormat(locale,{timeZone:data.timezone,hour:'2-digit',hour12:false}).format(hour.time)}</time><img src={`/weather/${info.icon}.svg`} width={38} height={38} alt={info.label} draggable={false}/><strong>{degrees(hour.temperature)}</strong></div>;})}</div>}
  <a className="weather-source" href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" title={`${ru?'Модельные данные':'Weather model data'} · ${new Intl.DateTimeFormat(locale,{timeZone:data.timezone,hour:'2-digit',minute:'2-digit'}).format(data.observedAt)}`}>{result.status==='stale'?(ru?'Сохранённые данные · ':'Cached · '):''}Open-Meteo{widget.size==='L'&&` · ${new Intl.DateTimeFormat(locale,{timeZone:data.timezone,hour:'2-digit',minute:'2-digit'}).format(data.observedAt)}`}</a>
 </div>;
}
