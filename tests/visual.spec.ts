import {test,expect} from '@playwright/test';

test('mobile direct hold, resize presets, persistence and native scroll',async({browser})=>{
 test.setTimeout(120000);
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,ignoreHTTPSErrors:process.env.VISUAL_HTTPS==='true'});
 try{
  const page=await context.newPage();await page.goto(process.env.BASE_URL||'http://127.0.0.1:3100');await page.waitForSelector('.react-grid-layout');
  const cdp=await context.newCDPSession(page);
  const touch=async(type:'touchStart'|'touchMove'|'touchEnd',x=0,y=0)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:0,radiusX:2,radiusY:2,force:1}]});
  let box=await page.locator('.widget-profile').boundingBox();if(!box)throw Error('Missing profile');
  await touch('touchStart',box.x+35,box.y+55);await page.waitForTimeout(400);for(let n=1;n<=8;n++)await touch('touchMove',box.x+35,box.y+55+n*23);await touch('touchEnd');
  await expect.poll(()=>page.evaluate(()=>localStorage.getItem('portfolio-layout-v1'))).not.toBeNull();
  const resize=page.locator('.react-grid-item').filter({has:page.locator('.widget-profile')}).locator('.react-resizable-handle-se');await resize.scrollIntoViewIfNeeded();box=await resize.boundingBox();if(!box)throw Error('Missing invisible hit area');
  await touch('touchStart',box.x+14,box.y+14);for(let n=1;n<=8;n++)await touch('touchMove',box.x+14,box.y+14+n*23);await touch('touchEnd');
  await expect(page.locator('.widget-profile')).toHaveClass(/size-L/);
  const saved=await page.evaluate(()=>localStorage.getItem('portfolio-layout-v1'));await page.reload();await page.waitForSelector('.react-grid-layout');expect(await page.evaluate(()=>localStorage.getItem('portfolio-layout-v1'))).toBe(saved);
  await page.evaluate(()=>scrollTo(0,0));await touch('touchStart',40,700);for(let n=1;n<=8;n++)await touch('touchMove',40,700-n*25);await touch('touchEnd');await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(0);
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
