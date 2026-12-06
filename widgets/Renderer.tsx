'use client';
import Link from 'next/link';
import {useState} from 'react';
import dynamic from 'next/dynamic';
import {m,AnimatePresence} from 'motion/react';
import {ArrowUpRight,Copy,Check,ArrowRight,Github,Star,MapPin,Disc3,Folder,ChevronLeft,ChevronRight,Layers3,Code2,Mail} from 'lucide-react';
import type {Content,Widget,Locale,Project} from '@/lib/shared/schema';
import {t} from '@/lib/shared/i18n';
import {Clock} from './Clock';
import {AnimatedNumber} from './AnimatedNumber';
import {GlassSurface} from '@/components/ui/GlassSurface';
import type {GithubData} from '@/lib/shared/github';
export type {GithubData} from '@/lib/shared/github';
export function SafeLink({href,children,className}:{href:string;children:React.ReactNode;className?:string}){return <a href={href} target={href.startsWith('mailto:')?undefined:'_blank'} rel="noopener noreferrer" className={className}>{children}</a>;}
export const Markdown=dynamic(()=>import('./Markdown'));
const logoAliases:Record<string,string>={react:'react',reactjs:'react',typescript:'typescript',ts:'typescript',javascript:'javascript',js:'javascript',nextjs:'nextdotjs',next:'nextdotjs',nodejs:'nodedotjs',node:'nodedotjs',python:'python',postgresql:'postgresql',postgres:'postgresql',docker:'docker',git:'git',linux:'linux',figma:'figma',go:'go',golang:'go',rust:'rust'};

export function Renderer({widget:w,content:c,locale,github,preview=false,onProject}:{widget:Widget;content:Content;locale:Locale;github?:GithubData|null;preview?:boolean;onProject?:(project:Project)=>void}){
 const words=t(locale);const p=c.profile;
 const [copied,setCopied]=useState(false);
 const [projectIndex,setProjectIndex]=useState(0);
 const [copyError,setCopyError]=useState(false);
 if(w.type==='profile')return <div className="profile-content">
  <div className="profile-identity"><div className="profile-title">{p.availability&&<span className="status-pill"><i/>{p.availability}</span>}<h1>{p.name||words.noName}</h1>{p.role&&<p className="role">{p.role}</p>}{p.bio&&<p className="profile-bio">{p.bio}</p>}{!p.name&&<p className="profile-bio">{locale==='ru'?'Профиль ещё не опубликован':'Profile not published yet'}</p>}</div>
   {p.avatar?<img src={p.avatar} width={110} height={110} alt={p.avatarAlt||p.name} className="avatar" fetchPriority="high"/>:<div className="profile-sculpture" aria-hidden="true"><div className="sculpture-core"/><div className="sculpture-ring ring-one"/><div className="sculpture-ring ring-two"/><GlassSurface className="sculpture-glass" optical><span/></GlassSurface></div>}
  </div>
  {(p.location||p.links.length>0)&&<div className="profile-bottom">{p.location&&<span><MapPin size={12}/>{p.location}</span>}<div>{p.links.slice(0,3).map(link=><SafeLink href={link.url} key={link.label+link.url}>{link.label}<ArrowUpRight size={12}/></SafeLink>)}</div></div>}
 </div>;
 if(w.type==='projects'){
  const projects=[...c.projects.filter(project=>project.published)].sort((a,b)=>Number(b.featured)-Number(a.featured));
  const project=projects[projectIndex%Math.max(1,projects.length)];
  if(!project)return <div className="empty-project"><Folder size={28} strokeWidth={1}/><p>{words.emptyProjects}</p></div>;
  return <div className="projects-content"><AnimatePresence mode="wait" initial={false}><m.div key={project.id} initial={{opacity:0,x:8}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-8}} transition={{duration:.18}}>
   <Link href={`${preview?'/admin/preview':''}/projects/${project.slug}?lang=${locale}`} className={`project-preview ${!project.cover?'without-cover':''}`} onClick={event=>{if(onProject&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey){event.preventDefault();onProject(project);}}}>
    <m.div layoutId={`project-${project.id}`} className="project-inner">
     {project.cover&&<div className="project-art"><m.img layoutId={`cover-${project.id}`} src={project.cover} width={800} height={500} alt={project.coverAlt||project.title} loading={projectIndex===0?'eager':'lazy'} fetchPriority={projectIndex===0?'high':'auto'}/><span className="project-open"><ArrowUpRight size={18}/></span></div>}
     <div className="project-info"><div className="project-title-row"><m.h2 layoutId={`title-${project.id}`}>{project.title}</m.h2>{!project.cover&&<ArrowUpRight size={19}/>}</div><p>{project.summary}</p><div className="tags">{project.tags.slice(0,4).map(tag=><span key={tag}>{tag}</span>)}</div></div>
    </m.div>
   </Link>
  </m.div></AnimatePresence>{projects.length>1&&<div className="project-pagination"><span>{(projectIndex%projects.length)+1} / {projects.length}</span><button aria-label={locale==='ru'?'Предыдущий проект':'Previous project'} onClick={()=>setProjectIndex((projectIndex-1+projects.length)%projects.length)}><ChevronLeft size={17}/></button><button aria-label={locale==='ru'?'Следующий проект':'Next project'} onClick={()=>setProjectIndex((projectIndex+1)%projects.length)}><ChevronRight size={17}/></button></div>}</div>;
 }
 if(w.type==='stack')return w.items.length?<div className={`stack-list ${w.size==='L'?'stack-expanded':''}`}>{w.items.map((item,index)=>{
  const slug=logoAliases[item.title.toLowerCase().replace(/[^a-z]/g,'')];
  return <div className="tech-item" key={`${item.title}-${index}`} title={item.title}><span className="tech-mark">{slug?<img src={`/icons/${slug}.svg`} alt="" width={26} height={26}/>:<Code2 size={24} strokeWidth={1.4}/>}</span><div><strong>{item.title}</strong>{item.detail&&<small>{item.detail}</small>}</div></div>;
 })}</div>:<div className="empty-state compact-empty"><Layers3 size={25} strokeWidth={1.2}/><p>{words.stackEmpty}</p></div>;
 if(w.type==='github'){
  if(!github||!['ok','stale'].includes(github.status))return <div className="github-empty"><Github size={27} strokeWidth={1.2}/><p>{github?.status==='loading'?(locale==='ru'?'Обновляется…':'Updating…'):github?.status==='error'?(locale==='ru'?'Временно недоступен':'Temporarily unavailable'):words.githubEmpty}</p></div>;
  const months=Array.from({length:6},(_,index)=>{const date=new Date();date.setUTCMonth(date.getUTCMonth()-5+index,1);return {date,count:github.repositories.filter(repo=>repo.updatedAt.slice(0,7)===date.toISOString().slice(0,7)).length};});
  return <div className="github-content"><div className="github-heading"><SafeLink href={`https://github.com/${github.username}`}>@{github.username}<ArrowUpRight size={13}/></SafeLink>{github.status==='stale'&&<small className="stale">{locale==='ru'?'Кеш':'Cached'}</small>}</div><div className="github-stats"><div><strong><AnimatedNumber value={github.repoCount}/></strong><span>{locale==='ru'?'Репозитории':'Repositories'}</span></div><div><strong><AnimatedNumber value={github.stars}/></strong><span>{locale==='ru'?'Звёзды*':'Stars*'}</span></div><div><strong><AnimatedNumber value={github.followers}/></strong><span>{locale==='ru'?'Подписчики':'Followers'}</span></div></div>
   {w.size!=='S'&&<div className="repo-activity"><div className="repo-bars" aria-label={locale==='ru'?'Месяцы обновления репозиториев из выборки':'Update months of sampled repositories'}>{months.map(({date,count})=><div key={date.toISOString()} title={`${date.toLocaleDateString(locale,{month:'short'})}: ${count}`}><span style={{height:`${Math.max(3,count*8)}px`}} data-active={count>0}/><small>{date.toLocaleDateString(locale,{month:'short'})}</small></div>)}</div><p>{locale==='ru'?'Обновления репозиториев из выборки':'Sampled repository updates'}</p></div>}
   {w.size==='L'&&<div className="repo-list">{github.repositories.slice(0,3).map(repo=><SafeLink href={repo.url} key={repo.name}>{repo.name}<span><Star size={11}/>{repo.stars}</span></SafeLink>)}</div>}
   <p className="github-source">{words.updated} {github.updatedAt?new Date(github.updatedAt).toLocaleDateString(locale):'—'} · GitHub API<br/>{locale==='ru'?`*${github.sampleSize} публичных репозиториев, максимум 100`:`*${github.sampleSize} public repositories, max. 100`}</p>
  </div>;
 }
 if(w.type==='clock')return <Clock timezone={w.timezone} hour12={w.hour12} locale={locale}/>;
 if(w.type==='contact')return <div className="contact-content"><div className="contact-caption"><Mail size={21} strokeWidth={1.3}/><h2>{locale==='ru'?'На связи':'Get in touch'}</h2></div><div className="contact-links">{p.links.map(link=><SafeLink key={link.label+link.url} href={link.url} className="pill-link">{link.label}<ArrowUpRight size={14}/></SafeLink>)}{p.showEmail&&p.email&&<><a className="pill-link" href={`mailto:${p.email}`}>{p.email}<ArrowRight size={14}/></a><button type="button" className="icon-button" aria-label={copied?words.copied:words.copy} onClick={async()=>{try{await navigator.clipboard.writeText(p.email);setCopied(true);setCopyError(false);setTimeout(()=>setCopied(false),2000);}catch{setCopyError(true);}}}>{copied?<Check size={16}/>:<Copy size={16}/>}</button></>}{!p.links.length&&!(p.showEmail&&p.email)&&<p className="muted small">{words.contactEmpty}</p>}{copyError&&<span role="status" className="small muted">{locale==='ru'?'Не удалось скопировать. Выделите email.':'Copy failed. Select the email.'}</span>}</div></div>;
 if(w.type==='experience')return w.items.length?<ol className="timeline">{w.items.map((item,index)=><li key={index}><span className="tiny muted">{item.date}</span><h3>{item.title}</h3><p>{item.detail}</p>{item.url&&<SafeLink href={item.url}><ArrowUpRight size={14}/></SafeLink>}</li>)}</ol>:<p className="empty-state">{words.empty}</p>;
 if(w.type==='status')return w.items.length?<div className="service-list">{w.items.map((item,index)=><div key={index}><span>{item.title}</span><span className={`service-status ${item.status}`}><i/>{words[item.status]}</span></div>)}</div>:<p className="empty-state">{words.empty}</p>;
 if(w.type==='music')return w.text?<div className="music-content"><div className="record-art"><Disc3 size={50} strokeWidth={.8}/><i/></div><div><Markdown text={w.text}/>{w.url&&<SafeLink href={w.url}>{locale==='ru'?'Слушать':'Listen'}<ArrowUpRight size={14}/></SafeLink>}</div></div>:<div className="empty-state"><Disc3 size={28} strokeWidth={1}/><p>{words.empty}</p></div>;
 return <div className="custom-content">{w.image&&<img src={w.image} width={600} height={360} alt={w.imageAlt} loading="lazy"/>}{w.text?<Markdown text={w.text}/>:!w.items.length&&<p className="empty-state">{words.empty}</p>}{w.url&&<SafeLink href={w.url} className="pill-link">{locale==='ru'?'Открыть':'Explore'}<ArrowUpRight size={14}/></SafeLink>}{w.items.map((item,index)=><div className="working-item" key={index}><span className="working-indicator"/><div><h3>{item.title}</h3><p>{item.detail}</p><small className="muted">{item.date}</small></div></div>)}</div>;
}
