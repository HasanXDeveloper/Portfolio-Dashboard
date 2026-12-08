import type {Layouts,Widget} from './schema';
import {columns} from './layout';
import {presetLayouts,widgetPresets} from './widget-presets';
export const gridMetrics={row:48,mobileGap:12,gap:16};
export function visualLayouts(layouts:Layouts,widgets:Widget[],compact?:{noCover:boolean;githubOff:boolean}):Layouts{
 void compact;
 const legacy=layouts.lg.some(item=>item.i==='profile'&&item.w===5&&item.h===5)&&layouts.sm.some(item=>item.i==='profile'&&item.h===6);
 if(!legacy)return presetLayouts(layouts,widgets);
 const result:Layouts={lg:[],md:[],sm:[]};
 for(const bp of ['lg','md','sm'] as const){
  const expanded=widgets.some(widget=>widget.type==='calendar' || widget.type==='spotify');
  const order=expanded
   ?(bp==='sm'
    ?['profile','weather','calendar','spotify','projects','stack','github','shortcuts','contact']
    :['profile','weather','calendar','projects','spotify','stack','github','shortcuts','contact'])
   :bp==='sm'?['profile','weather','clock','stack','projects','github','contact']:['profile','projects','stack','weather','clock','github','contact'];
  const sorted=[...widgets].sort((a,b)=>{const rank=(w:Widget)=>{const i=order.indexOf(w.type);return i<0?order.length:i;};return rank(a)-rank(b);});
  for(const widget of sorted){
   const defaultSize=widget.type==='profile'?'M':['clock','weather','calendar','stack','github','contact'].includes(widget.type)&&widget.size!=='L'?'S':widget.size==='L'?'L':'M';
   const preset=widgetPresets(widget.type,bp).find(p=>p.size===defaultSize)||widgetPresets(widget.type,bp)[0];
   let x=0,y=0;
   outer:for(;y<1000;y+=3)for(x=0;x<=columns[bp]-preset.w;x+=bp==='sm'?1:3)if(!result[bp].some(item=>x<item.x+item.w&&x+preset.w>item.x&&y<item.y+item.h&&y+preset.h>item.y))break outer;
   result[bp].push({i:widget.id,x,y,w:preset.w,h:preset.h});
  }
 }
 return result;
}
