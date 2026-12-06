import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {tmpdir} from 'node:os';
import {demoContent} from '../lib/shared/demo';
import {createWidget} from '../lib/shared/registry';
import {normalizeLayouts} from '../lib/shared/layout';
import {getDraft,saveDraft,publishDraft} from '../lib/server/content';
import {uploadMedia} from '../lib/server/media';
import {bootstrapOwner} from '../lib/server/auth';
import {closeDb,dataDir} from '../lib/server/db';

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
 const image=await uploadMedia(await readFile('docs/screenshots/refactor-before/1440.png'),'image/png','Снимок предыдущей версии Dashboard — тестовая обложка');
 content.projects[0]={...content.projects[0],title:'Пример проекта',summary:'Демонстрационная карточка с реальным снимком приложения. Данные не относятся к владельцу.',body:'## Проверка подробностей\n\nТестовая страница. Проверяются изображения, ссылки, фокус и анимация раскрытия.',cover:image.url,coverAlt:image.alt,gallery:[{src:image.url,alt:image.alt}]};
 const showcase=createWidget('stack','stack-showcase');
 showcase.size='L';showcase.title='Технологии по категориям';showcase.items=content.widgets.find(widget=>widget.type==='stack')!.items.map((item,index)=>({...item,detail:index<3?'Client':index<5?'Server':'Design'}));
 content.widgets.push(showcase);content.layouts=normalizeLayouts(content.layouts,content.widgets);
 content.settings.title='Локальная визуальная проверка';
 const draft=saveDraft(content,getDraft().revision);publishDraft(draft.revision);
 console.log('Disposable visual fixture prepared.');
}
main().catch(error=>{console.error(error instanceof Error?error.message:'Fixture failed');process.exitCode=1;}).finally(closeDb);
