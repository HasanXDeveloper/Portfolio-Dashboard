import type {Widget,Layouts,LayoutItem} from './schema';
import {columns,normalizeLayouts,type Breakpoint} from './layout';
export type WidgetSize=Widget['size'];
export interface WidgetPreset {size:WidgetSize;w:number;h:number}
/** One block, a horizontal pair, or a four-block composition. No arbitrary sizes. */
export function widgetPresets(type:Widget['type'],bp:Breakpoint):WidgetPreset[]{
 const unit=bp==='sm'?1:3;
 const presets:WidgetPreset[]=[{size:'S',w:unit,h:3},{size:'M',w:unit*2,h:3}];
 if(type!=='clock'&&type!=='music')presets.push({size:'L',w:unit*2,h:6});
 return presets;
}
export function nearestPreset(type:Widget['type'],bp:Breakpoint,w:number,h:number):WidgetPreset{
 return widgetPresets(type,bp).reduce((best,item)=>{
  const distance=(p:WidgetPreset)=>((p.w-w)/(bp==='sm'?1:3))**2+((p.h-h)/3)**2;
  return distance(item)<distance(best)?item:best;
 });
}
export function presetLayouts(layouts:Layouts,widgets:Widget[]):Layouts{
 const result=structuredClone(layouts);
 for(const bp of ['lg','md','sm'] as const)for(const item of result[bp]){
  const widget=widgets.find(widget=>widget.id===item.i);if(!widget)continue;
  const preset=nearestPreset(widget.type,bp,item.w,item.h);
  Object.assign(item,{w:preset.w,h:preset.h,x:Math.min(Math.round(item.x/(bp==='sm'?1:3))*(bp==='sm'?1:3),columns[bp]-preset.w),y:Math.round(item.y/3)*3});
 }
 return normalizeLayouts(result,widgets);
}
export function sizeFor(widget:Widget,item:Pick<LayoutItem,'w'|'h'>|undefined,bp:Breakpoint):WidgetSize{return item?nearestPreset(widget.type,bp,item.w,item.h).size:widget.size;}
