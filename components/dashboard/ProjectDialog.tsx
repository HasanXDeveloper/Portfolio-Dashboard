'use client';
import {useEffect,useRef} from 'react';
import Link from 'next/link';
import {m} from 'motion/react';
import {X,ArrowUpRight} from 'lucide-react';
import {GlassSurface} from '@/components/ui/GlassSurface';
import {Markdown,SafeLink} from '@/widgets/Renderer';
import {spring} from '@/lib/shared/motion';
import type {Project,Locale} from '@/lib/shared/schema';

export default function ProjectDialog({project,locale,preview,animated,trigger,fallbackId,onClose}:{
 project:Project;locale:Locale;preview:boolean;animated:boolean;trigger:HTMLAnchorElement;fallbackId:string;onClose:()=>void;
}){
 const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{
  const overflow = document.body.style.overflow;
  const dialog = ref.current;
  dialog?.showModal();
  dialog?.querySelector<HTMLButtonElement>('button')?.focus();
  document.body.style.overflow='hidden';
  return ()=>{
   dialog?.close();
   document.body.style.overflow=overflow;
   requestAnimationFrame(()=>{
    if (trigger.isConnected) {
     trigger.focus({preventScroll:true});
     return;
    }
    const card = document.getElementById(fallbackId);
    const link = card?.querySelector<HTMLAnchorElement>('.project-preview');
    const target = link?.href === trigger.href ? link : card;
    target?.focus({preventScroll:true});
   });
  };
 },[trigger,fallbackId]);
 return <dialog ref={ref} className="project-dialog" aria-labelledby="project-title" onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
  <m.div layoutId={animated?`project-${project.id}`:undefined} transition={animated?{...spring,opacity:{duration:.18}}:{duration:0}} initial={animated?{opacity:.75,y:9}:false} animate={{opacity:1,y:0}} exit={animated?{opacity:0,y:7}:undefined}>
   <GlassSurface variant="panel" className="project-dialog-surface">
    <div className="dialog-actions"><Link href={`${preview?'/admin/preview':''}/projects/${project.slug}?lang=${locale}`} className="pill-link">{locale==='ru'?'Открыть страницу':'Open page'}<ArrowUpRight size={14}/></Link><button className="icon-button" onClick={onClose} aria-label={locale==='ru'?'Закрыть проект':'Close project'}><X size={20}/></button></div>
    {project.cover&&<m.img layoutId={animated?`cover-${project.id}`:undefined} src={project.cover} width={1100} height={550} alt={project.coverAlt||project.title} className="dialog-cover"/>}
    <div className="dialog-heading"><span className="project-status">{project.date||project.status}</span><m.h2 id="project-title" layoutId={animated?`title-${project.id}`:undefined}>{project.title}</m.h2><p>{project.summary}</p><div className="tags">{project.tags.map(tag=><span key={tag}>{tag}</span>)}</div></div>
    <Markdown text={project.body}/>
    {project.gallery.length>0&&<div className="dialog-gallery">{project.gallery.map((image,index)=><figure key={`${image.src}-${index}`}><img src={image.src} alt={image.alt} width={800} height={500} loading="lazy"/>{image.alt&&<figcaption>{image.alt}</figcaption>}</figure>)}</div>}
    <div className="dialog-links">{project.url&&<SafeLink className="button primary" href={project.url}>{locale==='ru'?'Открыть сайт':'Visit site'}<ArrowUpRight size={15}/></SafeLink>}{project.github&&<SafeLink className="button" href={project.github}>GitHub<ArrowUpRight size={15}/></SafeLink>}</div>
   </GlassSurface>
  </m.div>
 </dialog>;
}
