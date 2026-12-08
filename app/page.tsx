import {getPublicWeatherData} from '@/lib/server/weather';
import {weatherWidget} from '@/lib/shared/weather';
import type {Metadata} from 'next';
import {Dashboard} from '@/components/dashboard/Dashboard';
import {launchContent} from '@/lib/shared/registry';
import {demoContent} from '@/lib/shared/demo';
import {getPublished} from '@/lib/server/content';
import {getPublicGithubData} from '@/lib/server/github';
export const dynamic='force-dynamic';
export async function generateMetadata():Promise<Metadata>{const snapshot=getPublished();const c=snapshot?.content;const title=c?.settings.title||c?.profile.name||'Портфолио';const description=c?.settings.description||'Проекты, технологии и контакты разработчика.';return {title,description,alternates:{canonical:'/'},openGraph:{title,description,type:'website',locale:c?.settings.language==='en'?'en_US':'ru_RU',...(c?.profile.avatar?{images:[{url:c.profile.avatar,alt:c.profile.avatarAlt}]}:{})},robots:snapshot?{index:true,follow:true}:{index:false,follow:true}};}
export default async function Home({searchParams}:{searchParams:Promise<{lang?:string}>}){
 const query=await searchParams;const demo=process.env.DEMO_MODE==='true'&&process.env.NODE_ENV!=='production';const snapshot=demo?null:getPublished();const content=demo?demoContent():snapshot?.content||launchContent();
 const weather=Object.fromEntries(content.widgets.map(weatherWidget).filter(widget=>widget.visible&&widget.type==='weather').map(widget=>[widget.id,getPublicWeatherData(widget.weather)]));
 const github=getPublicGithubData(content.settings.githubUsername);
 return <Dashboard content={content} publishedId={snapshot?.id||'initial'} locale={query.lang==='en'?'en':query.lang==='ru'?'ru':content.settings.language} github={github} weather={weather} demo={demo}/>;
}
