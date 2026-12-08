import {rateLimit} from '@/lib/server/auth';
import {getDraft} from '@/lib/server/content';
import {weatherLocationSchema,weatherWidget} from '@/lib/shared/weather';
import {getWeatherData} from '@/lib/server/weather';
import {body,json,route} from '@/lib/server/http';
import {HttpError} from '@/lib/server/errors';
export async function GET(request:Request){return route(request,async()=>{const id=new URL(request.url).searchParams.get('widget');const widget=getDraft().content.widgets.map(weatherWidget).find(widget=>widget.id===id&&widget.type==='weather');if(!widget)throw new HttpError(404,'WIDGET','Виджет не найден.');return json({weather:await getWeatherData(widget.weather)});});}

export async function POST(request:Request){return route(request,async()=>{rateLimit('weather-preview',20,60);const location=await body(request,weatherLocationSchema,4096);return json({weather:await getWeatherData(location)});});}
