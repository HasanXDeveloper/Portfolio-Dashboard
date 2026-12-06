import {describe,it,expect} from 'vitest';
import {contentSchema,publicProjection} from '../lib/shared/schema';
import {emptyContent} from '../lib/shared/registry';

describe('owner atmosphere settings',()=>{
 it('reads legacy snapshots without a database migration and keeps bounded public settings',()=>{
  const legacy=JSON.parse(JSON.stringify(emptyContent()));delete legacy.settings.background;
  const parsed=contentSchema.parse(legacy);
  expect(parsed.settings.background).toEqual({style:'veil',intensity:.7,speed:.18,interactive:true});
  parsed.settings.background={style:'rays',intensity:.6,speed:0,interactive:false};
  expect(publicProjection(parsed).settings.background).toEqual(parsed.settings.background);
 });
 it('rejects unknown shader names and unbounded shader parameters',()=>{
  const content=emptyContent();
  for(const background of [{style:'javascript:alert(1)',intensity:.7,speed:.2,interactive:true},{style:'veil',intensity:99,speed:.2,interactive:true},{style:'veil',intensity:.7,speed:-1,interactive:true}])expect(contentSchema.safeParse({...content,settings:{...content.settings,background}}).success).toBe(false);
 });
});
