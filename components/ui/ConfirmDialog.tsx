'use client';
import {createContext,useCallback,useContext,useEffect,useRef,useState,type ReactNode} from 'react';
import {AnimatePresence,m} from 'motion/react';
import {GlassSurface} from './GlassSurface';

const ConfirmContext=createContext<((message:string)=>Promise<boolean>)|null>(null);

export function ConfirmProvider({children}:{children:ReactNode}){
 const [message,setMessage]=useState('');
 const [open,setOpen]=useState(false);
 const pending=useRef<((result:boolean)=>void)|null>(null);
 const result=useRef(false);
 const ask=useCallback((value:string)=>{
  if(pending.current)return Promise.resolve(false);
  return new Promise<boolean>(resolve=>{pending.current=resolve;setMessage(value);setOpen(true);});
 },[]);
 useEffect(()=>()=>{pending.current?.(false);pending.current=null;},[]);
 function complete(value:boolean){result.current=value;setOpen(false);}
 function resolve(){const callback=pending.current;pending.current=null;setMessage('');callback?.(result.current);}
 return <ConfirmContext.Provider value={ask}>{children}<AnimatePresence onExitComplete={resolve}>{open&&<Confirmation message={message} onComplete={complete}/>}</AnimatePresence></ConfirmContext.Provider>;
}

export function useConfirm(){const confirm=useContext(ConfirmContext);if(!confirm)throw Error('Confirmation requires ConfirmProvider');return confirm;}

function Confirmation({message,onComplete}:{message:string;onComplete:(result:boolean)=>void}){
 const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{
  const previous=document.activeElement as HTMLElement|null;
  const overflow=document.body.style.overflow;
  const dialog=ref.current;
  dialog?.showModal();
  dialog?.querySelector<HTMLButtonElement>('[data-cancel]')?.focus();
  document.body.style.overflow='hidden';
  return()=>{dialog?.close();document.body.style.overflow=overflow;requestAnimationFrame(()=>previous?.focus());};
 },[]);
 return <dialog ref={ref} role="alertdialog" className="confirmation-dialog" aria-labelledby="confirmation-title" aria-describedby="confirmation-message" onCancel={event=>{event.preventDefault();onComplete(false);}}>
  <m.div initial={false} exit={{opacity:0,y:6,scale:.98}} transition={{duration:.16}}>
   <GlassSurface variant="panel"><h2 id="confirmation-title">Подтверждение</h2><p id="confirmation-message">{message}</p><div className="confirmation-actions"><button className="button subtle" data-cancel onClick={()=>onComplete(false)}>Отмена</button><button className="button primary" onClick={()=>onComplete(true)}>Подтвердить</button></div></GlassSurface>
  </m.div>
 </dialog>;
}
