'use client';
import {useContext,useState} from 'react';
import {AnimatePresence,m} from 'motion/react';
import type {Widget,Locale} from '@/lib/shared/schema';
import {Layers3} from 'lucide-react';
import {GlassContext} from '@/components/ui/GlassSurface';
import {CardEmpty} from '@/components/dashboard/CardEmpty';
import {t} from '@/lib/shared/i18n';

const logos:Record<string,string>={react:'react',reactjs:'react',typescript:'typescript',ts:'typescript',javascript:'javascript',js:'javascript',nextjs:'nextdotjs',next:'nextdotjs',nodejs:'nodedotjs',node:'nodedotjs',python:'python',postgresql:'postgresql',postgres:'postgresql',docker:'docker',git:'git',linux:'linux',figma:'figma',go:'go',golang:'go',rust:'rust'};

export function TechStack({widget,locale}:{widget:Widget;locale:Locale}){
 const {motion}=useContext(GlassContext);
 const [selected,setSelected]=useState('all');
 const categories=[...new Set(widget.items.map(item=>item.detail).filter(Boolean))];
 const active=categories.includes(selected)?selected:'all';
 const large=widget.size==='L';
 const filtered=large&&active!=='all'?widget.items.filter(item=>item.detail===active):widget.items;
 const items=filtered.slice(0,widget.size==='S'?4:widget.size==='M'?6:18);
 if(!items.length)return <CardEmpty icon={Layers3}>{t(locale).stackEmpty}</CardEmpty>;
 return <div className={`stack-composition ${large?'stack-interactive':''}`}>
  {large&&categories.length>0&&<div className="stack-filters" aria-label={locale==='ru'?'Категории технологий':'Technology categories'}>{['all',...categories].map(category=><button key={category} aria-pressed={active===category} onClick={()=>setSelected(category)}>{active===category&&<m.span layoutId={motion?`stack-filter-${widget.id}`:undefined} className="stack-filter-indicator"/>}<span>{category==='all'?(locale==='ru'?'Все':'All'):category}</span></button>)}</div>}
  <div className={`stack-list ${large?'stack-expanded':''}`}><AnimatePresence initial={false} mode="popLayout">{items.map(item=>{
   const logo=logos[item.title.toLowerCase().replace(/[^a-z]/g,'')];
   const content=<><span className="tech-mark">{logo?<img src={`/icons/${logo}.svg`} alt="" width={26} height={26}/>:<span className="tech-initial" aria-hidden="true">{item.title.slice(0,2)}</span>}</span><strong>{item.title}</strong>{large&&item.detail&&<small>{item.detail}</small>}</>;
   return <m.div layout={motion?'position':false} className="tech-item" key={`${item.title}-${widget.items.indexOf(item)}`} title={item.title} initial={false} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:.18}}>{item.url?<a href={item.url} target="_blank" rel="noopener noreferrer" className="tech-link">{content}</a>:content}</m.div>;
  })}</AnimatePresence></div>
 </div>;
}
