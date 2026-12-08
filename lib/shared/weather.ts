import {z} from 'zod';
import type {Widget} from './schema';
export const DEFAULT_WEATHER_LOCATION={city:'Нью-Йорк',country:'США',latitude:40.71427,longitude:-74.00597};
export const weatherLocationSchema=z.object({city:z.string().max(120),country:z.string().max(100),latitude:z.number().min(-90).max(90).nullable(),longitude:z.number().min(-180).max(180).nullable()}).refine(value=>(value.latitude===null)===(value.longitude===null),'Укажите обе координаты').refine(value=>value.latitude===null||value.city.trim().length>0,'Укажите название города').default(()=>({...DEFAULT_WEATHER_LOCATION}));
export type WeatherLocation=z.infer<typeof weatherLocationSchema>;
export const weatherPayloadSchema=z.object({temperature:z.number().min(-100).max(70),feelsLike:z.number().min(-120).max(90),humidity:z.number().min(0).max(100),wind:z.number().min(0).max(200),code:z.number().int().min(0).max(99),isDay:z.boolean(),observedAt:z.number().min(0).max(8640000000000000),timezone:z.string().max(100),high:z.number().nullable(),low:z.number().nullable(),hours:z.array(z.object({time:z.number().min(0).max(8640000000000000),temperature:z.number().min(-100).max(70),code:z.number().int().min(0).max(99),isDay:z.boolean()})).max(6)});
export type WeatherPayload=z.infer<typeof weatherPayloadSchema>;
export interface WeatherResult{status:'ok'|'stale'|'error'|'unconfigured'|'loading';city:string;country:string;updatedAt:string|null;data:WeatherPayload|null}
export function weatherWidget(widget:Widget):Widget{return widget.id==='clock'&&widget.type==='clock'?{...widget,type:'weather'}:widget;}
export type WeatherIconName = 'clear-day' | 'clear-night' | 'partly-cloudy-day' | 'partly-cloudy-night' | 'overcast' | 'fog' | 'drizzle' | 'rain' | 'sleet' | 'snow' | 'thunderstorms';
export function weatherCondition(code:number,isDay:boolean,locale:'ru'|'en'){
 let icon:WeatherIconName='overcast';
 let ru='Облачно',en='Cloudy';
 if(code===0){icon=isDay?'clear-day':'clear-night';ru=isDay?'Ясно':'Ясная ночь';en=isDay?'Clear':'Clear night';}
 else if(code<=2){icon=isDay?'partly-cloudy-day':'partly-cloudy-night';ru='Переменная облачность';en='Partly cloudy';}
 else if([45,48].includes(code)){icon='fog';ru='Туман';en='Fog';}
 else if(code>=51&&code<=57){icon='drizzle';ru='Морось';en='Drizzle';}
 else if([66,67].includes(code)){icon='sleet';ru='Ледяной дождь';en='Freezing rain';}
 else if((code>=61&&code<=65)||(code>=80&&code<=82)){icon='rain';ru='Дождь';en='Rain';}
 else if((code>=71&&code<=77)||[85,86].includes(code)){icon='snow';ru='Снег';en='Snow';}
 else if(code>=95){icon='thunderstorms';ru='Гроза';en='Thunderstorms';}
 return {icon,label:locale==='ru'?ru:en};
}
