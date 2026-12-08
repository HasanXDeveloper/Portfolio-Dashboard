'use client';
import {useEffect,useMemo,useRef,useState,type ReactNode,type CSSProperties} from 'react';
import {GridLayout,useContainerWidth,type Layout} from 'react-grid-layout';
import type {LayoutConstraint} from 'react-grid-layout/core';
import {gridMetrics} from '@/lib/shared/visual-layout';
import {columns,type Breakpoint} from '@/lib/shared/layout';
import {nearestPreset,presetLayouts} from '@/lib/shared/widget-presets';
import type {Layouts,Widget,LayoutItem} from '@/lib/shared/schema';
interface Props{layouts:Layouts;widgets:Widget[];breakpoint:Breakpoint;onChange:(layouts:Layouts)=>void;renderWidget:(widget:Widget,item?:LayoutItem)=>ReactNode;onGesture?:(active:boolean)=>void}
const interactive='button,input,textarea,select,summary,[contenteditable=true],[data-no-drag]';
export default function GridEditor({layouts,widgets,breakpoint:bp,onChange,renderWidget,onGesture}:Props){
 const {width,containerRef,mounted}=useContainerWidth({measureBeforeMount:true});
 const [arriving,setArriving]=useState(true);
 const gridReady=mounted&&width>0;
 useEffect(()=>{
  if(!gridReady)return;
  const timer=setTimeout(()=>setArriving(false),450);
  return()=>clearTimeout(timer);
 },[gridReady]);
 const [live,setLive]=useState<LayoutItem|null>(null);
 const touchActive=useRef(false),suppressClickUntil=useRef(0);
 const layout=useMemo(()=>layouts[bp].map(item=>({...item,minW:bp==='sm'?1:3,maxW:bp==='sm'?2:6,minH:3,maxH:6})),[layouts,bp]);
 const constraints=useMemo<LayoutConstraint[]>(()=>[{name:'widget-presets',constrainPosition(item,x,y){const unit=bp==='sm'?1:3;return{x:Math.max(0,Math.min(columns[bp]-item.w,Math.round(x/unit)*unit)),y:Math.max(0,Math.round(y/3)*3)};},constrainSize(item,w,h){const widget=widgets.find(widget=>widget.id===item.i)!;const preset=nearestPreset(widget.type,bp,w,h);return {w:preset.w,h:preset.h};}}],[bp,widgets]);
 useEffect(()=>{
  const root=containerRef.current;if(!root)return;
  let timer:ReturnType<typeof setTimeout>|undefined;let replay=false;let origin:Touch|null=null;let target:Element|null=null;
  const clear=()=>{clearTimeout(timer);timer=undefined;};
  const start=(event:TouchEvent)=>{
   if(replay||event.touches.length!==1)return;
   const element=event.target as Element;
   if(element.closest(`${interactive},.react-resizable-handle`))return;
   event.stopPropagation();clear();origin=event.touches[0];target=element;
   timer=setTimeout(()=>{
    if(!origin||!target)return;
    touchActive.current=true;root.dataset.touchDrag='true';
    replay=true;
    target.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,cancelable:true,touches:[origin],targetTouches:[origin],changedTouches:[origin]}));
    replay=false;
   },320);
  };
  const move=(event:TouchEvent)=>{
   if(touchActive.current){if(event.cancelable)event.preventDefault();return;}
   if(origin&&event.touches[0]&&Math.hypot(event.touches[0].clientX-origin.clientX,event.touches[0].clientY-origin.clientY)>7){clear();origin=null;}
  };
  const stop=()=>{clear();origin=null;target=null;touchActive.current=false;delete root.dataset.touchDrag;};
  root.addEventListener('touchstart',start,{capture:true,passive:false});root.addEventListener('touchmove',move,{capture:true,passive:false});root.addEventListener('touchend',stop,{capture:true});root.addEventListener('touchcancel',stop,{capture:true});
  return()=>{stop();root.removeEventListener('touchstart',start,true);root.removeEventListener('touchmove',move,true);root.removeEventListener('touchend',stop,true);root.removeEventListener('touchcancel',stop,true);};
 },[containerRef]);
 function begin(){containerRef.current?.classList.add('grid-active');onGesture?.(true);}
 function changed(){suppressClickUntil.current=performance.now()+400;}
 function finish(final:Layout){
  containerRef.current?.classList.remove('grid-active');setLive(null);touchActive.current=false;onGesture?.(false);
  const positions=final.map(({i,x,y,w,h})=>({i,x,y,w,h}));onChange(presetLayouts({...layouts,[bp]:positions},widgets));
 }
 return <div ref={containerRef} className="grid-editor" data-arriving={arriving&&gridReady} onDragStartCapture={event=>event.preventDefault()} onContextMenu={event=>{if(touchActive.current)event.preventDefault();}} onClickCapture={event=>{if(performance.now()<suppressClickUntil.current){event.preventDefault();event.stopPropagation();}}}>
  {gridReady?<GridLayout key={bp} width={width} layout={layout} constraints={constraints} gridConfig={{cols:columns[bp],rowHeight:gridMetrics.row,margin:[bp==='sm'?gridMetrics.mobileGap:gridMetrics.gap,bp==='sm'?gridMetrics.mobileGap:gridMetrics.gap],containerPadding:[0,0]}} dragConfig={{enabled:true,bounded:true,cancel:interactive,threshold:5,allowMobileScroll:true,enableUserSelectHack:false}} resizeConfig={{enabled:true,handles:['se'],enableUserSelectHack:false}}
   onDragStart={begin} onDrag={changed} onDragStop={final=>finish(final)} onResizeStart={()=>{touchActive.current=true;begin();}} onResize={(_layout,_old,item)=>{changed();if(item)setLive(current=>current?.i===item.i&&current.w===item.w&&current.h===item.h?current:{i:item.i,x:item.x,y:item.y,w:item.w,h:item.h});}} onResizeStop={final=>{changed();finish(final);}}>
   {widgets.map(widget=><div key={widget.id} data-widget-type={widget.type}>{renderWidget(widget,live?.i===widget.id?live:layouts[bp].find(item=>item.i===widget.id))}</div>)}
  </GridLayout>:<div className="bento-grid">{widgets.map(widget=>{
   const style:Record<string,number>={};for(const key of ['lg','md','sm'] as const){const item=layouts[key].find(item=>item.i===widget.id);if(item){style[`--${key}-x`]=item.x+1;style[`--${key}-y`]=item.y+1;style[`--${key}-w`]=item.w;style[`--${key}-h`]=item.h;}}
   return <div key={widget.id} className="bento-cell" style={style as CSSProperties}>{renderWidget(widget,layouts[bp].find(item=>item.i===widget.id))}</div>;
  })}</div>}
 </div>;
}
