'use client';
import {useEffect,useState} from 'react';
import {Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudMoon, CloudRain, CloudSnow, CloudSun, CloudHail, Moon, Sun, type LucideIcon} from 'lucide-react';
import type {Widget,Locale} from '@/lib/shared/schema';
import {weatherCondition,type WeatherIconName,type WeatherResult} from '@/lib/shared/weather';
const degrees = (value: number | null) => value === null ? '—' : `${Math.round(value)}°`;
const icons: Record<WeatherIconName, LucideIcon> = {
  'clear-day': Sun, 'clear-night': Moon, 'partly-cloudy-day': CloudSun, 'partly-cloudy-night': CloudMoon,
  overcast: Cloud, fog: CloudFog, drizzle: CloudDrizzle, rain: CloudRain, sleet: CloudHail, snow: CloudSnow, thunderstorms: CloudLightning,
};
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
 const data = result.data;
 if (!data) {
  const message = {
   unconfigured: ru ? 'Город не выбран' : 'Choose a city',
   loading: ru ? 'Обновляем погоду' : 'Updating weather',
   error: ru ? 'Погода временно недоступна' : 'Weather is temporarily unavailable',
   ok: '', stale: '',
  }[result.status];
  return <div className="weather-empty" role="status"><CloudSun size={28} strokeWidth={1.5}/><strong>{result.city}</strong><p>{message}</p></div>;
 }

 const condition = weatherCondition(data.code, data.isDay, locale);
 const city = locale === 'en' && result.city === 'Нью-Йорк' ? 'New York' : result.city;
 const Icon = icons[condition.icon];
 const observed = new Intl.DateTimeFormat(locale, {timeZone: data.timezone, hour: '2-digit', minute: '2-digit'}).format(data.observedAt);
 const hourFormat = new Intl.DateTimeFormat(locale, {timeZone: data.timezone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23'});

 return (
  <div className="weather-content">
   <div className="weather-overview">
    <div className="weather-summary">
     <header className="weather-heading">
      <Icon aria-hidden="true" size={32} strokeWidth={1.5}/>
      <div><h2 title={city}>{city}</h2><p>{condition.label}</p></div>
     </header>
     <div className="weather-temperature">{degrees(data.temperature)}</div>
     <div className="weather-range"><span>{ru ? 'Макс.' : 'High'} {degrees(data.high)}</span><span>{ru ? 'Мин.' : 'Low'} {degrees(data.low)}</span></div>
    </div>
    {widget.size !== 'S' && (
     <dl className="weather-details">
      <div><dt>{ru ? 'Ощущается' : 'Feels like'}</dt><dd>{degrees(data.feelsLike)}</dd></div>
      <div><dt>{ru ? 'Ветер' : 'Wind'}</dt><dd>{Math.round(data.wind)} {ru ? 'м/с' : 'm/s'}</dd></div>
      <div><dt>{ru ? 'Влажность' : 'Humidity'}</dt><dd>{Math.round(data.humidity)}%</dd></div>
     </dl>
    )}
   </div>
   {widget.size === 'L' && data.hours.length > 0 && (
    <div className="weather-hourly" aria-label={ru ? 'Прогноз по часам' : 'Hourly forecast'}>
     {data.hours.map(hour => {
      const info = weatherCondition(hour.code, hour.isDay, locale);
      const HourIcon = icons[info.icon];
      return <div key={hour.time}><time dateTime={new Date(hour.time).toISOString()}>{hourFormat.format(hour.time)}</time><HourIcon size={22} strokeWidth={1.5} role="img" aria-label={info.label}/><strong>{degrees(hour.temperature)}</strong></div>;
     })}
    </div>
   )}
   <a className="weather-source" href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" title={observed}>
    Open-Meteo{result.status === 'stale' ? (ru ? ' · из кеша' : ' · cached') : widget.size === 'L' ? ` · ${observed}` : ''}
   </a>
  </div>
 );
}
