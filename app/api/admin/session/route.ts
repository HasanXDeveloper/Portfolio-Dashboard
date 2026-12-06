import { requireOwner } from '@/lib/server/auth';
import { json,route } from '@/lib/server/http';
export async function GET(request:Request){return route(request,async()=>json({owner:await requireOwner()}));}
