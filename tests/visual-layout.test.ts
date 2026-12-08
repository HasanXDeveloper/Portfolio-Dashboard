import {describe,it,expect} from 'vitest';
import {emptyContent} from '../lib/shared/registry';
import {visualLayouts} from '../lib/shared/visual-layout';
import {widgetPresets,presetLayouts} from '../lib/shared/widget-presets';
describe('block layouts',()=>{
 it('migrates old sizes to designed blocks without changing content or overlapping',()=>{
  const content=emptyContent(),before=JSON.stringify(content);const result=visualLayouts(content.layouts,content.widgets);
  expect(JSON.stringify(content)).toBe(before);
  for(const bp of ['lg','md','sm'] as const)for(const item of result[bp]){
   const widget=content.widgets.find(widget=>widget.id===item.i)!;
   expect(widgetPresets(widget.type,bp).some(p=>p.w===item.w&&p.h===item.h)).toBe(true);
   for(const other of result[bp])if(other.i!==item.i)expect(item.x<other.x+other.w&&item.x+item.w>other.x&&item.y<other.y+other.h&&item.y+item.h>other.y).toBe(false);
  }
  expect(result.sm.find(item=>item.i==='clock')?.w).toBe(1);
  expect(result.sm.find(item=>item.i==='profile')?.h).toBe(3);
 });
 it('keeps already valid authored positions and disallows tall clocks',()=>{
  const content=emptyContent();const base=visualLayouts(content.layouts,content.widgets);
  const next=presetLayouts(base,content.widgets);
  for(const bp of ['lg','md','sm'] as const)for(const item of base[bp])expect(next[bp].find(other=>other.i===item.i)).toEqual(item);
  for(const bp of ['lg','md','sm'] as const)expect(widgetPresets('clock',bp).every(p=>p.h===3)).toBe(true);
 });
});
