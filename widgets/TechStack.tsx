'use client';
import {useState} from 'react';
import {AnimatePresence,m} from 'motion/react';
import {Code2,Layers3} from 'lucide-react';
import type {Widget,Locale} from '@/lib/shared/schema';
import {t} from '@/lib/shared/i18n';

const logos:Record<string,string>={react:'react',reactjs:'react',typescript:'typescript',ts:'typescript',javascript:'javascript',js:'javascript',nextjs:'nextdotjs',next:'nextdotjs',nodejs:'nodedotjs',node:'nodedotjs',python:'python',postgresql:'postgresql',postgres:'postgresql',docker:'docker',git:'git',linux:'linux',figma:'figma',go:'go',golang:'go',rust:'rust'};

export function TechStack({widget,locale}:{widget:Widget;locale:Locale}){
 const [selected,setSelected]=useState('all');
 const categories=[...new Set(widget.items.map(item=>item.detail).filter(Boolean))];
 const active=categories.includes(selected)?selected:'all';
 const large=widget.size==='L';
 const items=large&&active!=='all'?widget.items.filter(item=>item.detail===active):widget.items;
 if(!items.length)return <div className="empty-state compact-empty"><Layers3 size={25} strokeWidth={1.2}/><p>{t(locale).stackEmpty}</p></div>;
 return <div className={`stack-composition ${large?'stack-interactive':''}`}>
  {large&&categories.length>0&&<div className="stack-filters" aria-label={locale==='ru'?'Категории технологий':'Technology categories'}>{['all',...categories].map(category=><button key={category} aria-pressed={active===category} onClick={()=>setSelected(category)}>{active===category&&<m.span layoutId={`stack-filter-${widget.id}`} className="stack-filter-indicator"/>}<span>{category==='all'?(locale==='ru'?'Все':'All'):category}</span></button>)}</div>}
  <div className={`stack-list ${large?'stack-expanded':''}`}><AnimatePresence initial={false} mode="popLayout">{items.map(item=>{
   const logo=logos[item.title.toLowerCase().replace(/[^a-z]/g,'')];
   const content=<><span className="tech-mark">{logo?<img src={`/icons/${logo}.svg`} alt="" width={26} height={26}/>:<Code2 size={24} strokeWidth={1.4}/>}</span><strong>{item.title}</strong>{large&&item.detail&&<small>{item.detail}</small>}</>;
   return <m.div layout="position" className="tech-item" key={`${item.title}-${widget.items.indexOf(item)}`} title={item.title} whileHover={{y:-3,scale:1.04}} whileTap={{scale:.94}} initial={{opacity:0,y:5}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:.18}}>{item.url?<a href={item.url} target="_blank" rel="noopener noreferrer" className="tech-link">{content}</a>:content}</m.div>;
  })}</AnimatePresence></div>
 </div>;
}
