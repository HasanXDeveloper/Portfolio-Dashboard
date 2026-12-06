import {notFound} from 'next/navigation';
import type {Metadata} from 'next';
import {getPublished} from '@/lib/server/content';
import {demoContent} from '@/lib/shared/demo';
import {ProjectDetail} from '@/components/dashboard/ProjectDetail';
export const dynamic='force-dynamic';
const publicContent=()=>process.env.DEMO_MODE==='true'&&process.env.NODE_ENV!=='production'?demoContent():getPublished()?.content;
type Props={params:Promise<{slug:string}>;searchParams:Promise<{lang?:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{const {slug}=await params;const p=publicContent()?.projects.find(p=>p.slug===slug&&p.published);if(!p)return {title:'Не найдено',robots:{index:false}};return {title:p.title,description:p.summary,alternates:{canonical:`/projects/${p.slug}`},openGraph:{title:p.title,description:p.summary,type:'article',...(p.cover?{images:[{url:p.cover,alt:p.coverAlt}]}:{})}};}
export default async function ProjectPage({params,searchParams}:Props){const {slug}=await params;const {lang}=await searchParams;const content=publicContent();const project=content?.projects.find(p=>p.slug===slug&&p.published);if(!project)notFound();return <ProjectDetail project={project} locale={lang==='en'?'en':lang==='ru'?'ru':content?.settings.language||'ru'}/>;}
