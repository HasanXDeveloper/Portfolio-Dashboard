import Link from 'next/link';
import {ArrowLeft,ArrowUpRight,Github} from 'lucide-react';
import {Markdown,SafeLink} from '@/widgets/Renderer';
import type {Project,Locale} from '@/lib/shared/schema';
import {t} from '@/lib/shared/i18n';
export function ProjectDetail({project:p,locale,preview=false}:{project:Project;locale:Locale;preview?:boolean}){const words=t(locale);return <main className="project-page">
 {preview&&<div className="preview-banner">{words.preview}<Link href="/admin">В редактор</Link></div>}
 <Link href={preview?'/admin/preview':`/?lang=${locale}`} className="back-link"><ArrowLeft size={16}/>{words.back}</Link>
 <div className="eyebrow">{words.projects} / {p.date||p.status}</div><h1>{p.title}</h1><p className="summary">{p.summary}</p>
 <div className="tags">{p.tags.map(tag=><span key={tag}>{tag}</span>)}</div>
 {p.cover&&<img src={p.cover} alt={p.coverAlt||p.title} width={1200} height={600} className="project-cover" fetchPriority="high"/>}
 <Markdown text={p.body}/>
 {p.gallery.length>0&&<div className="project-gallery">{p.gallery.map((image,index)=><figure key={`${image.src}-${index}`}><img src={image.src} alt={image.alt} width={900} height={600} loading="lazy"/>{image.alt&&<figcaption>{image.alt}</figcaption>}</figure>)}</div>}
 <div className="project-links">{p.url&&<SafeLink href={p.url} className="button primary">{words.visit}<ArrowUpRight size={16}/></SafeLink>}{p.github&&<SafeLink href={p.github} className="button"><Github size={16}/>{words.code}</SafeLink>}</div>
 </main>;}
