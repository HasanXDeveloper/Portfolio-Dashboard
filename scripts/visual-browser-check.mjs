// Run against an isolated development/demo server, never a production content editor.
import {webkit,firefox} from 'playwright';
import {mkdir} from 'node:fs/promises';
const base=process.env.BASE_URL||'http://127.0.0.1:3100';
const output='docs/screenshots/refactor-fixture';
await mkdir(output,{recursive:true});
for(const [name,engine] of [['webkit',webkit],['firefox',firefox]]){
 const browser=await engine.launch();
 try{
  const page=await browser.newPage({reducedMotion:'no-preference',ignoreHTTPSErrors:process.env.VISUAL_HTTPS==='true'});
  page.setDefaultTimeout(15000);page.setDefaultNavigationTimeout(60000);
  const errors=[];page.on('pageerror',error=>{errors.push(error.message);console.error(name,'pageerror',error.message);});page.on('requestfailed',request=>console.error(name,'requestfailed',request.url(),request.failure()?.errorText));
  for(const width of [375,390,430,768,1024,1440,1920]){
   await page.setViewportSize({width,height:width<600?844:900});
   await page.goto(base,{waitUntil:'domcontentloaded',timeout:90000});
   console.log(name,'viewport',width);
   await page.waitForSelector('.site[data-ready=true]').catch(async error=>{console.error('client diagnostics',await page.locator('.site').getAttribute('data-ready').catch(()=>null));await page.screenshot({path:'.local/visual-browser-failed.png',fullPage:true});throw error;});
   await page.waitForFunction(()=>!document.querySelector('.clock-value')?.textContent?.includes('—'));
   if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error(`${name}: overflow at ${width}`);
   if([375,390,1440].includes(width))await page.screenshot({path:`${output}/${name}-${width}.png`,fullPage:true});
  }
  const stack=page.getByRole('article',{name:'Технологии по категориям',exact:true});
  await stack.getByRole('button',{name:'Server',exact:true}).click();
  await stack.locator('.tech-item').nth(2).waitFor({state:'detached'});
  if(await stack.locator('.tech-item').count()!==2)throw Error('Large Tech Stack category filter failed');
  await stack.getByRole('button',{name:'Все',exact:true}).click();
  await page.getByRole('button',{name:'Настроить сетку',exact:true}).click();
  await page.waitForSelector('.react-grid-layout');
  await page.bringToFront();await page.waitForTimeout(500);
  const handle=await page.locator('.widget-profile .drag-handle').boundingBox();
  if(!handle)throw Error('Missing drag handle');
  await page.evaluate(()=>{window.__visualFrames={samples:[],last:0,active:true};requestAnimationFrame(function frame(time){const value=window.__visualFrames;if(value.last)value.samples.push(time-value.last);value.last=time;if(value.active)requestAnimationFrame(frame);});});
  await page.mouse.move(handle.x+handle.width/2,handle.y+handle.height/2);
  await page.mouse.down();
  await page.mouse.move(handle.x+handle.width/2+100,handle.y+handle.height/2+100,{steps:30});
  await page.mouse.up();
  await page.waitForTimeout(300);
  const frameTiming=await page.evaluate(()=>{const value=window.__visualFrames;value.active=false;const sorted=value.samples.sort((a,b)=>a-b);return {visibility:document.visibilityState,samples:sorted.length,medianMs:sorted[Math.floor(sorted.length/2)]||null,p95Ms:sorted[Math.floor(sorted.length*.95)]||null};});
  await page.waitForFunction(()=>!!localStorage.getItem('portfolio-layout-v1'));
  await page.getByRole('button',{name:'Готово',exact:true}).last().click();
  const project=page.locator('.project-preview').first();
  if(await project.count()){
   await project.click();await page.getByRole('dialog').waitFor();
   await page.keyboard.press('Escape');
   await page.waitForSelector('dialog',{state:'detached'});
   await page.screenshot({path:`${output}/${name}-restored.png`,fullPage:true});
  }
  if(errors.length)throw Error(`${name}: ${errors.join('; ')}`);
  console.log(JSON.stringify({browser:name,widths:7,overflow:false,drag:true,modal:true,frameTiming,errors}));
 }finally{await browser.close();}
}
