'use client';
import {useState} from 'react';
import Link from 'next/link';
import {m} from 'motion/react';
import {ArrowUpRight,ChevronLeft,ChevronRight,FolderOpen} from 'lucide-react';
import {CardEmpty} from '@/components/dashboard/CardEmpty';
import type {Project,Locale,Widget} from '@/lib/shared/schema';
export function Projects({projects:input,size,locale,preview,onProject}:{projects:Project[];size:Widget['size'];locale:Locale;preview:boolean;onProject?:(project:Project,trigger:HTMLAnchorElement)=>void}){
 const [index,setIndex]=useState(0);
 const projects=input.filter(project=>project.published).sort((a,b)=>Number(b.featured)-Number(a.featured));
 const project=projects[index%Math.max(1,projects.length)];
 if(!project)return <CardEmpty icon={FolderOpen}>{locale==='ru'?'Нет опубликованных проектов':'No published projects'}</CardEmpty>;
 const status={active:locale==='ru'?'В разработке':'In progress',completed:locale==='ru'?'Завершён':'Completed',archived:locale==='ru'?'Архив':'Archived'}[project.status];
 return <div className={`projects-content ${project.cover?'with-cover':'without-cover'}`}>
  <Link className="project-preview" href={`${preview?'/admin/preview':''}/projects/${project.slug}?lang=${locale}`} onClick={event=>{if(onProject&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey){event.preventDefault();onProject(project,event.currentTarget);}}}>
   <m.div className="project-inner" layoutId={`project-${project.id}`}>
    {project.cover&&<div className="project-art"><m.img layoutId={`cover-${project.id}`} src={project.cover} width={800} height={500} alt={project.coverAlt||project.title} loading="lazy"/></div>}
    <div className="project-info"><span className="project-status">{status}</span><ArrowUpRight className="project-open-icon" size={16} aria-hidden="true"/><m.h2 layoutId={`title-${project.id}`}>{project.title}</m.h2>{size!=='S'&&<p>{project.summary}</p>}{size==='L'&&<div className="tags">{project.tags.slice(0,5).map(tag=><span key={tag}>{tag}</span>)}</div>}</div>
   </m.div>
  </Link>
  {projects.length>1&&<div className="project-pagination"><span>{index%projects.length+1} / {projects.length}</span><button aria-label={locale==='ru'?'Предыдущий проект':'Previous project'} onClick={()=>setIndex((index-1+projects.length)%projects.length)}><ChevronLeft size={14}/></button><button aria-label={locale==='ru'?'Следующий проект':'Next project'} onClick={()=>setIndex((index+1)%projects.length)}><ChevronRight size={14}/></button></div>}
 </div>;
}
