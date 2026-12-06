import { logout } from '@/lib/server/auth';
import { json,route } from '@/lib/server/http';
export async function POST(request:Request){return route(request,async()=>{await logout();return json({ok:true});});}
