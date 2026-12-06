import { exportArchive,exportContent } from '@/lib/server/export';
import { PRIVATE_HEADERS,route } from '@/lib/server/http';
export async function GET(request:Request){return route(request,()=>new URL(request.url).searchParams.get('archive')==='1'?exportArchive(request):Response.json(exportContent(),{headers:{...PRIVATE_HEADERS,'Content-Disposition':'attachment; filename="portfolio-content.json"'}}));}
