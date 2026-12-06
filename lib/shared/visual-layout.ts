import {normalizeLayouts} from './layout';
import type {Layouts, Widget} from './schema';

export const gridMetrics = {row:44, mobileGap:10, gap:14};

/** Recognise the original bundled layouts only. Authored arrangements retain their coordinates. */
export function visualLayouts(layouts:Layouts, widgets:Widget[], compact?:{noCover:boolean;githubOff:boolean}):Layouts {
 const legacy = layouts.lg.some(item=>item.i==='profile'&&item.w===5&&item.h===5)
   && layouts.sm.some(item=>item.i==='profile'&&item.h===6)
   && layouts.sm.every(item=>item.w===2);
 if (!legacy) return normalizeLayouts(layouts,widgets);
 const result:Layouts={lg:[],md:[],sm:[]};
 const sizes:Record<string,[number,number,number,number]>={
  profile:[5,4,2,4], projects:[7,7,2,4], stack:[3,3,1,3],
  github:[4,3,2,3], clock:[2,3,1,3], contact:[5,3,2,2],
 };
 // A compact author-independent presentation migration; content and stored publication stay intact.
 for(const widget of widgets){
  const [width,height,mobileWidth,mobileHeight]=(widget.type==='stack'&&widget.size==='L'?[6,5,2,5]:sizes[widget.type])||[4,3,widget.size==='S'?1:2,widget.size==='L'?5:3];
  const desktopHeight=widget.type==='projects'&&compact?.noCover?4:widget.type==='github'&&compact?.githubOff?2:height;
  const smallHeight=widget.type==='projects'&&compact?.noCover?3:widget.type==='github'&&compact?.githubOff?2:mobileHeight;
  result.lg.push({i:widget.id,x:0,y:0,w:width,h:desktopHeight});
  result.md.push({i:widget.id,x:0,y:0,w:Math.min(3,width),h:desktopHeight});
  result.sm.push({i:widget.id,x:0,y:0,w:mobileWidth,h:smallHeight});
 }
 for(const bp of ['lg','md','sm'] as const){
  const order=bp==='sm'?['profile','clock','stack','projects','github','contact']:['profile','projects','stack','github','clock','contact'];
  const primaryIds=order.map(type=>widgets.find(widget=>widget.type===type)?.id);
  const rank=(id:string)=>{const index=primaryIds.indexOf(id);return index<0?order.length+widgets.findIndex(widget=>widget.id===id):index;};
  const sorted=[...result[bp]].sort((a,b)=>rank(a.i)-rank(b.i));
  const cols=bp==='lg'?12:bp==='md'?6:2;
  const placed:typeof sorted=[];
  for(const item of sorted){
   let y=0,x=0;
   outer:for(;y<1000;y++)for(x=0;x<=cols-item.w;x++){
    if(!placed.some(p=>x<p.x+p.w&&x+item.w>p.x&&y<p.y+p.h&&y+item.h>p.y))break outer;
   }
   placed.push({...item,x,y});
  }
  result[bp]=placed;
 }
 return result;
}
