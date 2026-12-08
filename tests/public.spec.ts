import {test,expect} from '@playwright/test';
test('dashboard is compact, directly editable and bounded across viewports',async({page})=>{
 test.setTimeout(120000);const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
 for(const width of [375,390,430,768,1024,1440,1920]){
  await page.setViewportSize({width,height:900});await page.goto('/');await expect(page.locator('.react-grid-layout')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await expect(page.getByRole('button',{name:'Настроить сетку',exact:true})).toHaveCount(0);
 }
 expect(errors).toEqual([]);
});
test('language, keyboard block sizes, movement and persistence remain accessible',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');await expect(page.locator('.react-grid-layout')).toBeVisible();
 const card=page.locator('.widget-profile');await card.focus();await page.keyboard.press('Alt+-');await expect(card).toHaveClass(/size-S/);
 await page.keyboard.press('Alt+=');await expect(card).toHaveClass(/size-M/);
 await page.keyboard.press('Alt+ArrowDown');const saved=await page.evaluate(()=>localStorage.getItem('portfolio-layout-v1'));expect(saved).not.toBeNull();
 await page.reload();await expect(page.locator('.react-grid-layout')).toBeVisible();expect(await page.evaluate(()=>localStorage.getItem('portfolio-layout-v1'))).toBe(saved);
 await page.getByRole('button',{name:/Switch to English/}).click();await expect(page.locator('html')).toHaveAttribute('lang','en');
 await page.reload();await expect(page.locator('html')).toHaveAttribute('lang','en');
 await page.locator('.widget-profile').focus();await page.keyboard.press('Alt+Home');
 expect(await page.evaluate(()=>{const data=JSON.parse(localStorage.getItem('portfolio-layout-v1')||'{}');return data.layouts?.lg?.every((item:{w:number;h:number})=>[3,6].includes(item.w)&&[3,6].includes(item.h));})).toBe(true);
});
