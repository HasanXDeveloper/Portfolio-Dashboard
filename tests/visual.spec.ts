import {test,expect} from '@playwright/test';

const layoutKey='portfolio-layout-v1';
test('mobile long press, real touch drag, resize and persistence',async({browser})=>{
 test.setTimeout(120000);
 const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,ignoreHTTPSErrors:process.env.VISUAL_HTTPS==='true'});
 const page=await context.newPage();
 try{
  await page.goto(process.env.BASE_URL||'http://127.0.0.1:3100',{waitUntil:'domcontentloaded'});
  await expect(page.locator('.bento-grid')).toBeVisible();
  await expect(page.locator('.site')).toHaveAttribute('data-ready','true');
  const session=await context.newCDPSession(page);
  const profile=await page.locator('.widget-profile').boundingBox();
  if(!profile)throw Error('Missing profile');
  const touch=async(type:'touchStart'|'touchMove'|'touchEnd',x=0,y=0)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1,radiusX:5,radiusY:5,force:1}]});
  await touch('touchStart',profile.x+60,profile.y+45);
  await page.waitForTimeout(650);
  await touch('touchEnd');
  await expect(page.locator('.react-grid-layout')).toBeVisible();
  const handle=await page.locator('.widget-profile .drag-handle').boundingBox();
  if(!handle)throw Error('Missing touch handle');
  const startX=handle.x+handle.width/2,startY=handle.y+handle.height/2;
  await touch('touchStart',startX,startY);
  for(let step=1;step<=8;step++)await touch('touchMove',startX,startY+step*20);
  await touch('touchEnd');
  await expect.poll(()=>page.evaluate(key=>localStorage.getItem(key),layoutKey)).not.toBeNull();
  const before=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)!).layouts.sm.find((item:{i:string})=>item.i==='profile'),layoutKey);
  expect(before.y).toBeGreaterThan(0);
  const item=page.locator('.react-grid-item').filter({has:page.locator('.widget-profile')});
  await item.scrollIntoViewIfNeeded();
  const resize=await item.locator('.react-resizable-handle-se').boundingBox();
  if(!resize)throw Error('Missing touch resize');
  const x=resize.x+resize.width/2,y=resize.y+resize.height/2;
  await touch('touchStart',x,y);
  for(let step=1;step<=6;step++)await touch('touchMove',x,y+step*12);
  await touch('touchEnd');
  await expect.poll(()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)!).layouts.sm.find((entry:{i:string})=>entry.i==='profile').h,layoutKey)).toBeGreaterThan(before.h);
  await page.getByRole('button',{name:'Готово',exact:true}).last().click();
  const saved=await page.evaluate(key=>localStorage.getItem(key),layoutKey);
  await page.reload();
  expect(await page.evaluate(key=>localStorage.getItem(key),layoutKey)).toBe(saved);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.evaluate(()=>scrollTo(0,0));
  await expect(page.locator('.site')).toHaveAttribute('data-ready','true');
  await touch('touchStart',40,700);
  for(let step=1;step<=8;step++)await touch('touchMove',40,700-step*20);
  await touch('touchEnd');
  await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(0);
 }finally{await context.close();}
});
test('project morph dialog traps focus, closes with Escape and keeps deep link',async({page})=>{
 test.setTimeout(120000);
 // Keep this keyboard/focus check independent of software WebGL on the VPS.
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/');
 await expect(page.locator('.site')).toHaveAttribute('data-ready','true');
 const link=page.locator('.project-preview').first();
 test.skip(await link.count()===0,'No published project on target');
 await link.click();
 await expect(page.getByRole('dialog')).toBeVisible();
 await expect(page.getByRole('button',{name:'Закрыть проект'})).toBeFocused();
 const href=await page.getByRole('link',{name:'Открыть страницу'}).getAttribute('href');
 expect(href).toContain('/projects/');
 await page.keyboard.press('Escape');
 await expect(page.getByRole('dialog')).toHaveCount(0);
 await expect(link).toBeFocused();
 await page.goto(href!);await expect(page.locator('.project-page h1')).toBeVisible();
});
