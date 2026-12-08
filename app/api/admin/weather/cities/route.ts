import {json,route} from '@/lib/server/http';
import {rateLimit} from '@/lib/server/auth';
import {searchWeatherCities} from '@/lib/server/weather';
export async function GET(request:Request){return route(request,async()=>{rateLimit('weather-city-search',15,60);const query=(new URL(request.url).searchParams.get('q')||'').trim();return json({cities:await searchWeatherCities(query)});});}
