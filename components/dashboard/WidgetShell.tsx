'use client';
import type {ReactNode} from 'react';
import {useEffect,useRef,useState} from 'react';
import {useAnimate} from 'motion/react';
import {GripHorizontal,ArrowUp,ArrowDown,Minus,Plus,Accessibility} from 'lucide-react';
import {widgetIcons} from '@/components/ui/Icon';
import {GlassSurface} from '@/components/ui/GlassSurface';
import type {Widget,Locale} from '@/lib/shared/schema';
import {registry} from '@/lib/shared/registry';
import {t} from '@/lib/shared/i18n';

export function WidgetShell({widget,locale,children,editing=false,onMove,onSize}:{widget:Widget;locale:Locale;children:ReactNode;editing?:boolean;onMove?:(direction:-1|1)=>void;onSize?:(direction:-1|1)=>void}){
 const Icon=widgetIcons[widget.type];
 const words=t(locale);
 const [controls,setControls]=useState(false);
 const [body,animate]=useAnimate<HTMLDivElement>();
 const tier=useRef('');
 useEffect(()=>{
  const element=body.current;
  if(!element||typeof ResizeObserver==='undefined')return;
  const observer=new ResizeObserver(([entry])=>{
   const next=`${entry.contentRect.width<240?'narrow':'wide'}-${entry.contentRect.height<140?'short':'tall'}`;
   if(tier.current&&tier.current!==next&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!element.closest('.glass-low,.motion-off'))void animate(element,{opacity:[.55,1],y:[3,0]},{duration:.16});
   tier.current=next;
  });
  observer.observe(element);
  return()=>observer.disconnect();
 },[body,animate]);
 return <GlassSurface as="article" optical={widget.type==='profile'} className={`widget widget-${widget.type} size-${widget.size} ${widget.title?'has-title':''}`} aria-label={widget.title||registry[widget.type][locale]} id={widget.type==='contact'?'contact':undefined}>
  <header className={`widget-label ${editing?'drag-handle':''}`}><span><Icon size={15} strokeWidth={1.6}/>{widget.title||registry[widget.type][locale]}</span>{editing&&<GripHorizontal size={19} aria-hidden="true"/>}</header>
  <div ref={body} className="widget-body">{children}</div>
  {editing&&<><button className="accessibility-toggle" aria-label={locale==='ru'?'Управление с клавиатуры':'Keyboard controls'} aria-expanded={controls} onClick={()=>setControls(!controls)}><Accessibility size={14}/></button><div className={`widget-tools ${controls?'open':''}`} aria-label={locale==='ru'?'Доступное управление':'Accessible controls'}>
   <button type="button" title={words.up} aria-label={`${words.up}: ${widget.title||registry[widget.type][locale]}`} onClick={()=>onMove?.(-1)}><ArrowUp size={14}/></button>
   <button type="button" title={words.down} aria-label={`${words.down}: ${widget.title||registry[widget.type][locale]}`} onClick={()=>onMove?.(1)}><ArrowDown size={14}/></button>
   <button type="button" aria-label={`${words.size} −`} onClick={()=>onSize?.(-1)}><Minus size={14}/></button>
   <button type="button" aria-label={`${words.size} +`} onClick={()=>onSize?.(1)}><Plus size={14}/></button>
  </div></>}
 </GlassSurface>;
}
