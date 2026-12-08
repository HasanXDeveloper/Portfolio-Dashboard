import {DEFAULT_WEATHER_LOCATION} from '../lib/shared/weather';
import {weatherCacheKey} from '../lib/server/weather';
import {readFile} from 'node:fs/promises';
import sharp from 'sharp';
import path from 'node:path';
import {tmpdir} from 'node:os';
import {demoContent} from '../lib/shared/demo';
import {createWidget} from '../lib/shared/registry';
import {visualLayouts} from '../lib/shared/visual-layout';
import {normalizeLayouts} from '../lib/shared/layout';
import {getDraft,saveDraft,publishDraft} from '../lib/server/content';
import {uploadMedia} from '../lib/server/media';
import {bootstrapOwner} from '../lib/server/auth';
import {getDb,closeDb,dataDir} from '../lib/server/db';

async function main(){
 if(process.env.VISUAL_FIXTURE!=='true'||!dataDir().startsWith(path.join(tmpdir(),'portfolio-visual-'))||!process.env.OWNER_PASSWORD)throw Error('Visual fixtures require a disposable temporary directory and explicit opt-in');
 await bootstrapOwner('visual-owner',process.env.OWNER_PASSWORD);
 const content=demoContent();
 content.profile.name='Пример профиля';
 content.profile.role='Демонстрационные данные';
 content.profile.availability='';
 content.profile.location='';
 content.profile.bio='Тестовая страница для проверки композиции и взаимодействий.';
 const clock=content.widgets.find(widget=>widget.type==='clock');if(clock)clock.timezone='Asia/Tokyo';
 const image=await uploadMedia(process.env.CALM_FIXTURE==='true'?await sharp(await readFile('public/quiet-backdrop.svg')).png().toBuffer():await readFile('docs/screenshots/refactor-before/1440.png'),'image/png','Снимок предыдущей версии Dashboard — тестовая обложка');
 content.projects[0]={...content.projects[0],title:'Пример проекта',summary:'Демонстрационная карточка с реальным снимком приложения. Данные не относятся к владельцу.',body:'## Проверка подробностей\n\nТестовая страница. Проверяются изображения, ссылки, фокус и анимация раскрытия.',cover:image.url,coverAlt:image.alt,gallery:[{src:image.url,alt:image.alt}]};
 const showcase=createWidget('stack','stack-showcase');
 showcase.size='L';showcase.title='Технологии по категориям';showcase.items=content.widgets.find(widget=>widget.type==='stack')!.items.map((item,index)=>({...item,detail:index<3?'Client':index<5?'Server':'Design'}));
 content.widgets.push(showcase);content.layouts=normalizeLayouts(content.layouts,content.widgets);
 content.settings.title='Локальная визуальная проверка';
 if(process.env.ATMOSPHERE_WEBKIT_ONLY==='true')content.settings.background.style='rays';
 if(process.env.ATMOSPHERE_FIXTURE==='true'){
  // Explicit mock data only in the guarded, disposable visual DB. Never production.
  content.settings.githubUsername='fixture-example';
  const github=content.widgets.find(widget=>widget.type==='github')!;github.title='GitHub · тестовые данные';github.size='L';
  const repositories=Array.from({length:6},(_,index)=>{const date=new Date();date.setUTCMonth(date.getUTCMonth()-index,1);return {name:`test-repository-${index+1}`,description:'Тестовая фикстура',url:'https://github.com',language:'TypeScript',stars:index,updatedAt:date.toISOString()};});
  content.layouts=visualLayouts(content.layouts,content.widgets,{noCover:false,githubOff:false});
  for(const bp of ['lg','md','sm'] as const)content.layouts[bp].find(item=>item.i==='github')!.h=7;
  content.layouts=normalizeLayouts(content.layouts,content.widgets);
  const data={username:'fixture-example',repoCount:6,followers:0,stars:15,sampleSize:6,repositories,updatedAt:new Date().toISOString(),status:'ok'};
  getDb().prepare('INSERT INTO integration_cache(key,data,etag,updated_at,retry_after) VALUES(?,?,?,?,0)').run('github:fixture-example',JSON.stringify({data,profile:{public_repos:6,followers:0},repos:[]}),null,Date.now());
 }
 if(process.env.WEATHER_FIXTURE==='true'){
  const weather=content.widgets.find(w=>w.id==='clock')!;weather.type='weather';weather.weather={...DEFAULT_WEATHER_LOCATION};weather.title='Погода · тестовые данные';
  const now=Date.now();const data={temperature:6,feelsLike:3,humidity:70,wind:4,code:2,isDay:true,observedAt:now,timezone:'America/New_York',high:8,low:1,hours:Array.from({length:6},(_,i)=>({time:now+i*7200000,temperature:7-i,code:i<3?2:0,isDay:i<3}))};
  getDb().prepare('INSERT INTO integration_cache(key,data,etag,updated_at,retry_after) VALUES(?,?,NULL,?,0)').run(weatherCacheKey(weather.weather),JSON.stringify({status:'ok',city:weather.weather.city,country:weather.weather.country,updatedAt:new Date(now).toISOString(),data}),now);
 }
 const draft=saveDraft(content,getDraft().revision);
 if(process.env.MVP_FIXTURE_UNPUBLISHED!=='true')publishDraft(draft.revision);
 console.log('Disposable visual fixture prepared.');
}
main().catch(error=>{console.error(error instanceof Error?error.message:'Fixture failed');process.exitCode=1;}).finally(closeDb);
