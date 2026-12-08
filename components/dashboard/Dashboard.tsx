'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {useEffect,useMemo,useState,useSyncExternalStore} from 'react';
import {Globe2, LockKeyhole, PanelsTopLeft} from 'lucide-react';
import {LazyMotion,MotionConfig,LayoutGroup,AnimatePresence} from 'motion/react';
import type {Content,Layouts,Locale,Widget,Project,LayoutItem} from '@/lib/shared/schema';
import {readLocalLayout,serializeLayout,LOCAL_LAYOUT_KEY,reorderLayout,type Breakpoint} from '@/lib/shared/layout';
import {visualLayouts} from '@/lib/shared/visual-layout';
import {weatherWidget,type WeatherResult} from '@/lib/shared/weather';
import {presetLayouts,sizeFor,widgetPresets} from '@/lib/shared/widget-presets';
import {Atmosphere} from '@/components/atmosphere/Atmosphere';
import {GlassContext} from '@/components/ui/GlassSurface';
import {WidgetShell} from './WidgetShell';
import GridEditor from './GridEditor';
import {Renderer,type GithubData} from '@/widgets/Renderer';
const features=()=>import('@/lib/shared/motion-features').then(module=>module.default);
const ProjectDialog=dynamic(()=>import('./ProjectDialog'),{ssr:false});
const reducedMotionQuery = '(prefers-reduced-motion: reduce)';
function subscribeToMotionPreference(update: () => void) {
 const query = window.matchMedia(reducedMotionQuery);
 query.addEventListener('change', update);
 return () => query.removeEventListener('change', update);
}
const readMotionPreference = () => window.matchMedia(reducedMotionQuery).matches;
const readServerMotionPreference = () => false;

export function Dashboard({content,publishedId,locale:initialLocale='ru',github,preview=false,demo=false,weather}:{content:Content;publishedId:string;locale?:Locale;github?:GithubData|null;preview?:boolean;demo?:boolean;weather?:Record<string,WeatherResult>}){
 const widgets=useMemo(()=>content.widgets.filter(widget=>widget.visible).map(weatherWidget),[content.widgets]);
 const base=useMemo(()=>visualLayouts(content.layouts,widgets),[content.layouts,widgets]);
 const [locale,setLocale]=useState(initialLocale),[layouts,setLayouts]=useState(base),[bp,setBp]=useState<Breakpoint>('lg');
 const [ready,setReady]=useState(false),[gesture,setGesture]=useState(false),[selected,setSelected]=useState<{project:Project;trigger:HTMLAnchorElement;fallbackId:string}|null>(null),[error,setError]=useState('');
 const prefersReducedMotion=useSyncExternalStore(subscribeToMotionPreference,readMotionPreference,readServerMotionPreference);
 const motionEnabled=content.settings.motion&&!prefersReducedMotion;
 const layoutId=`${publishedId}:visual-2`;
 useEffect(()=>{
  if(!preview)try{const result=readLocalLayout(localStorage.getItem(LOCAL_LAYOUT_KEY),layoutId,base,widgets);setLayouts(presetLayouts(result.layouts,widgets));}catch{}
  setReady(true);
 },[layoutId,base,widgets,preview]);
 useEffect(()=>{const update=()=>setBp(innerWidth>=1100?'lg':innerWidth>=700?'md':'sm');update();addEventListener('resize',update);return()=>removeEventListener('resize',update);},[]);
 useEffect(()=>{document.documentElement.lang=locale;},[locale]);
 function save(next:Layouts){const normalized=presetLayouts(next,widgets);setLayouts(normalized);if(!preview)try{localStorage.setItem(LOCAL_LAYOUT_KEY,serializeLayout(normalized,layoutId));setError('');}catch{setError(locale==='ru'?'Не удалось сохранить расположение в браузере.':'Could not save your layout in this browser.');}}
 function language(){const next=locale==='ru'?'en':'ru';setLocale(next);const url=new URL(location.href);url.searchParams.set('lang',next);history.replaceState(null,'',url);}
 const navigation = [
  {widget:widgets.find(widget=>widget.type==='projects'),text:locale==='ru'?'Проекты':'Projects'},
  {widget:widgets.find(widget=>widget.type==='spotify'),text:locale==='ru'?'Музыка':'Music'},
  {widget:widgets.find(widget=>widget.type==='contact'),text:locale==='ru'?'Контакты':'Contact'},
 ];
 function render(widget:Widget,item?:LayoutItem){const sized={...widget,size:sizeFor(widget,item,bp)};return <WidgetShell widget={sized} locale={locale}><Renderer widget={sized} content={content} locale={locale} github={github} weather={weather?.[widget.id]} preview={preview} onProject={gesture?undefined:(project,trigger)=>setSelected({project,trigger,fallbackId:`widget-${widget.id}`})}/></WidgetShell>;}
 return <LazyMotion features={features}><MotionConfig reducedMotion={motionEnabled?'user':'always'} transition={{duration:motionEnabled ? 0.18 : 0}}><LayoutGroup id="dashboard"><GlassContext.Provider value={{disabled:gesture||content.settings.glass==='low',level:content.settings.glass,motion:motionEnabled}}>
  <div onPointerDownCapture={event=>{event.currentTarget.dataset.inputMode='pointer';}} onKeyDownCapture={event=>{event.currentTarget.dataset.inputMode='keyboard';}} data-ready={ready} data-motion={motionEnabled} className={`site calm-dashboard density-${content.settings.density} glass-${content.settings.glass} accent-${content.settings.accent} ${gesture?'is-manipulating':''}`}>
   <Atmosphere settings={content.settings.background}/>
   <a className="skip-link" href="#dashboard">{locale==='ru'?'Перейти к содержимому':'Skip to content'}</a>
   <header className="site-header">
    <Link className="brand dashboard-brand" href={`${preview?'/admin/preview':'/'}?lang=${locale}`} aria-label={locale==='ru'?'Главная':'Home'}>
     <span className="brand-icon"><PanelsTopLeft size={17} strokeWidth={1.65} aria-hidden="true"/></span>
     {content.profile.name&&<span className="brand-name">{content.profile.name}</span>}
    </Link>
    <div className="header-actions">
     <nav className="header-nav" aria-label={locale==='ru'?'Разделы портфолио':'Portfolio sections'}>
      {navigation.map(({widget,text})=>widget&&<a href={widget.type==='contact'?'#contact':`#widget-${widget.id}`} key={widget.id}>{text}</a>)}
     </nav>
     <button type="button" className="language-button dashboard-language" aria-label={locale==='ru'?'RU — Switch to English':'EN — Переключить на русский'} onClick={language}><Globe2 size={14} strokeWidth={1.65} aria-hidden="true"/>{locale.toUpperCase()}</button>
    </div>
   </header>
   {(preview||demo)&&<div className="preview-banner">{preview?(locale==='ru'?'Предпросмотр черновика':'Draft preview'):(locale==='ru'?'Демонстрационные данные':'Demonstration content')}{preview&&<Link href="/admin">← {locale==='ru'?'В редактор':'Back to editor'}</Link>}</div>}
   <p className="sr-only" id="layout-help">{locale==='ru'?'Зажмите карточку и переместите. Тяните за правый нижний угол для выбора размера. С клавиатуры: Alt и стрелки вверх/вниз — перемещение, Alt плюс или минус — размер, Alt Home — исходный вид.':'Hold and drag a card. Drag its bottom-right corner to choose a size. Keyboard: Alt Up/Down moves, Alt plus/minus resizes, Alt Home resets.'}</p>
   <main id="dashboard" onKeyDown={event=>{
    if(!event.altKey)return;
    if(event.key==='Home'){event.preventDefault();save(base);return;}
    const article=(event.target as Element).closest<HTMLElement>('[data-widget-id]');const widget=widgets.find(widget=>widget.id===article?.dataset.widgetId);if(!widget)return;
    if(event.key==='ArrowUp'||event.key==='ArrowDown'){event.preventDefault();save(reorderLayout(layouts,widget.id,event.key==='ArrowUp'?-1:1,bp));}
    if(['+','=','-'].includes(event.key)){event.preventDefault();const next=structuredClone(layouts),item=next[bp].find(item=>item.i===widget.id)!;const presets=widgetPresets(widget.type,bp),index=presets.findIndex(preset=>preset.size===sizeFor(widget,item,bp));Object.assign(item,presets[Math.max(0,Math.min(presets.length-1,index+(event.key==='-'?-1:1)))]);save(next);}
   }}><GridEditor layouts={layouts} widgets={widgets} breakpoint={bp} onChange={save} renderWidget={render} onGesture={setGesture}/></main>
   <footer className="site-footer"><span>© {new Date().getFullYear()} {content.profile.name||'Portfolio'}</span><a className="owner-entry" href="/admin"><LockKeyhole size={13} strokeWidth={1.65} aria-hidden="true"/>{locale==='ru'?'Панель владельца':'Owner panel'}</a></footer>
   {error&&<p className="save-error" role="status">{error}</p>}
   <AnimatePresence>{selected&&<ProjectDialog key={selected.project.id} project={selected.project} trigger={selected.trigger} fallbackId={selected.fallbackId} locale={locale} preview={preview} animated={motionEnabled} onClose={()=>setSelected(null)}/>}</AnimatePresence>
  </div>
 </GlassContext.Provider></LayoutGroup></MotionConfig></LazyMotion>;
}
