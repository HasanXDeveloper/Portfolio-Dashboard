'use client';
import dynamic from 'next/dynamic';
import {createContext,useContext,useMemo,type HTMLAttributes,type ReactNode} from 'react';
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
export const GlassContext=createContext({disabled:false,level:'medium' as 'low'|'medium'|'high'});
// GlassCard's stationary radial material from bilalgursen/liquid-glass, MIT.
// Host/fallback styles live in globals.css rather than installing Tailwind.
const optics:GlassOptics={bendMode:'radial',borderColor:'#ffffff',borderAlpha:.18,borderWidth:.95,outlineColor:'#000000',outlineAlpha:.17,outlineWidth:.1,frostMix:1,frostEdge:1,saturation:1.15,refraction:1,bendDepth:.7,bendCurve:12,dispersion:0,magnify:0,light:0,cursorLight:false,shadow:0,dark:{tintColor:'#202326',tint:.56,borderColor:'#ffffff',borderAlpha:.18,outlineColor:'#000000',outlineAlpha:.17}};
type Props=HTMLAttributes<HTMLElement>&{as?:'div'|'article'|'nav'|'section';children:ReactNode;variant?:'card'|'toolbar'|'panel'|'button';optical?:boolean};
export function GlassSurface({as:Element='div',children,className='',variant='card',optical:_optical,...props}:Props){
 void _optical;
 const {disabled,level}=useContext(GlassContext);
 const material=useMemo(()=>({...optics,dark:{...optics.dark,tint:level==='high'?.68:.56}}),[level]);
 return <Element {...props} data-glass-host="" className={`glass-surface surface-${variant} ${className}`}>
  <GlassLayer material="clear" tint={level==='high'?.68:.56} blur={level==='high'?5:3} optics={material} live={false} swell={false} pull={false} disabled={disabled}/>
  <div className="glass-content liquid-glass__content">{children}</div>
 </Element>;
}
