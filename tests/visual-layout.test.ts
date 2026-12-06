import {describe,it,expect} from 'vitest';
import {emptyContent} from '../lib/shared/registry';
import {visualLayouts} from '../lib/shared/visual-layout';
describe('visual layout migration',()=>{
 it('fits compact paired mobile widgets without changing saved content',()=>{
  const content=emptyContent();const before=JSON.stringify(content);
  const next=visualLayouts(content.layouts,content.widgets);
  expect(next.sm.find(item=>item.i==='clock')?.w).toBe(1);
  expect(next.sm.find(item=>item.i==='stack')?.w).toBe(1);
  expect(next.sm.find(item=>item.i==='profile')?.h).toBe(4);
  expect(JSON.stringify(content)).toBe(before);
  for(const item of next.sm){expect(item.x+item.w).toBeLessThanOrEqual(2);for(const other of next.sm){if(item.i===other.i)continue;expect(item.x<other.x+other.w&&item.x+item.w>other.x&&item.y<other.y+other.h&&item.y+item.h>other.y).toBe(false);}}
 });
 it('keeps an authored layout and compactly packs empty defaults',()=>{
  const content=emptyContent();content.layouts.sm[0].h=3;
  expect(visualLayouts(content.layouts,content.widgets)).toEqual(content.layouts);
  const defaults=emptyContent();const next=visualLayouts(defaults.layouts,defaults.widgets,{noCover:true,githubOff:true});
  expect(next.sm.find(item=>item.i==='github')?.h).toBe(2);
  expect(next.sm.find(item=>item.i==='projects')?.h).toBe(3);
 });
});
