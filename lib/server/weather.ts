import {z} from 'zod';
import {getDb} from './db';
import {HttpError} from './errors';
import {weatherPayloadSchema,type WeatherLocation,type WeatherResult} from '../shared/weather';
const TTL=15*60*1000,RETRY=5*60*1000,MAX_STALE=6*60*60*1000;
const pending=new Map<string,Promise<WeatherResult>>();
const number=z.number().finite();
const provider=z.object({timezone:z.string(),current:z.object({time:number,temperature_2m:number,apparent_temperature:number,relative_humidity_2m:number,wind_speed_10m:number,weather_code:number,is_day:z.union([z.literal(0),z.literal(1)])}),hourly:z.object({time:z.array(number),temperature_2m:z.array(number.nullable()),weather_code:z.array(number.nullable()),is_day:z.array(z.union([z.literal(0),z.literal(1)]))}),daily:z.object({temperature_2m_max:z.array(number.nullable()),temperature_2m_min:z.array(number.nullable())})});
interface Row{data:string;updated_at:number;retry_after:number}
export function weatherCacheKey(location:WeatherLocation){return `weather:${location.latitude?.toFixed(4)}:${location.longitude?.toFixed(4)}`;}
function blank(location:WeatherLocation,status:WeatherResult['status']):WeatherResult{return {status,city:location.city,country:location.country,updatedAt:null,data:null};}
export async function boundedProviderJson(url:URL,limit=131072):Promise<unknown>{
 const response=await fetch(url,{signal:AbortSignal.timeout(6000),redirect:'error',cache:'no-store',headers:{Accept:'application/json','User-Agent':'Portfolio-Dashboard/1.0'}});
 if(!response.ok)throw Error('Weather provider unavailable');
 const reader=response.body?.getReader();if(!reader)throw Error('Empty weather response');
 const parts:Uint8Array[]=[];let size=0;
 try{while(true){const part=await reader.read();if(part.done)break;size+=part.value.byteLength;if(size>limit){await reader.cancel();throw Error('Weather response too large');}parts.push(part.value);}}finally{reader.releaseLock();}
 return JSON.parse(Buffer.concat(parts).toString('utf8'));
}
function cached(row:Row|undefined):WeatherResult|null{try{if(!row)return null;const value=JSON.parse(row.data) as WeatherResult;if(value.data)weatherPayloadSchema.parse(value.data);return value;}catch{return null;}}
function read(location:WeatherLocation){return getDb().prepare('SELECT data,updated_at,retry_after FROM integration_cache WHERE key=?').get(weatherCacheKey(location)) as Row|undefined;}
function usable(value:WeatherResult|null,row:Row|undefined){return !!value?.data&&!!row&&Date.now()-row.updated_at<MAX_STALE;}
async function refresh(location:WeatherLocation,row:Row|undefined):Promise<WeatherResult>{
 const key=weatherCacheKey(location),old=cached(row),now=Date.now();
 try{
  const apiKey=process.env.OPEN_METEO_API_KEY;
  const url=new URL(apiKey?'https://customer-api.open-meteo.com/v1/forecast':'https://api.open-meteo.com/v1/forecast');
  url.search=new URLSearchParams({latitude:String(location.latitude),longitude:String(location.longitude),current:'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day',hourly:'temperature_2m,weather_code,is_day',daily:'temperature_2m_max,temperature_2m_min',forecast_days:'2',timezone:'auto',timeformat:'unixtime',wind_speed_unit:'ms',...(apiKey?{apikey:apiKey}:{})}).toString();
  const raw=provider.parse(await boundedProviderJson(url));
  const hours=raw.hourly.time.map((time,index)=>({time:time*1000,temperature:raw.hourly.temperature_2m[index],code:raw.hourly.weather_code[index],isDay:raw.hourly.is_day[index]===1})).filter((hour):hour is {time:number;temperature:number;code:number;isDay:boolean}=>hour.time>=raw.current.time*1000&&hour.temperature!==null&&hour.temperature!==undefined&&hour.code!==null&&hour.code!==undefined).filter((_,index)=>index%2===0).slice(0,6);
  const timezone=(()=>{try{new Intl.DateTimeFormat('en',{timeZone:raw.timezone});return raw.timezone;}catch{return 'Etc/UTC';}})();
  const data=weatherPayloadSchema.parse({temperature:raw.current.temperature_2m,feelsLike:raw.current.apparent_temperature,humidity:raw.current.relative_humidity_2m,wind:raw.current.wind_speed_10m,code:raw.current.weather_code,isDay:raw.current.is_day===1,observedAt:raw.current.time*1000,timezone,high:raw.daily.temperature_2m_max[0]??null,low:raw.daily.temperature_2m_min[0]??null,hours});
  const result:WeatherResult={...blank(location,'ok'),updatedAt:new Date(now).toISOString(),data};
  getDb().prepare('INSERT INTO integration_cache(key,data,etag,updated_at,retry_after) VALUES(?,?,NULL,?,0) ON CONFLICT(key) DO UPDATE SET data=excluded.data,updated_at=excluded.updated_at,retry_after=0').run(key,JSON.stringify(result),now);
  return result;
 }catch{
  const result=usable(old,row)?{...old!,status:'stale' as const,city:location.city,country:location.country}:blank(location,'error');
  getDb().prepare('INSERT INTO integration_cache(key,data,etag,updated_at,retry_after) VALUES(?,?,NULL,?,?) ON CONFLICT(key) DO UPDATE SET retry_after=excluded.retry_after').run(key,JSON.stringify(result),row?.updated_at??0,now+RETRY);
  return result;
 }
}
export async function getWeatherData(location:WeatherLocation):Promise<WeatherResult>{
 if(location.latitude===null||location.longitude===null)return blank(location,'unconfigured');
 const row=read(location),value=cached(row),now=Date.now();
 if(row&&value){if(row.retry_after>now)return usable(value,row)?{...value,status:'stale',city:location.city,country:location.country}:blank(location,'error');if(row.updated_at+TTL>now&&value.data)return {...value,status:'ok',city:location.city,country:location.country};}
 const key=weatherCacheKey(location);let task=pending.get(key);if(!task){task=refresh(location,row).finally(()=>pending.delete(key));pending.set(key,task);}const result=await task;return {...result,city:location.city,country:location.country};
}
export function getPublicWeatherData(location:WeatherLocation):WeatherResult{
 if(location.latitude===null||location.longitude===null)return blank(location,'unconfigured');
 const row=read(location),value=cached(row),now=Date.now();
 if(row&&value&&row.updated_at+TTL>now&&value.data)return {...value,status:'ok',city:location.city,country:location.country};
 if(!row||row.retry_after<=now)void getWeatherData(location);
 return usable(value,row)?{...value!,status:'stale',city:location.city,country:location.country}:blank(location,row&&row.retry_after>now?'error':'loading');
}
const places=z.object({results:z.array(z.object({id:z.number().int(),name:z.string().max(120),country:z.string().max(100).optional(),admin1:z.string().max(100).optional(),latitude:z.number().min(-90).max(90),longitude:z.number().min(-180).max(180),timezone:z.string().max(100).optional()})).max(5).optional()});
export async function searchWeatherCities(query:string){
 if(query.length<2||query.length>100)throw new HttpError(400,'CITY_QUERY','Введите от 2 до 100 символов.');
 const apiKey=process.env.OPEN_METEO_API_KEY;
 const url=new URL(apiKey?'https://customer-geocoding-api.open-meteo.com/v1/search':'https://geocoding-api.open-meteo.com/v1/search');
 url.search=new URLSearchParams({name:query,count:'5',language:'ru',format:'json',...(apiKey?{apikey:apiKey}:{})}).toString();
 return places.parse(await boundedProviderJson(url,32768)).results||[];
}
