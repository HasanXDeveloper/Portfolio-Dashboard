import { z } from 'zod';
import { authenticate,setSessionCookie } from '@/lib/server/auth';
import { body,json,route } from '@/lib/server/http';
export async function POST(request:Request){return route(request,async()=>{const input=await body(request,z.object({username:z.string().min(1).max(64),password:z.string().min(1).max(256)}),4096);const token=await authenticate(input.username,input.password);await setSessionCookie(token);return json({ok:true});},{public:true});}
