import {chromium,webkit} from 'playwright';
import {mkdir} from 'node:fs/promises';
const origin=process.env.BASE_URL;
if(origin!=='https://127.0.0.1:3143'||!process.env.E2E_OWNER_PASSWORD)throw Error('Use run-calm-release.mjs (disposable DB only)');
await mkdir('docs/screenshots/calm',{recursive:true});
const errors=[];
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({ignoreHTTPSErrors:true,viewport:{width:1440,height:900}});page.setDefaultTimeout(20000);
 page.on('pageerror',error=>errors.push(error.message));
 const ready=async()=>{await page.waitForSelector('.site[data-ready=true]');await page.waitForSelector('.react-grid-layout');};
 await page.goto(origin);await ready();
 for(const width of [375,390,430,768,1024,1440,1920]){
  console.log(`Viewport ${width}`);
  await page.setViewportSize({width,height:width<700?844:900});await ready();await page.waitForTimeout(100);
  if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error(`Overflow at ${width}`);
  if([390,1440].includes(width)){await page.waitForTimeout(800);await page.screenshot({path:`docs/screenshots/calm/${width}.png`,fullPage:true});}
 }
 if(await page.getByRole('button',{name:'Настроить сетку',exact:true}).count())throw Error('Edit button remains');
 if(await page.locator('.profile-sculpture,.accessibility-toggle,.widget-tools,.floating-controls').count())throw Error('Old decoration/controls remain');
 const marker=await page.locator('.react-resizable-handle').first().evaluate(el=>({opacity:getComputedStyle(el).opacity,after:getComputedStyle(el,'::after').display}));
 if(marker.opacity!=='0'||marker.after!=='none')throw Error('Visible resize decoration');
 await page.setViewportSize({width:1440,height:900});await page.goto(origin);await ready();
 const card=page.locator('.widget-profile');let box=await card.boundingBox();
 await page.mouse.move(box.x+30,box.y+55);await page.mouse.down();await page.mouse.move(box.x+30,box.y+260,{steps:12});
 if(await page.locator('.react-grid-placeholder').isVisible())throw Error('Gray placeholder remains');
 await page.mouse.up();
 let saved=await page.evaluate(()=>localStorage.getItem('portfolio-layout-v1'));if(!saved)throw Error('Direct mouse drag not saved');
 const small=()=>page.locator('.widget-profile');await small().focus();await page.keyboard.press('Alt+-');await page.waitForSelector('.widget-profile.size-S');
 await page.screenshot({path:'docs/screenshots/calm/profile-small.png',fullPage:false});
 const handle=page.locator('.react-grid-item').filter({has:small()}).locator('.react-resizable-handle-se');box=await handle.boundingBox();
 await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.mouse.move(box.x+box.width/2+330,box.y+box.height/2+220,{steps:15});await page.mouse.up();
 await page.waitForSelector('.widget-profile.size-L');
 await page.screenshot({path:'docs/screenshots/calm/profile-large.png',fullPage:false});
 saved=await page.evaluate(()=>localStorage.getItem('portfolio-layout-v1'));await page.reload();await ready();if(await page.evaluate(()=>localStorage.getItem('portfolio-layout-v1'))!==saved)throw Error('Layout persistence failed');
 const valid=await page.evaluate(()=>{const data=JSON.parse(localStorage.getItem('portfolio-layout-v1'));return Object.entries(data.layouts).every(([bp,items])=>items.every(item=>(bp==='sm'?[1,2]:[3,6]).includes(item.w)&&[3,6].includes(item.h)));});if(!valid)throw Error('Non-preset size persisted');
 // Review complete compositions at all supported preset sizes, rather than stretching one card.
 for(const [name,keys] of [['S',['Alt+-','Alt+-']],['M',['Alt+=']],['L',['Alt+=']]]){
  const cards=page.locator('article.widget');for(let n=0;n<await cards.count();n++){await cards.nth(n).focus();for(const key of keys)await page.keyboard.press(key);}
  await page.waitForTimeout(200);await page.screenshot({path:`docs/screenshots/calm/variants-${name}.png`,fullPage:true});
 }
 await page.evaluate(value=>localStorage.setItem('portfolio-layout-v1',value),saved);await page.reload();await ready();
 // Actual same-gesture mobile hold/drag; vertical pan must remain native.
 const touchContext=await browser.newContext({ignoreHTTPSErrors:true,viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 try{
  const mobile=await touchContext.newPage();mobile.setDefaultTimeout(20000);mobile.on('pageerror',error=>errors.push(error.message));await mobile.goto(origin);await mobile.waitForSelector('.react-grid-layout');
  const cdp=await touchContext.newCDPSession(mobile);
  const touch=async(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:0,radiusX:2,radiusY:2,force:1}]});
  box=await mobile.locator('.widget-profile').boundingBox();let x=box.x+35,y=box.y+55;
  await touch('touchStart',x,y);await mobile.waitForTimeout(400);for(let step=1;step<=8;step++){await touch('touchMove',x,y+step*23);await mobile.waitForTimeout(30);}await touch('touchEnd');
  if(!await mobile.evaluate(()=>localStorage.getItem('portfolio-layout-v1')))throw Error('Same-gesture touch drag not saved');
  await mobile.evaluate(()=>scrollTo(0,0));box=await mobile.locator('.widget-clock').boundingBox();
  await touch('touchStart',40,650);for(let step=1;step<=8;step++)await touch('touchMove',40,650-step*25);await touch('touchEnd');await mobile.waitForTimeout(300);
  if(await mobile.evaluate(()=>scrollY)===0)throw Error('Native scrolling blocked');
  console.log('Touch hold/drag and native scroll passed');
 }finally{await touchContext.close();}
 // Normal click still opens a real project, despite links being draggable.
 await page.goto(origin);await ready();await page.emulateMedia({reducedMotion:'reduce'});await page.locator('.project-preview').first().click();await page.getByRole('dialog').waitFor();await page.keyboard.press('Escape');await page.waitForSelector('dialog[open]',{state:'detached'});
 // The owner chooses the exact same designed sizes and publishes the layout.
 await page.goto(`${origin}/admin`);await page.getByLabel('Логин').fill('visual-owner');await page.getByLabel('Пароль').fill(process.env.E2E_OWNER_PASSWORD);await page.getByRole('button',{name:'Войти',exact:true}).click();
 await page.getByRole('navigation',{name:'Разделы управления'}).getByRole('button',{name:'Виджеты и сетка',exact:true}).click();await page.getByRole('tab',{name:'Компоновка сетки'}).click();
 const sizeSelect=page.getByLabel('Размер: Профиль',{exact:true});await sizeSelect.selectOption('S');
 await page.getByRole('button',{name:'Опубликовать',exact:true}).click();await page.getByRole('alertdialog').getByRole('button',{name:'Подтвердить',exact:true}).click();await page.waitForFunction(()=>document.body.textContent.includes('Сайт теперь показывает новую версию'));
 await page.goto(origin);await ready();
 await page.screenshot({path:'docs/screenshots/calm/owner-layout.png',fullPage:false});
 if(errors.length)throw Error(errors.join('; '));
 console.log(JSON.stringify({chromiumWidths:7,mouseDrag:true,presetResize:true,persistence:true,touch:true,nativeScroll:true,project:true,ownerPresetPublish:true,markers:false,errors}));
}finally{await browser.close();}
const safari=await webkit.launch();
try{const page=await safari.newPage({ignoreHTTPSErrors:true,viewport:{width:390,height:844}});page.on('pageerror',error=>errors.push(error.message));await page.goto(origin);await page.waitForSelector('.react-grid-layout');await page.waitForTimeout(500);await page.screenshot({path:'docs/screenshots/calm/webkit-390.png',fullPage:false});if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('WebKit overflow');if(errors.length)throw Error(errors.join('; '));console.log('WebKit passed');}finally{await safari.close();}
