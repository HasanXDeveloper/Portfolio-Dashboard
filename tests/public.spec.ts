import {test,expect} from '@playwright/test';

const layoutKey='portfolio-layout-v1';
// Accessibility flows use the supported reduced-motion mode so intentional edit wiggle cannot delay focus/click stability.
test.beforeEach(async({page})=>{await page.emulateMedia({reducedMotion:'reduce'});});
test('public dashboard renders without errors at key widths',async({page})=>{
 test.setTimeout(120000);
 const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
 for(const [width,height] of [[1440,900],[1280,720],[768,1024],[390,844],[1920,1080]]){
  await page.setViewportSize({width,height});await page.goto('/');
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('article.widget')).toHaveCount(6);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
 }
 expect(errors).toEqual([]);
});
test('visitor customization persists locally and reset restores author layout',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Настроить сетку'}).click();
 await expect(page.locator('.react-grid-layout')).toBeVisible();
 await page.getByRole('button',{name:'Управление с клавиатуры',exact:true}).first().click();
 await page.getByRole('button',{name:'Размер +',exact:true}).first().click();
 await expect.poll(()=>page.evaluate(key=>localStorage.getItem(key),layoutKey)).not.toBeNull();
 const stored=await page.evaluate(key=>localStorage.getItem(key),layoutKey);
 await page.getByRole('button',{name:'Готово',exact:true}).last().click();await page.reload();
 expect(await page.evaluate(key=>localStorage.getItem(key),layoutKey)).toBe(stored);
 await page.getByRole('button',{name:'Настроить сетку'}).click();
 await page.getByRole('button',{name:'Сбросить',exact:true}).click();
 expect(await page.evaluate(key=>localStorage.getItem(key),layoutKey)).toBeNull();
 await page.getByRole('button',{name:'Готово',exact:true}).last().click();
 await expect(page.locator('.bento-grid')).toBeVisible();
});
test('mobile keyboard alternative reorders widgets without page overflow',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/');
 await page.getByRole('button',{name:'Настроить сетку'}).click();
 const before=await page.locator('.widget-projects').boundingBox();
 await page.locator('.widget-projects').getByRole('button',{name:'Управление с клавиатуры'}).click();
 const up=page.getByRole('button',{name:'Переместить выше: Проекты',exact:true});
 await up.focus();await page.keyboard.press('Enter');
 await expect.poll(async()=>{const box=await page.locator('.widget-projects').boundingBox();return box?.y??Infinity;}).toBeLessThan(before!.y);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.getByRole('button',{name:'Готово',exact:true}).last().click();await page.reload();
 const order=await page.evaluate(key=>[...JSON.parse(localStorage.getItem(key)||'{}').layouts.sm].sort((a:{y:number},b:{y:number})=>a.y-b.y)[0].i,layoutKey);
 expect(order).toBeDefined();
});
test('language switching and reduced motion remain usable',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
 await page.getByRole('button',{name:'Switch to English'}).click();
 await expect(page.getByRole('button',{name:'Customize grid'})).toBeVisible();
 await expect(page.locator('html')).toHaveAttribute('lang','en');
 await page.reload();await expect(page.getByRole('button',{name:'Customize grid'})).toBeVisible();
 await page.keyboard.press('Tab');await expect(page.locator('.skip-link')).toBeFocused();
});
test('desktop drag and resize persist after releasing the handle',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/');
 await page.getByRole('button',{name:'Настроить сетку'}).click();
 const handle=page.locator('.widget-profile .drag-handle').first();await expect(handle).toBeVisible();
 const box=await handle.boundingBox();if(!box)throw new Error('Missing drag handle');
 await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();
 await page.mouse.move(box.x+box.width/2+105,box.y+box.height/2+72,{steps:10});await page.mouse.up();
 await expect.poll(()=>page.evaluate(key=>localStorage.getItem(key),layoutKey)).not.toBeNull();
 const moved=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)||'{}').layouts.lg.find((l:{i:string})=>l.i==='profile'),layoutKey);
 expect(moved.x!==0||moved.y!==0).toBe(true);
 const beforeResize=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)||'{}').layouts.lg.find((l:{i:string})=>l.i==='profile').h,layoutKey);
 const resize=page.locator('.react-grid-item').filter({has:page.locator('.widget-profile')}).locator('.react-resizable-handle-se');
 const r=await resize.boundingBox();if(!r)throw new Error('Missing resize handle');
 await page.mouse.move(r.x+r.width/2,r.y+r.height/2);await page.mouse.down();
 await page.mouse.move(r.x+r.width/2,r.y+r.height/2+100,{steps:10});await page.mouse.up();
 await expect.poll(()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)||'{}').layouts.lg.find((l:{i:string})=>l.i==='profile').h,layoutKey)).toBeGreaterThan(beforeResize);
});
test('published project detail link survives direct navigation and reload',async({page})=>{
 test.setTimeout(120000);
 await page.goto('/');const link=page.locator('.project-preview').first();
 test.skip(await link.count()===0,'No published project is configured on this target.');
 const href=await link.getAttribute('href');if(!href)throw new Error('Project URL missing');
 // Check the direct HTTP entry point and let Next finish its first dev compilation.
 const direct = await page.request.get(href, {timeout: 60000});
 expect(direct.status()).toBe(200);
 await link.click();await expect(page.getByRole('dialog')).toBeVisible();
 await page.getByRole('link',{name:'Открыть страницу'}).click();
 await expect(page.locator('.project-page h1')).toBeVisible();
 const title=await page.locator('.project-page h1').textContent();await page.reload();
 await expect(page.locator('.project-page h1')).toHaveText(title||'');
 await page.goto(href);await expect(page.locator('.project-page h1')).toHaveText(title||'');
});
