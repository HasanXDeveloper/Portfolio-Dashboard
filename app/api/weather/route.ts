import {getPublished} from '@/lib/server/content';
import {emptyContent} from '@/lib/shared/registry';
import {weatherWidget} from '@/lib/shared/weather';
import {getWeatherData} from '@/lib/server/weather';
import {route} from '@/lib/server/http';
import {HttpError} from '@/lib/server/errors';
export const dynamic='force-dynamic';
export async function GET(request:Request){return route(request,async()=>{
 const id=new URL(request.url).searchParams.get('widget');if(!id||id.length>80)throw new HttpError(400,'WIDGET','Укажите виджет.');
 const content=getPublished()?.content||emptyContent();const widget=content.widgets.map(weatherWidget).find(widget=>widget.id===id&&widget.visible&&widget.type==='weather');
 if(!widget)throw new HttpError(404,'WIDGET','Виджет не опубликован.');
 return Response.json({weather:await getWeatherData(widget.weather)},{headers:{'Cache-Control':'public, max-age=60, stale-while-revalidate=120','X-Content-Type-Options':'nosniff'}});
 },{public:true});}
