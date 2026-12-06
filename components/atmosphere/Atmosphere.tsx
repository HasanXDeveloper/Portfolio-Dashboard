'use client';
import {useEffect,useRef,type CSSProperties} from 'react';
import type {Content} from '@/lib/shared/schema';
import type {ShaderMount} from '@paper-design/shaders';

export function Atmosphere({settings,accent,paused=false,light=false}:{settings:Content['settings']['background'];accent:Content['settings']['accent'];paused?:boolean;light?:boolean}){
 const root=useRef<HTMLDivElement>(null);
 const mount=useRef<ShaderMount|null>(null);
 const latest=useRef(settings);const pausedRef=useRef(paused);
 useEffect(()=>{latest.current=settings;},[settings]);
 useEffect(()=>{pausedRef.current=paused;mount.current?.setSpeed(paused?0:settings.speed);},[paused,settings.speed]);
 useEffect(()=>{
  const element=root.current;if(!element||settings.style==='off')return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const transparency=matchMedia('(prefers-reduced-transparency: reduce)');
  let request:AbortController|undefined;
  let cancelled=false;let scheduled:ReturnType<typeof setTimeout>|undefined;
  async function load(){
   if(cancelled||light||reduced.matches||transparency.matches)return;
   try{
    const {createScene}=await import('./PaperScene');
    if(cancelled||light||reduced.matches||transparency.matches||mount.current)return;
    const controller=new AbortController();request=controller;
    const scene=await createScene(element!,latest.current,accent,controller.signal);
    if(!scene)return;
    if(cancelled||controller.signal.aborted||reduced.matches||transparency.matches||mount.current){scene.dispose();return;}
    mount.current=scene;mount.current.setSpeed(pausedRef.current?0:latest.current.speed);element!.dataset.renderer='webgl';
    const canvas=mount.current.canvasElement;
    canvas.addEventListener('webglcontextlost',()=>{if(mount.current?.canvasElement===canvas){mount.current.dispose();mount.current=null;element!.dataset.renderer='fallback';}},{once:true});
   }catch{element!.dataset.renderer='fallback';element!.querySelectorAll('canvas').forEach(canvas=>{canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();canvas.remove();});}
  }
  function update(){
   clearTimeout(scheduled);request?.abort();mount.current?.dispose();mount.current=null;
   element!.dataset.renderer='fallback';
   if(!light&&!reduced.matches&&!transparency.matches)scheduled=setTimeout(()=>void load(),250);
  }
  update();reduced.addEventListener('change',update);transparency.addEventListener('change',update);
  return()=>{cancelled=true;clearTimeout(scheduled);request?.abort();mount.current?.dispose();mount.current=null;reduced.removeEventListener('change',update);transparency.removeEventListener('change',update);};
 },[settings.style,accent,light]);
 useEffect(()=>{
  const element=root.current;if(!element||!settings.interactive||light)return;
  let frame=0;let x=0,y=0;
  const move=(event:PointerEvent)=>{
   if(event.pointerType!=='mouse'||pausedRef.current||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   x=(event.clientX/innerWidth-.5)*18;y=(event.clientY/innerHeight-.5)*12;
   if(!frame)frame=requestAnimationFrame(()=>{element.style.setProperty('--drift-x',`${x}px`);element.style.setProperty('--drift-y',`${y}px`);frame=0;});
  };
  window.addEventListener('pointermove',move,{passive:true});
  return()=>{window.removeEventListener('pointermove',move);cancelAnimationFrame(frame);element.style.removeProperty('--drift-x');element.style.removeProperty('--drift-y');};
 },[settings.interactive,settings.style,light]);
 if(settings.style==='off')return null;
 return <div ref={root} className={`atmosphere atmosphere-${settings.style} atmosphere-${accent}`} data-renderer="fallback" data-paused={paused||light} style={{'--atmosphere-strength':settings.intensity} as CSSProperties} aria-hidden="true"/>;
}
