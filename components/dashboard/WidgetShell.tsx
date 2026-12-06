import type {ReactNode} from 'react';
import {GripHorizontal,ArrowUp,ArrowDown,Minus,Plus} from 'lucide-react';
import {widgetIcons} from '@/components/ui/Icon';
import type {Widget,Locale} from '@/lib/shared/schema';
import {registry} from '@/lib/shared/registry';
import {t} from '@/lib/shared/i18n';
export function WidgetShell({widget,locale,children,editing=false,onMove,onSize}:{widget:Widget;locale:Locale;children:ReactNode;editing?:boolean;onMove?:(direction:-1|1)=>void;onSize?:(direction:-1|1)=>void}){
 const Icon=widgetIcons[widget.type]; const words=t(locale);
 return <article className={`widget glass widget-${widget.type}`} aria-label={widget.title||registry[widget.type][locale]} id={widget.type==='contact'?'contact':undefined}>
  <div className="widget-label"><span><Icon size={15} strokeWidth={1.6}/>{widget.title||registry[widget.type][locale]}</span>{editing?<span className="drag-handle" aria-hidden="true"><GripHorizontal size={20}/></span>:<span className="card-index">{widget.type==='profile'?'01':widget.type==='projects'?'02':widget.type==='stack'?'03':widget.type==='github'?'04':widget.type==='clock'?'05':'06'}</span>}</div>
  <div className="widget-body">{children}</div>
  {editing&&<div className="widget-tools"><button type="button" title={words.up} aria-label={`${words.up}: ${widget.title||registry[widget.type][locale]}`} onClick={()=>onMove?.(-1)}><ArrowUp size={15}/></button><button type="button" title={words.down} aria-label={`${words.down}: ${widget.title||registry[widget.type][locale]}`} onClick={()=>onMove?.(1)}><ArrowDown size={15}/></button><span>{words.size}</span><button type="button" aria-label={`${words.size} −`} onClick={()=>onSize?.(-1)}><Minus size={15}/></button><button type="button" aria-label={`${words.size} +`} onClick={()=>onSize?.(1)}><Plus size={15}/></button></div>}
 </article>;
}
