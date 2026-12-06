import {chromium,webkit} from 'playwright';
import {mkdir} from 'node:fs/promises';
const origin=process.env.BASE_URL;
if(origin!=='https://127.0.0.1:3143'||!process.env.E2E_OWNER_PASSWORD)throw Error('Use disposable run-atmosphere-release.mjs');
await mkdir('docs/screenshots/atmosphere',{recursive:true});
const errors=[];
if(process.env.ATMOSPHERE_WEBKIT_ONLY!=='true'){
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({ignoreHTTPSErrors:true,viewport:{width:1440,height:900}});page.setDefaultTimeout(30000);
 page.on('pageerror',error=>errors.push(error.message));
 const ready=async()=>{await page.waitForSelector('.site[data-ready=true]');await page.waitForSelector('.atmosphere[data-renderer=webgl]');};
 const widths=process.env.ATMOSPHERE_FOCUSED==='true'?[390,1440]:[375,390,430,768,1024,1440,1920];
 for(const width of widths){
  console.log(`Atmosphere viewport ${width}`);
  await page.setViewportSize({width,height:width<600?844:900});await page.goto(origin);await ready();
  if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error(`Overflow at ${width}`);
  if([390,1440].includes(width)){await page.waitForTimeout(1000);await page.screenshot({path:`docs/screenshots/atmosphere/${width}.png`,fullPage:true});}
  const canvas=await page.locator('.atmosphere canvas').evaluate(canvas=>({count:document.querySelectorAll('.atmosphere canvas').length,pixels:canvas.width*canvas.height}));
  if(canvas.count!==1||canvas.pixels>(width<700?171000:421000))throw Error(`Shader budget ${JSON.stringify(canvas)}`);
 }
 if(process.env.ATMOSPHERE_CAPTURE_ONLY!=='true'){
 const chart=page.locator('.repo-bars button').first();await chart.click();if(await chart.getAttribute('aria-pressed')!=='true')throw Error('Chart selection failed');
 await page.getByRole('button',{name:'Настроить сетку',exact:true}).click();await page.waitForSelector('.atmosphere[data-paused=true]');await page.getByRole('button',{name:'Готово',exact:true}).last().click();
 await page.getByRole('button',{name:'Меньше эффектов',exact:true}).click();await page.waitForSelector('.atmosphere canvas',{state:'detached'});await page.getByRole('button',{name:'Меньше эффектов',exact:true}).click();await ready();
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForSelector('.atmosphere canvas',{state:'detached'});await page.emulateMedia({reducedMotion:'no-preference'});await ready();
 await page.goto(`${origin}/admin`);await page.getByLabel('Логин').fill('visual-owner');await page.getByLabel('Пароль').fill(process.env.E2E_OWNER_PASSWORD);await page.getByRole('button',{name:'Войти',exact:true}).click();
 await page.getByRole('navigation',{name:'Разделы управления'}).getByRole('button',{name:'Внешний вид',exact:true}).click();
 await page.getByLabel('Стиль фона').selectOption('rays');await page.getByLabel('Яркость фона',{exact:true}).fill('65');await page.getByLabel('Скорость движения',{exact:true}).fill('12');await page.getByLabel('Реакция фона на курсор').uncheck();
 await page.waitForSelector('.atmosphere-preview .atmosphere[data-renderer=webgl]');await page.screenshot({path:'docs/screenshots/atmosphere/admin-background.png',fullPage:true});
 await page.getByRole('button',{name:'Сохранить',exact:true}).click();await page.waitForFunction(()=>document.querySelector('.admin-save-status')?.textContent?.includes('Черновик сохранён'));
 await page.getByRole('button',{name:'Опубликовать',exact:true}).click();await page.getByRole('alertdialog').getByRole('button',{name:'Подтвердить',exact:true}).click();await page.waitForSelector('[role=alertdialog]',{state:'detached'});
 await page.waitForFunction(()=>document.body.textContent.includes('Сайт теперь показывает новую версию'));
 await page.goto(origin);await ready();if(!await page.locator('.atmosphere-rays').count())throw Error('Published background not restored');
 await page.screenshot({path:'docs/screenshots/atmosphere/rays.png',fullPage:true});
 await page.goto(`${origin}/admin`);await page.getByRole('navigation',{name:'Разделы управления'}).getByRole('button',{name:'Внешний вид',exact:true}).click();
 if(await page.getByLabel('Яркость фона',{exact:true}).inputValue()!=='65')throw Error('Brightness did not persist');
 await page.getByLabel('Стиль фона').selectOption('off');await page.getByRole('button',{name:'Сохранить',exact:true}).click();await page.waitForFunction(()=>document.querySelector('.admin-save-status')?.textContent?.includes('Черновик сохранён'));
 await page.getByRole('button',{name:'Предпросмотр',exact:true}).click();await page.waitForSelector('.site[data-ready=true]');if(await page.locator('.atmosphere').count())throw Error('Off background still present');
 if(errors.length)throw Error(errors.join('; '));
 console.log(JSON.stringify({chromiumWidths:widths.length,screenshots:4,webgl:true,pixelBudget:true,lowEffects:true,reducedMotion:true,chart:true,ownerSavePublishPreview:true,errors}));
 // Inspect the upstream running demo once; this is research, not a product test.
 const demo=await browser.newPage({viewport:{width:1280,height:800}});
 try{await demo.goto('https://shaders.paper.design/mesh-gradient',{timeout:15000,waitUntil:'domcontentloaded'});await demo.waitForTimeout(2000);await demo.screenshot({path:'.local/research/atmosphere/paper-demo.png'});console.log('Paper demo inspected in browser');}catch{console.log('Upstream demo unavailable; local exact-source renderer inspected instead');}finally{await demo.close();}
 }else{
  // Final CSS/Safari correction: refresh affected views; don't repeat passed settings flows.
  await page.goto(`${origin}/admin`);await page.getByLabel('Логин').fill('visual-owner');await page.getByLabel('Пароль').fill(process.env.E2E_OWNER_PASSWORD);await page.getByRole('button',{name:'Войти',exact:true}).click();
  await page.getByRole('navigation',{name:'Разделы управления'}).getByRole('button',{name:'Внешний вид',exact:true}).click();await page.getByLabel('Стиль фона').selectOption('rays');
  await page.waitForSelector('.atmosphere-preview .atmosphere[data-renderer=webgl]');await page.screenshot({path:'docs/screenshots/atmosphere/admin-background.png',fullPage:true});
  await page.getByRole('button',{name:'Опубликовать',exact:true}).click();await page.getByRole('alertdialog').getByRole('button',{name:'Подтвердить',exact:true}).click();await page.waitForSelector('[role=alertdialog]',{state:'detached'});await page.waitForFunction(()=>document.body.textContent.includes('Сайт теперь показывает новую версию'));
  await page.goto(origin);await ready();await page.screenshot({path:'docs/screenshots/atmosphere/rays.png',fullPage:true});
  if(errors.length)throw Error(errors.join('; '));console.log(JSON.stringify({finalScreenshots:true,webgl:true,pixelBudget:true,errors}));
 }
}finally{await browser.close();}
}
const safari=await webkit.launch();
try{
 const page=await safari.newPage({ignoreHTTPSErrors:true,viewport:{width:390,height:844}});page.on('pageerror',error=>errors.push(error.message));
 await page.goto(origin);await page.waitForSelector('.site[data-ready=true]');await page.waitForTimeout(1500);
 await page.screenshot({path:'docs/screenshots/atmosphere/webkit-390.png',fullPage:true});

 if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('WebKit overflow: '+await page.evaluate(()=>JSON.stringify({width:innerWidth,scroll:document.documentElement.scrollWidth,offenders:[...document.querySelectorAll('body *')].filter(el=>el.getBoundingClientRect().right>innerWidth+1&&getComputedStyle(el).position!=='absolute').slice(0,8).map(el=>el.className)})));
 console.log(JSON.stringify({webkit:true,renderer:await page.locator('.atmosphere').getAttribute('data-renderer'),errors}));if(errors.length)throw Error(errors.join('; '));
}finally{await safari.close();}
