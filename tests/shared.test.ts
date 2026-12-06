import {describe,it,expect} from 'vitest';
import {contentSchema,publicProjection,safeUrl,mediaPath} from '../lib/shared/schema';
import {emptyContent} from '../lib/shared/registry';
import {demoContent} from '../lib/shared/demo';
import {normalizeLayouts,readLocalLayout,serializeLayout,reorderLayout} from '../lib/shared/layout';
describe('public content boundaries',()=>{
 it('validates empty and demo content',()=>{expect(contentSchema.safeParse(emptyContent()).success).toBe(true);expect(contentSchema.safeParse(demoContent()).success).toBe(true);});
 it('removes drafts, hidden widgets and private email without mutating draft',()=>{const c=demoContent();c.projects[0].published=false;c.widgets[0].visible=false;c.profile.email='private@example.com';const p=publicProjection(c);expect(p.projects).toHaveLength(0);expect(p.widgets.some(w=>w.id==='profile')).toBe(false);expect(p.layouts.lg.some(l=>l.i==='profile')).toBe(false);expect(p.profile.email).toBe('');expect(c.profile.email).toBe('private@example.com');});
 it('rejects script URLs, remote media, duplicate slugs and out-of-bounds grids',()=>{for(const url of ['javascript:alert(1)','data:text/html,test','file:///etc/passwd','https://user:pass@example.com'])expect(safeUrl.safeParse(url).success).toBe(false);expect(mediaPath.safeParse('/media/../../a.webp').success).toBe(false);expect(mediaPath.safeParse('https://remote.test/a.png').success).toBe(false);const c=demoContent();c.projects.push({...c.projects[0],id:'00000000-0000-4000-8000-000000000002'});expect(contentSchema.safeParse(c).success).toBe(false);const other=emptyContent();other.layouts.sm[0].w=3;expect(contentSchema.safeParse(other).success).toBe(false);});
});
describe('visitor layout persistence',()=>{
 it('round trips and restores author layout after a new publication',()=>{const c=emptyContent();const custom=structuredClone(c.layouts);custom.lg[0].h=6;const raw=serializeLayout(custom,'one');expect(readLocalLayout(raw,'one',c.layouts,c.widgets).layouts.lg[0].h).toBe(6);expect(readLocalLayout(raw,'two',c.layouts,c.widgets).outdated).toBe(true);expect(readLocalLayout(raw,'two',c.layouts,c.widgets).layouts.lg[0].h).toBe(5);});
 it('recovers corrupt local data and collision handling keeps all cards in bounds',()=>{const c=emptyContent();expect(readLocalLayout('{invalid','one',c.layouts,c.widgets).layouts).toEqual(c.layouts);const input=structuredClone(c.layouts);input.lg[1]={...input.lg[1],x:0,y:0};const n=normalizeLayouts(input,c.widgets);expect(n.lg[1].y).toBeGreaterThanOrEqual(n.lg[0].h);expect(n.lg.every(l=>l.x+l.w<=12)).toBe(true);});
 it('supports mobile reordering without losing IDs',()=>{const c=emptyContent();const l=reorderLayout(c.layouts,'projects',-1,'sm');expect(l.sm[0].i).toBe('projects');expect(new Set(l.sm.map(x=>x.i)).size).toBe(c.widgets.length);expect(l.sm.every(x=>x.w===2)).toBe(true);});
});
