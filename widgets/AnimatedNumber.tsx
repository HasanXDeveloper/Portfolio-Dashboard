'use client';
import {AnimatePresence,m} from 'motion/react';

export function AnimatedNumber({value}:{value:string|number}){
 return <span className="animated-number" role="img" aria-label={String(value)}>{String(value).split('').map((digit,index)=><span className="number-slot" key={index} aria-hidden="true"><AnimatePresence initial={false} mode="popLayout"><m.span key={digit} initial={{y:'55%',opacity:0}} animate={{y:0,opacity:1}} exit={{y:'-55%',opacity:0}} transition={{duration:.18}}>{digit}</m.span></AnimatePresence></span>)}</span>;
}
