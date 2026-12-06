import {notFound,redirect} from 'next/navigation';
import {getOwner} from '@/lib/server/auth';
import {getDraft} from '@/lib/server/content';
import {ProjectDetail} from '@/components/dashboard/ProjectDetail';
export const dynamic='force-dynamic';
export default async function PreviewProject({params}:{params:Promise<{slug:string}>}){if(!await getOwner())redirect('/admin');const {slug}=await params;const {content}=getDraft();const p=content.projects.find(p=>p.slug===slug);if(!p)notFound();return <ProjectDetail project={p} locale={content.settings.language} preview/>;}
