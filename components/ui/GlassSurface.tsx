'use client';

import {useRef, type HTMLAttributes, type ReactNode} from 'react';

type Props = HTMLAttributes<HTMLElement> & {
  as?: 'div'|'article'|'nav'|'section';
  children:ReactNode;
  variant?:'card'|'toolbar'|'panel'|'button';
  optical?:boolean;
};

/** MIT liquid-glass layer composition, with static optics and pointer-driven sheen. */
export function GlassSurface({as:Element='div',children,className='',variant='card',optical=false,...props}:Props){
 const surface=useRef<HTMLElement|null>(null);
 return <Element {...props} ref={node=>{surface.current=node;}} className={`liquid-glass liquid-glass--static glass-surface surface-${variant} ${optical?'surface-optical':''} ${className}`}
  onPointerMove={event=>{
   props.onPointerMove?.(event);
   if(event.pointerType!=='mouse'||!surface.current||surface.current.closest('.is-editing'))return;
   const rect=surface.current.getBoundingClientRect();
   surface.current.style.setProperty('--pointer-x',`${((event.clientX-rect.left)/rect.width)*100}%`);
   surface.current.style.setProperty('--pointer-y',`${((event.clientY-rect.top)/rect.height)*100}%`);
   surface.current.style.setProperty('--tilt-x',`${((event.clientY-rect.top)/rect.height-.5)*-10}deg`);
   surface.current.style.setProperty('--tilt-y',`${((event.clientX-rect.left)/rect.width-.5)*14}deg`);
  }} onPointerLeave={event=>{props.onPointerLeave?.(event);surface.current?.style.setProperty('--tilt-x','0deg');surface.current?.style.setProperty('--tilt-y','0deg');}}>
  <span className="surface-light" aria-hidden="true"/>
  {optical&&<span className="liquid-glass__refraction" aria-hidden="true"/>}
  <div className="liquid-glass__content">{children}</div>
 </Element>;
}

export function GlassFilter(){return <svg className="glass-filter" aria-hidden="true" width="0" height="0"><defs><filter id="portfolio-glass" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.008" numOctaves="2" seed="7" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="12" xChannelSelector="R" yChannelSelector="G"/></filter></defs></svg>;}
