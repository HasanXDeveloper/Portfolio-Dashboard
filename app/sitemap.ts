import type {MetadataRoute} from 'next';
import {getPublished} from '@/lib/server/content';
export const dynamic='force-dynamic';
export default function sitemap():MetadataRoute.Sitemap{const origin=process.env.APP_ORIGIN||'http://localhost:3000';const snapshot=getPublished();if(!snapshot)return [];return [{url:origin,lastModified:snapshot.createdAt},...snapshot.content.projects.filter(p=>p.published).map(p=>({url:`${origin}/projects/${p.slug}`,lastModified:snapshot.createdAt}))];}
