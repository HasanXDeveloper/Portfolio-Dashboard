import {layoutsSchema, type Layouts, type Widget, type LayoutItem} from './schema';
export const breakpoints={lg:1100,md:700,sm:0};
export const columns={lg:12,md:6,sm:2};
export type Breakpoint=keyof typeof columns;
export const LOCAL_LAYOUT_KEY='portfolio-layout-v1';
export function normalizeLayouts(layouts:Layouts,widgets:Widget[]):Layouts{
 const result={} as Layouts;
 for(const bp of ['lg','md','sm'] as const){
  const cols=columns[bp];const used=new Set<string>(); const items:LayoutItem[]=[];
  for(const w of widgets){
   const old=layouts[bp].find(l=>l.i===w.id); const width=Math.min(cols,old?.w??(bp==='lg'?4:bp==='md'?3:2));
   const item={i:w.id,x:Math.max(0,Math.min(cols-width,old?.x??0)),y:Math.max(0,old?.y??0),w:width,h:Math.max(2,Math.min(12,old?.h??3))};
   if(used.has(item.i))continue;
   while(items.some(l=>item.x<l.x+l.w&&item.x+item.w>l.x&&item.y<l.y+l.h&&item.y+item.h>l.y))item.y++;
   items.push(item);used.add(item.i);
  } result[bp]=items;
 }return result;
}
export function readLocalLayout(raw:string|null,publishedId:string,base:Layouts,widgets:Widget[]):{layouts:Layouts;outdated:boolean}{
 try{if(!raw)return {layouts:normalizeLayouts(base,widgets),outdated:false}; const data=JSON.parse(raw); if(data.schemaVersion!==1||data.publishedId!==publishedId)return {layouts:normalizeLayouts(base,widgets),outdated:true}; return {layouts:normalizeLayouts(layoutsSchema.parse(data.layouts),widgets),outdated:false};}catch{return {layouts:normalizeLayouts(base,widgets),outdated:false};}
}
export function serializeLayout(layouts:Layouts,publishedId:string){return JSON.stringify({schemaVersion:1,publishedId,layouts:layoutsSchema.parse(layouts)});}
export function reorderLayout(layouts:Layouts,id:string,direction:-1|1,bp:Breakpoint):Layouts{
 const next=structuredClone(layouts);const sorted=[...next[bp]].sort((a,b)=>a.y-b.y||a.x-b.x); const index=sorted.findIndex(l=>l.i===id); const other=index+direction;
 if(index<0||other<0||other>=sorted.length)return layouts;
 const targetRow=sorted[other].y;
 const insertion=direction===-1?sorted.findIndex(item=>item.y===targetRow):sorted.findLastIndex(item=>item.y===targetRow);
 const [moving]=sorted.splice(index,1);
 sorted.splice(insertion,0,moving);
 // Pack the reordered cards into rows at their existing widths. A keyboard move
 // should keep a desktop dashboard in columns and preserve mobile size choices.
 let x = 0;
 let y = 0;
 let rowHeight = 0;
 next[bp] = sorted.map(item => {
   if (x + item.w > columns[bp]) {
     y += rowHeight;
     x = 0;
     rowHeight = 0;
   }
   const placed = {...item, x, y};
   x += item.w;
   rowHeight = Math.max(rowHeight, item.h);
   return placed;
 });
 return next;
}
