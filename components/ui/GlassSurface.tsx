'use client';
import dynamic from 'next/dynamic';
import {createContext,useContext,useMemo,useRef,type HTMLAttributes,type ReactNode} from 'react';
import type {GlassOptics,GlassLayerProps} from './vendor/bilal/glass-layer';
const GlassLayer=dynamic<GlassLayerProps>(async()=>{
 // A software renderer is not an appropriate lens compositor. Keep the upstream
 // frosted CSS material instead of forcing SwiftShader through every card.
 const probe=document.createElement('canvas');
 const gl=probe.getContext('webgl2',{failIfMajorPerformanceCaveat:true,antialias:false});
 let supported=!!gl;
 if(gl){const info=gl.getExtension('WEBGL_debug_renderer_info');const renderer=info?String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)):'';supported=!/swiftshader|llvmpipe|softpipe|software/i.test(renderer);gl.getExtension('WEBGL_lose_context')?.loseContext();}
 if(!supported||matchMedia('(prefers-reduced-transparency: reduce)').matches)return ()=>null;
 return (await import('./vendor/bilal/glass-layer')).GlassLayer;
},{ssr:false});
export const GlassContext=createContext({disabled:false,level:'medium' as 'low'|'medium'|'high',motion:true});
// GlassCard's stationary radial material from bilalgursen/liquid-glass, MIT.
// Host/fallback styles live in globals.css rather than installing Tailwind.
const optics:GlassOptics={bendMode:'radial',borderColor:'#ffffff',borderAlpha:.18,borderWidth:.95,outlineColor:'#000000',outlineAlpha:.17,outlineWidth:.1,frostMix:1,frostEdge:1,saturation:1.15,refraction:1,bendDepth:.7,bendCurve:12,dispersion:0,magnify:0,light:0,cursorLight:false,shadow:0,dark:{tintColor:'#101215',tint:.56,borderColor:'#ffffff',borderAlpha:.18,outlineColor:'#000000',outlineAlpha:.17}};
type Props=HTMLAttributes<HTMLElement>&{as?:'div'|'article'|'nav'|'section';children:ReactNode;variant?:'card'|'toolbar'|'panel'|'button';optical?:boolean;ripple?:boolean};
export function GlassSurface({as:Element='div',children,className='',variant='card',optical:_optical,ripple=false,...props}:Props){
 void _optical;
 const water=useRef<HTMLSpanElement>(null);
 const {disabled,level,motion}=useContext(GlassContext);
 const material=useMemo(()=>({...optics,dark:{...optics.dark,tint:level==='high'?.68:.56}}),[level]);
 return <Element {...props} onPointerDown={event=>{
  props.onPointerDown?.(event);
  if(!ripple||!motion||event.button!==0||matchMedia('(prefers-reduced-motion: reduce)').matches||(event.target as Element).closest('button,input,select,textarea,.react-resizable-handle'))return;
  const rect=event.currentTarget.getBoundingClientRect(),size=Math.min(320,Math.hypot(rect.width,rect.height)*.9);
  water.current?.style.setProperty('--wave-x',`${event.clientX-rect.left}px`);water.current?.style.setProperty('--wave-y',`${event.clientY-rect.top}px`);
  // Magic UI's pointer-relative ripple geometry, adapted to two reusable faint
  // wavefronts. No state array, no retained expired ripples, no idle animation.
  water.current?.querySelectorAll<HTMLSpanElement>('span').forEach((ring,index)=>{ring.getAnimations().forEach(animation=>animation.cancel());ring.style.width=`${size}px`;ring.style.height=`${size}px`;ring.animate([{transform:'translate(-50%,-50%) scale(.12)',opacity:0},{offset:.12,transform:'translate(-50%,-50%) scale(.25)',opacity:.09},{transform:'translate(-50%,-50%) scale(1)',opacity:0}],{duration:720,delay:index*90,easing:'cubic-bezier(.16,.7,.25,1)'});});
 }} data-glass-host="" className={`glass-surface surface-${variant} ${className}`}>
  <GlassLayer material="clear" tint={level==='high'?.68:.56} blur={level==='high'?5:3} optics={material} live={false} swell={false} pull={false} disabled={disabled}/>
  {ripple&&<span ref={water} className="water-response" aria-hidden="true"><span/><span/></span>}
  <div className="glass-content liquid-glass__content">{children}</div>
 </Element>;
}
