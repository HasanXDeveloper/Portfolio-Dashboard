import {test,expect} from '@playwright/test';
test('dragging a project cover moves its card rather than a native image ghost',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');await page.waitForSelector('.react-grid-layout');
 const image=page.locator('.widget-projects .project-art img').first();test.skip(await image.count()===0,'No project cover on target');
 await image.scrollIntoViewIfNeeded();const box=await image.boundingBox();if(!box)throw Error('Missing cover');
 await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.mouse.move(box.x+box.width/2,box.y+box.height/2+200,{steps:12});await page.mouse.up();
 await expect.poll(()=>page.evaluate(()=>localStorage.getItem('portfolio-layout-v1'))).not.toBeNull();
 await expect(page.locator('.site')).toBeVisible();await expect(page.getByRole('dialog')).toHaveCount(0);
});
