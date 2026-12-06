'use client';
// Adapted from ibelick/motion-primitives Magnetic, MIT. Local pointer events instead
// of one document listener/state update per button; touch/reduced effects stay still.
import {m,useMotionValue,useSpring,useReducedMotion} from 'motion/react';
import type {ReactNode} from 'react';
export function Magnetic({children,className=''}:{children:ReactNode;className?:string}){
 const reduce=useReducedMotion();const x=useMotionValue(0),y=useMotionValue(0);
 const spring={stiffness:290,damping:22,mass:.45};
 const sx=useSpring(x,spring),sy=useSpring(y,spring);
 return <m.span className={`magnetic ${className}`} style={{x:sx,y:sy}} onPointerMove={event=>{
  if(reduce||event.pointerType!=='mouse'||event.currentTarget.closest('.glass-low,.motion-off,.is-editing'))return;
  const rect=event.currentTarget.getBoundingClientRect();x.set((event.clientX-rect.left-rect.width/2)*.16);y.set((event.clientY-rect.top-rect.height/2)*.16);
 }} onPointerLeave={()=>{x.set(0);y.set(0);}}>{children}</m.span>;
}
