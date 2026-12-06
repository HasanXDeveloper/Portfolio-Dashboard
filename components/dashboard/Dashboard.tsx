'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {useEffect,useMemo,useRef,useState,type CSSProperties,type PointerEvent} from 'react';
import {LazyMotion,MotionConfig,LayoutGroup,AnimatePresence,m} from 'motion/react';
import {LayoutGrid,RotateCcw,Check,SlidersHorizontal,Folder,Mail,Github} from 'lucide-react';
import type {Content,Layouts,Locale,Widget,Project} from '@/lib/shared/schema';
import {normalizeLayouts,readLocalLayout,serializeLayout,LOCAL_LAYOUT_KEY,reorderLayout,type Breakpoint} from '@/lib/shared/layout';
import {visualLayouts} from '@/lib/shared/visual-layout';
import {spring} from '@/lib/shared/motion';
import {t} from '@/lib/shared/i18n';
import {Atmosphere} from '@/components/atmosphere/Atmosphere';
import {Magnetic} from '@/components/ui/Magnetic';
import {GlassSurface} from '@/components/ui/GlassSurface';
import {WidgetShell} from './WidgetShell';
import {Renderer,type GithubData} from '@/widgets/Renderer';
const features=()=>import('@/lib/shared/motion-features').then(module=>module.default);
const GridEditor=dynamic(()=>import('./GridEditor'),{ssr:false,loading:()=> <p className="muted" role="status">Загрузка редактора…</p>});
const ProjectDialog=dynamic(()=>import('./ProjectDialog'),{ssr:false});

export function Dashboard({content,publishedId,locale:initialLocale='ru',github,preview=false,demo=false}:{content:Content;publishedId:string;locale?:Locale;github?:GithubData|null;preview?:boolean;demo?:boolean}){
 const widgets=useMemo(()=>content.widgets.filter(w=>w.visible),[content.widgets]);
 const base=useMemo(()=>visualLayouts(content.layouts,widgets,{noCover:!content.projects.some(project=>project.published&&project.cover),githubOff:!content.settings.githubUsername}),[content.layouts,content.projects,content.settings.githubUsername,widgets]);
 const [locale,setLocale]=useState(initialLocale);
 const [editing,setEditing]=useState(false);
 const [layouts,setLayouts]=useState(base);
 const [bp,setBp]=useState<Breakpoint>('lg');
 const [notice,setNotice]=useState('');
 const [low,setLow]=useState(false);
 const [persisted,setPersisted]=useState(0);
 const [selected,setSelected]=useState<Project|null>(null);
 const [activeNav,setActiveNav]=useState('all');
 const [ready,setReady]=useState(false);
 const [intro,setIntro]=useState(true);
 useEffect(()=>{const timer=setTimeout(()=>setIntro(false),900);return()=>clearTimeout(timer);},[]);
 const press=useRef<{timer:ReturnType<typeof setTimeout>;x:number;y:number}|null>(null);
 const words=t(locale);
 const layoutId=`${publishedId}:visual-2`;
 useEffect(()=>{
  if(!preview)try{
   const result=readLocalLayout(localStorage.getItem(LOCAL_LAYOUT_KEY),layoutId,base,widgets);
   setLayouts(result.layouts);
   if(result.outdated)setNotice(words.newLayout);
  }catch{}
  setReady(true);
 },[layoutId,base,widgets,preview,words.newLayout]);
 useEffect(()=>{
  if(/Chrome|Chromium|Edg/.test(navigator.userAgent))document.documentElement.classList.add('svg-optics');
  else document.documentElement.classList.add('glass-css-fallback');
  const query=matchMedia('(max-width:699px)');
  const update=()=>setBp(window.innerWidth>=1100?'lg':query.matches?'sm':'md');
  update();window.addEventListener('resize',update);
  return()=>window.removeEventListener('resize',update);
 },[]);
 useEffect(()=>{const root=document.documentElement;root.lang=locale;},[locale]);
 useEffect(()=>()=>{if(press.current)clearTimeout(press.current.timer);},[]);
 function save(next:Layouts){
  const normalized=normalizeLayouts(next,widgets);setLayouts(normalized);
  if(!preview)try{localStorage.setItem(LOCAL_LAYOUT_KEY,serializeLayout(normalized,layoutId));setPersisted(value=>value+1);}catch{setNotice(locale==='ru'?'Браузер не разрешил сохранить сетку.':'Your browser could not save the layout.');}
 }
 function reset(){setPersisted(0);setLayouts(base);try{localStorage.removeItem(LOCAL_LAYOUT_KEY);}catch{}setNotice('');}
 function size(widget:Widget,direction:-1|1){const next=structuredClone(layouts);const item=next[bp].find(l=>l.i===widget.id);if(item){item.h=Math.max(2,Math.min(12,item.h+direction));save(next);}}
 function cancelPress(){if(press.current)clearTimeout(press.current.timer);press.current=null;}
 function longPress(event:PointerEvent){
  if(editing||event.pointerType!=='touch'||(event.target as HTMLElement).closest('a,button,input'))return;
  cancelPress();
  press.current={x:event.clientX,y:event.clientY,timer:setTimeout(()=>{setEditing(true);navigator.vibrate?.(12);press.current=null;},450)};
 }
 const render=(widget:Widget)=><WidgetShell widget={widget} locale={locale} editing={editing} onMove={direction=>save(reorderLayout(layouts,widget.id,direction,bp))} onSize={direction=>size(widget,direction)}><Renderer widget={widget} content={content} locale={locale} github={github} preview={preview} onProject={editing?undefined:setSelected}/></WidgetShell>;
 function language(){const next=locale==='ru'?'en':'ru';setLocale(next);const url=new URL(location.href);url.searchParams.set('lang',next);history.replaceState(null,'',url);}
 function navigate(target:string){setActiveNav(target);const behavior=low||!content.settings.motion||matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth';if(target==='all')window.scrollTo({top:0,behavior});else document.querySelector(`[data-widget-type="${target}"]`)?.scrollIntoView({behavior,block:'center'});}
 return <LazyMotion features={features}><MotionConfig reducedMotion={content.settings.motion&&!low?'user':'always'} transition={spring}><LayoutGroup id="dashboard">
  <div data-ready={ready} className={`site visual-dashboard accent-${content.settings.accent} glass-${low?'low':content.settings.glass} density-${content.settings.density} ${editing?'is-editing':''} ${intro?'intro-active':''} ${!content.settings.motion||low?'motion-off':''}`}>
   <Atmosphere settings={content.settings.background} accent={content.settings.accent} paused={editing||!content.settings.motion} light={low||content.settings.glass==='low'||!content.settings.motion}/>
   <a className="skip-link" href="#dashboard">{locale==='ru'?'Перейти к содержимому':'Skip to content'}</a>
   <header className="site-header"><Link className="brand" href={`/?lang=${locale}`} title={locale==='ru'?'Главная':'Home'}><span className="brand-monogram" aria-hidden="true">{content.profile.name?.trim().slice(0,1)||'p'}<i/></span><span>{content.profile.name||'Portfolio'}</span></Link><div className="header-actions"><m.button whileTap={{scale:.88}} className="language-button" onClick={language} aria-label={locale==='ru'?'RU — Switch to English':'EN — Переключить на русский'}><AnimatePresence mode="popLayout" initial={false}><m.span key={locale} initial={{opacity:0,y:8,rotateX:-65}} animate={{opacity:1,y:0,rotateX:0}} exit={{opacity:0,y:-8,rotateX:65}} transition={{type:'spring',stiffness:350,damping:25}}>{locale.toUpperCase()}</m.span></AnimatePresence></m.button><Magnetic><GlassSurface variant="button" className="header-surface" optical><m.button whileTap={{scale:.96}} className="header-button icon-button" aria-label={editing?words.done:words.customize} aria-pressed={editing} onClick={()=>setEditing(!editing)}>{editing?<Check size={18}/>:<LayoutGrid size={18}/>}</m.button></GlassSurface></Magnetic></div></header>
   {(preview||demo)&&<div className="preview-banner">{preview?words.preview:locale==='ru'?'Демонстрационные данные':'Demonstration content'}{preview&&<Link href="/admin">← {locale==='ru'?'В редактор':'Back to editor'}</Link>}</div>}
   <main id="dashboard" onPointerDown={longPress} onPointerUp={cancelPress} onPointerCancel={cancelPress} onPointerMove={event=>{if(press.current&&Math.hypot(event.clientX-press.current.x,event.clientY-press.current.y)>8)cancelPress();}} onContextMenu={event=>{if(editing||press.current)event.preventDefault();}}>
    {editing?<GridEditor layouts={layouts} widgets={widgets} onChange={save} breakpoint={bp} renderWidget={render}/>:<div className="bento-grid">{widgets.map((widget,index)=>{
     const style:Record<string,string|number>={};
     for(const b of ['lg','md','sm'] as const){const item=layouts[b].find(l=>l.i===widget.id);if(item){style[`--${b}-x`]=item.x+1;style[`--${b}-y`]=item.y+1;style[`--${b}-w`]=item.w;style[`--${b}-h`]=item.h;}}
     return <div key={widget.id} className="bento-cell" data-widget-type={widget.type} style={style as CSSProperties}><m.div className="widget-motion" initial={false} animate={{opacity:1,y:0}} transition={{...spring,delay:Math.min(index*.035,.16)}}>{render(widget)}</m.div></div>;
    })}</div>}
   </main>
   <footer className="site-footer"><span>© {new Date().getFullYear()} {content.profile.name||'Portfolio'}</span><button className="effects-button" onClick={()=>setLow(!low)} aria-pressed={low}><SlidersHorizontal size={13}/>{locale==='ru'?'Меньше эффектов':'Low effects'}</button><a href="/admin">{locale==='ru'?'Владельцу':'Owner'}</a></footer>
   <div className="floating-controls"><AnimatePresence mode="wait">{editing?<m.div key="edit" className="floating-toolbar-wrap" initial={{opacity:0,y:12,scale:.96}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:12,scale:.96}}><GlassSurface variant="toolbar" className="edit-toolbar" optical><m.span key={persisted} className="edit-indicator" initial={{y:4,opacity:.5}} animate={{y:0,opacity:1}}><span className="save-mark">{persisted?<Check size={12}/>:<i/>}</span>{persisted?(locale==='ru'?'Сохранено':'Saved'):(locale==='ru'?'Ваша сетка':'Your layout')}</m.span><button className="icon-button" onClick={reset} aria-label={words.reset}><RotateCcw size={17}/></button><button className="button primary" onClick={()=>setEditing(false)} aria-label={words.done}><Check size={17}/>{words.done}</button></GlassSurface></m.div>:<m.div key="nav" initial={false} animate={{opacity:1,y:0}} exit={{opacity:0,y:12}}><GlassSurface as="nav" variant="toolbar" className="floating-nav" aria-label={locale==='ru'?'Навигация по портфолио':'Portfolio navigation'} optical>{[{id:'all',label:locale==='ru'?'Все виджеты':'All widgets',Icon:LayoutGrid},{id:'projects',label:words.projects,Icon:Folder},{id:'github',label:'GitHub',Icon:Github},{id:'contact',label:words.contact,Icon:Mail}].filter(({id})=>id==='all'||widgets.some(widget=>widget.type===id)).map(({id,label,Icon})=><m.button whileHover={{y:-3,scale:1.12}} whileTap={{scale:.9}} key={id} onClick={()=>navigate(id)} aria-label={label} aria-pressed={activeNav===id}>{activeNav===id&&<m.span layoutId="nav-pill" className="nav-pill"/>}<Icon size={20} strokeWidth={1.6}/><span className="dock-tooltip" aria-hidden="true">{label}</span></m.button>)}</GlassSurface></m.div>}</AnimatePresence></div>
   <AnimatePresence>{notice&&ready&&<m.div className="notice-toast" role="status" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:8}}><GlassSurface variant="panel">{notice}<button onClick={()=>setNotice('')} aria-label={locale==='ru'?'Закрыть уведомление':'Dismiss notification'}>×</button></GlassSurface></m.div>}</AnimatePresence>
   <AnimatePresence>{selected&&<ProjectDialog key={selected.id} project={selected} locale={locale} preview={preview} onClose={()=>setSelected(null)}/>}</AnimatePresence>
  </div>
 </LayoutGroup></MotionConfig></LazyMotion>;
}
