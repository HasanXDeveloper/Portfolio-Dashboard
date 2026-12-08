import { z } from 'zod';
import {weatherLocationSchema} from './weather';

export const safeUrl = z.string().max(2048).refine(v => { if (!v) return true; try { const u = new URL(v); return ['https:', 'http:', 'mailto:'].includes(u.protocol) && !u.username && !u.password; } catch { return false; } }, 'Используйте https://, http:// или mailto:');
export const mediaPath = z.string().max(200).regex(/^$|^\/media\/[a-f0-9-]+\.webp$/, 'Выберите изображение из медиатеки');
const text = (n: number) => z.string().max(n);
const link = z.object({ label: text(80), url: safeUrl });
export const projectSchema = z.object({
  id: z.string().uuid(), slug: z.string().min(1).max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: text(120).min(1), summary: text(500), body: text(30000), cover: mediaPath, coverAlt: text(200),
  gallery: z.array(z.object({ src: mediaPath, alt: text(200) })).max(20), tags: z.array(text(40)).max(20),
  status: z.enum(['active', 'completed', 'archived']), url: safeUrl, github: safeUrl,
  featured: z.boolean(), published: z.boolean(), date: text(40),
});
export const widgetTypes = ['profile', 'projects', 'stack', 'github', 'working', 'experience', 'contact', 'clock', 'weather', 'calendar', 'status', 'music', 'spotify', 'shortcuts', 'custom'] as const;
export const widgetSchema = z.object({
  id: z.string().min(1).max(80).regex(/^[a-zA-Z0-9_-]+$/), type: z.enum(widgetTypes), schemaVersion: z.literal(1),
  title: text(80), visible: z.boolean(), size: z.enum(['S','M','L']),
  text: text(10000), url: safeUrl, image: mediaPath, imageAlt: text(200),
  items: z.array(z.object({ title: text(150), detail: text(500), date: text(80), url: safeUrl, status: z.enum(['operational','degraded','outage']).default('operational') })).max(100),
  timezone: text(100).refine(v => { try { new Intl.DateTimeFormat('en',{timeZone:v}); return true; } catch { return false; } }, 'Укажите IANA часовой пояс'),
  hour12: z.boolean(),
  weather:weatherLocationSchema,
});
export const layoutItemSchema = z.object({ i: z.string().max(80), x:z.number().int().min(0).max(11), y:z.number().int().min(0).max(1000), w:z.number().int().min(1).max(12), h:z.number().int().min(2).max(12) });
export const layoutsSchema = z.object({lg:z.array(layoutItemSchema).max(30), md:z.array(layoutItemSchema).max(30), sm:z.array(layoutItemSchema).max(30)});
export const backgroundSchema=z.object({style:z.enum(['veil','rays','off']),intensity:z.number().min(.1).max(1),speed:z.number().min(0).max(1),interactive:z.boolean()}).default({style:'veil',intensity:.7,speed:.18,interactive:true});
export const contentSchema = z.object({
  schemaVersion: z.literal(1),
  profile: z.object({name:text(100), role:text(160), bio:text(2000), avatar:mediaPath, avatarAlt:text(200), location:text(100), availability:text(140), email:text(200).refine(v=>!v || z.email().safeParse(v).success,'Некорректный email'), showEmail:z.boolean(), links:z.array(link).max(15)}),
  projects:z.array(projectSchema).max(100), widgets:z.array(widgetSchema).max(30), layouts:layoutsSchema,
  settings:z.object({background:backgroundSchema,language:z.enum(['ru','en']), title:text(160), description:text(300), accent:z.enum(['mint','blue','violet','amber']), glass:z.enum(['low','medium','high']), density:z.enum(['comfortable','compact']), motion:z.boolean(), githubUsername:z.string().max(39).regex(/^$|^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/)}),
}).superRefine((v,ctx)=>{
  const unique=(values:string[],path:string)=>{if(new Set(values).size!==values.length)ctx.addIssue({code:'custom',message:'Значения должны быть уникальными',path:[path]});};
  unique(v.projects.map(p=>p.id),'projects'); unique(v.projects.map(p=>p.slug),'projects'); unique(v.widgets.map(w=>w.id),'widgets');
  for(const [bp,cols] of [['lg',12],['md',6],['sm',2]] as const){
    unique(v.layouts[bp].map(l=>l.i),'layouts');
    for(const l of v.layouts[bp])if(l.x+l.w>cols || !v.widgets.some(w=>w.id===l.i))ctx.addIssue({code:'custom',message:'Сетка выходит за границы или содержит неизвестный виджет',path:['layouts',bp]});
  }
});
export type Content = z.infer<typeof contentSchema>;
export type Project = z.infer<typeof projectSchema>;
export type Widget = z.infer<typeof widgetSchema>;
export type Layouts = z.infer<typeof layoutsSchema>;
export type LayoutItem = z.infer<typeof layoutItemSchema>;
export type Locale = 'ru'|'en';
export interface Snapshot { id: string; createdAt: string; content: Content }
export interface Draft { revision: number; updatedAt:string; content:Content }
export function publicProjection(input: Content): Content {
 const c=contentSchema.parse(input); c.projects=c.projects.filter(p=>p.published); c.widgets=c.widgets.filter(w=>w.visible);
 const ids=new Set(c.widgets.map(w=>w.id)); for(const bp of ['lg','md','sm'] as const)c.layouts[bp]=c.layouts[bp].filter(l=>ids.has(l.i));
 if(!c.profile.showEmail)c.profile.email=''; return c;
}
