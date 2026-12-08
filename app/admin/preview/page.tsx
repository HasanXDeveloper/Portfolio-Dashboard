import {getPublicWeatherData} from '@/lib/server/weather';
import {weatherWidget} from '@/lib/shared/weather';
import {redirect} from 'next/navigation';
import {getOwner} from '@/lib/server/auth';
import {getDraft} from '@/lib/server/content';
import {getPublicGithubData} from '@/lib/server/github';
import {Dashboard} from '@/components/dashboard/Dashboard';
export const dynamic='force-dynamic';
export default async function Preview(){if(!await getOwner())redirect('/admin');const draft=getDraft();const content={...draft.content,projects:draft.content.projects.map(p=>({...p,published:true}))};const weather=Object.fromEntries(content.widgets.map(weatherWidget).filter(widget=>widget.visible&&widget.type==='weather').map(widget=>[widget.id,getPublicWeatherData(widget.weather)]));return <Dashboard content={content} publishedId={`draft-${draft.revision}`} locale={content.settings.language} github={getPublicGithubData(content.settings.githubUsername)} weather={weather} preview/>;}
