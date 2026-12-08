'use client';
import type {Content} from '@/lib/shared/schema';
/** A static backdrop lets the glass read without a second WebGL renderer. */
export function Atmosphere({settings}:{settings:Content['settings']['background'];accent?:Content['settings']['accent'];paused?:boolean;light?:boolean}){
 if(settings.style==='off')return null;
 return <div className={`quiet-background ${settings.style==='rays'?'background-contour':''}`} aria-hidden="true" style={{opacity:settings.intensity}}><img src="/quiet-backdrop.svg" alt="" draggable={false}/></div>;
}
