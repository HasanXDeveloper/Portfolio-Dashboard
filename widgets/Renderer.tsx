'use client';
import {useState} from 'react';
import dynamic from 'next/dynamic';
import {ArrowUpRight,Copy,Check,ArrowRight,Server,Disc3,Mail,BriefcaseBusiness,Radio} from 'lucide-react';
import type {Content,Widget,Locale,Project} from '@/lib/shared/schema';
import {CardEmpty} from '@/components/dashboard/CardEmpty';
import {t} from '@/lib/shared/i18n';
import {Weather} from './Weather';
import {Calendar} from './Calendar';
import {Spotify} from './Spotify';
import {Shortcuts} from './Shortcuts';
import type {WeatherResult} from '@/lib/shared/weather';
import {Clock} from './Clock';
import {TechStack} from './TechStack';
import {GitHubActivity} from './GitHubActivity';
import {Profile} from './Profile';
import {Projects} from './Projects';
import type {GithubData} from '@/lib/shared/github';
export type {GithubData} from '@/lib/shared/github';
export function SafeLink({href,children,className}:{href:string;children:React.ReactNode;className?:string}){return <a href={href} target={href.startsWith('mailto:')?undefined:'_blank'} rel="noopener noreferrer" className={className}>{children}</a>;}
export const Markdown=dynamic(()=>import('./Markdown'));


export function Renderer({widget:w,content:c,locale,github,preview=false,onProject,weather}:{widget:Widget;content:Content;locale:Locale;github?:GithubData|null;preview?:boolean;weather?:WeatherResult;onProject?:(project:Project,trigger:HTMLAnchorElement)=>void}){
 const words=t(locale);const p=c.profile;
 const [copied,setCopied]=useState(false);
 const [copyError,setCopyError]=useState(false);
 if(w.type==='profile')return <Profile profile={p} size={w.size} locale={locale} preview={preview}/>;
 if(w.type==='projects')return <Projects projects={c.projects} size={w.size} locale={locale} preview={preview} onProject={onProject}/>;
 if(w.type==='stack')return <TechStack widget={w} locale={locale}/>;
 if(w.type==='github')return <GitHubActivity data={github} locale={locale} size={w.size}/>;
 if(w.type==='weather')return <Weather widget={w} locale={locale} preview={preview} initial={weather}/>;
 if(w.type==='calendar')return <Calendar size={w.size} locale={locale}/>;
 if(w.type==='spotify')return <Spotify widget={w} locale={locale}/>;
 if(w.type==='shortcuts')return <Shortcuts content={c} size={w.size} locale={locale}/>;
 if(w.type==='clock')return <Clock timezone={w.timezone} hour12={w.hour12} locale={locale} size={w.size}/>;
 if(w.type==='contact'&&!p.links.length&&!(p.showEmail&&p.email))return <CardEmpty icon={Mail}>{words.contactEmpty}</CardEmpty>;
 if(w.type==='contact')return <div className="contact-content"><div className="contact-caption"><h2>{locale==='ru'?'На связи':'Get in touch'}</h2></div><div className="contact-links">{p.links.map(link=><SafeLink key={link.label+link.url} href={link.url} className="pill-link">{link.label}<ArrowUpRight size={14}/></SafeLink>)}{p.showEmail&&p.email&&<><a className="pill-link" href={`mailto:${p.email}`}>{p.email}<ArrowRight size={14}/></a><button type="button" className="icon-button" aria-label={copied?words.copied:words.copy} onClick={async()=>{try{await navigator.clipboard.writeText(p.email);setCopied(true);setCopyError(false);setTimeout(()=>setCopied(false),2000);}catch{setCopyError(true);}}}>{copied?<Check size={16}/>:<Copy size={16}/>}</button></>}{copyError&&<span role="status" className="small muted">{locale==='ru'?'Не удалось скопировать. Выделите email.':'Copy failed. Select the email.'}</span>}</div></div>;
 if(w.type==='experience')return w.items.length?<ol className="timeline">{w.items.map((item,index)=><li key={index}><span className="tiny muted">{item.date}</span><h3>{item.title}</h3><p>{item.detail}</p>{item.url&&<SafeLink href={item.url}><ArrowUpRight size={14}/></SafeLink>}</li>)}</ol>:<CardEmpty icon={BriefcaseBusiness}>{words.empty}</CardEmpty>;
 if(w.type==='status')return w.items.length?<div className="service-list">{w.items.map((item,index)=><div key={index} className="service-row"><span className="server-identity"><Server size={16}/>{item.title}</span><span className={`service-status ${item.status}`}>{words[item.status]}</span></div>)}</div>:<CardEmpty icon={Radio}>{words.empty}</CardEmpty>;
 if(w.type==='music')return w.text?<div className="music-content"><div className="record-art"><Disc3 size={50} strokeWidth={.8}/><i/></div><div><Markdown text={w.text}/>{w.url&&<SafeLink href={w.url}>{locale==='ru'?'Слушать':'Listen'}<ArrowUpRight size={14}/></SafeLink>}</div></div>:<div className="empty-state"><Disc3 size={28} strokeWidth={1}/><p>{words.empty}</p></div>;
 return <div className="custom-content">{w.image&&<img src={w.image} width={600} height={360} alt={w.imageAlt} loading="lazy"/>}{w.text?<Markdown text={w.text}/>:!w.items.length&&<p className="empty-state">{words.empty}</p>}{w.url&&<SafeLink href={w.url} className="pill-link">{locale==='ru'?'Открыть':'Explore'}<ArrowUpRight size={14}/></SafeLink>}{w.items.map((item,index)=><div className="working-item" key={index}><span className="working-indicator"/><div><h3>{item.title}</h3><p>{item.detail}</p><small className="muted">{item.date}</small></div></div>)}</div>;
}
