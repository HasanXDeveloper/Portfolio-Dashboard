'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {useEffect,useState,type CSSProperties} from 'react';
import {LayoutGrid,RotateCcw,Check,ArrowUpRight,SlidersHorizontal} from 'lucide-react';
import {MotionConfig,motion} from 'motion/react';
import type {Content,Layouts,Locale,Widget} from '@/lib/shared/schema';
import {normalizeLayouts,readLocalLayout,serializeLayout,LOCAL_LAYOUT_KEY,reorderLayout,type Breakpoint} from '@/lib/shared/layout';
import {t} from '@/lib/shared/i18n';
import {WidgetShell} from './WidgetShell';
import {Renderer,type GithubData} from '@/widgets/Renderer';
const GridEditor=dynamic(()=>import('./GridEditor'),{ssr:false,loading:()=> <p className="muted" role="status">Загрузка редактора…</p>});
export function Dashboard({content,publishedId,locale:initialLocale='ru',github,preview=false,demo=false}:{content:Content;publishedId:string;locale?:Locale;github?:GithubData|null;preview?:boolean;demo?:boolean}){
 const [locale,setLocale]=useState(initialLocale);const [editing,setEditing]=useState(false);const [layouts,setLayouts]=useState(()=>normalizeLayouts(content.layouts,content.widgets));const [bp,setBp]=useState<Breakpoint>('lg');const [notice,setNotice]=useState('');const [low,setLow]=useState(false); const words=t(locale);
 const widgets=content.widgets.filter(w=>w.visible);
 useEffect(()=>{if(preview)return;try{const result=readLocalLayout(localStorage.getItem(LOCAL_LAYOUT_KEY),publishedId,content.layouts,widgets);setLayouts(result.layouts);if(result.outdated)setNotice(t(initialLocale).newLayout);}catch{}},[publishedId,content,initialLocale,preview]); // eslint-disable-line react-hooks/exhaustive-deps
 useEffect(()=>{const update=()=>setBp(window.innerWidth>=1100?'lg':window.innerWidth>=700?'md':'sm');update();window.addEventListener('resize',update);return()=>window.removeEventListener('resize',update);},[]);
 function save(next:Layouts){const normalized=normalizeLayouts(next,widgets);setLayouts(normalized);if(!preview)try{localStorage.setItem(LOCAL_LAYOUT_KEY,serializeLayout(normalized,publishedId));}catch{setNotice(locale==='ru'?'Браузер не разрешил сохранить сетку.':'Your browser could not save the layout.');}}
 function reset(){setLayouts(normalizeLayouts(content.layouts,widgets));try{localStorage.removeItem(LOCAL_LAYOUT_KEY);}catch{}setNotice('');}
 function size(w:Widget,d:-1|1){const next=structuredClone(layouts);const l=next[bp].find(l=>l.i===w.id);if(l){l.h=Math.max(2,Math.min(12,l.h+d));save(next);}}
 const render=(w:Widget)=><WidgetShell widget={w} locale={locale} editing={editing} onMove={d=>save(reorderLayout(layouts,w.id,d,bp))} onSize={d=>size(w,d)}><Renderer widget={w} content={content} locale={locale} github={github} preview={preview}/></WidgetShell>;
 const toggleLanguage=()=>{const next=locale==='ru'?'en':'ru';setLocale(next);document.documentElement.lang=next;const url=new URL(location.href);url.searchParams.set('lang',next);history.replaceState(null,'',url);};
 return <MotionConfig reducedMotion={content.settings.motion?'user':'always'}><div className={`site accent-${content.settings.accent} glass-${low?'low':content.settings.glass} density-${content.settings.density} ${editing?'is-editing':''}`}>
  <a className="skip-link" href="#dashboard">{locale==='ru'?'Перейти к содержимому':'Skip to content'}</a>
  <header className="site-header"><Link className="brand" href={`/?lang=${locale}`} aria-label={locale==='ru'?'Главная':'Home'}><span className="brand-mark">p<ArrowUpRight size={17}/></span><span>{content.profile.name||'portfolio'}<small>PERSONAL SPACE</small></span></Link><nav aria-label={locale==='ru'?'Основная навигация':'Main navigation'}><button className="language-button" onClick={toggleLanguage} aria-label={locale==='ru'?'Switch to English':'Переключить на русский'}><span className={locale==='ru'?'selected':''}>RU</span><i>/</i><span className={locale==='en'?'selected':''}>EN</span></button><button className={`header-button ${editing?'active':''}`} aria-pressed={editing} aria-label={editing?words.done:words.customize} onClick={()=>setEditing(!editing)}>{editing?<Check size={16}/>:<LayoutGrid size={16}/>}<span>{editing?words.done:words.customize}</span></button><a className="header-contact" href="#contact">{words.contact}<ArrowUpRight size={16}/></a></nav></header>
  {(preview||demo)&&<div className="preview-banner">{preview?words.preview:locale==='ru'?'Демонстрация дизайна · Все данные — примеры':'Design preview · All content is illustrative'}{preview&&<Link href="/admin">← {locale==='ru'?'В редактор':'Back to editor'}</Link>}</div>}
  <main id="dashboard"><div className="section-heading"><div className="eyebrow"><span className="tiny-dot"/> {locale==='ru'?'ЦИФРОВОЕ ПРОСТРАНСТВО':'DIGITAL SPACE'}</div><span className="small muted">{locale==='ru'?'Идеи. Код. Детали.':'Ideas. Code. Details.'}</span></div>
  {editing&&<div className="customize-bar" role="status"><p>{words.local}<span className="desktop-hint"> · {locale==='ru'?'Тяните за ручку или используйте кнопки':'Drag the handle or use the controls'}</span></p><button className="button subtle" onClick={reset}><RotateCcw size={14}/>{words.reset}</button></div>}{notice&&<p className="notice" role="status">{notice}</p>}
  {editing?<GridEditor layouts={layouts} widgets={widgets} onChange={save} breakpoint={bp} renderWidget={render}/>:<motion.div className="bento-grid" initial={false}>{widgets.map(w=>{const style:Record<string,string|number>={};for(const b of ['lg','md','sm'] as const){const l=layouts[b].find(l=>l.i===w.id);if(l){style[`--${b}-x`]=l.x+1;style[`--${b}-y`]=l.y+1;style[`--${b}-w`]=l.w;style[`--${b}-h`]=l.h;}}return <div key={w.id} className="bento-cell" style={style as CSSProperties}>{render(w)}</div>;})}</motion.div>}
  </main><footer className="site-footer"><span>© {new Date().getFullYear()} {content.profile.name||'Portfolio'}<span className="footer-separator">/</span>{words.footer}</span><div><button className="effects-button" onClick={()=>setLow(!low)} aria-pressed={low}><SlidersHorizontal size={13}/>{locale==='ru'?'Меньше эффектов':'Low effects'}</button><a href="/admin" className="owner-link">{locale==='ru'?'Владельцу':'Owner'}</a><span className="mono">v1.0</span></div></footer>
 </div></MotionConfig>;
}
