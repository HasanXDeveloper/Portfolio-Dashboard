'use client';
import type {ReactNode} from 'react';
import {GlassSurface} from '@/components/ui/GlassSurface';
import {registry} from '@/lib/shared/registry';
import type {Widget,Locale} from '@/lib/shared/schema';
export function WidgetShell({widget,locale,children}:{widget:Widget;locale:Locale;children:ReactNode}){
 return <GlassSurface as="article" ripple className={`widget widget-${widget.type} size-${widget.size} ${widget.title?'has-title':''}`} tabIndex={0} data-widget-id={widget.id} aria-describedby="layout-help" aria-label={widget.title||registry[widget.type][locale]} id={widget.type==='contact'?'contact':`widget-${widget.id}`}>
  <header className="widget-label"><span>{widget.title||registry[widget.type][locale]}</span></header>
  <div className="widget-body">{children}</div>
 </GlassSurface>;
}
