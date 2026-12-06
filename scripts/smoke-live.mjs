import {mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';

// Read-only production acceptance. No owner credentials or content mutations.
const origin=process.env.BASE_URL||'https://x0vpn.xyz';
await mkdir('docs/screenshots/refactor-after',{recursive:true});
const browser=await chromium.launch();
try{
 const page=await browser.newPage();
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 for(const width of [375,390,430,768,1024,1440,1920]){
  await page.setViewportSize({width,height:width<600?844:900});
  const response=await page.goto(origin,{waitUntil:'networkidle'});
  if(!response?.ok())throw Error(`HTTP ${response?.status()}`);
  await page.waitForSelector('.site[data-ready=true]');
  await page.waitForTimeout(600);
  if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error(`Overflow at ${width}`);
  await page.screenshot({path:`docs/screenshots/refactor-after/${width}.png`,fullPage:true});
 }
 const privateResponse=await page.request.get(`${origin}/api/admin/content`);
 if(privateResponse.status()!==401)throw Error('Private API must reject guests');
 await page.goto(`${origin}/admin`);
 await page.getByLabel('Пароль').waitFor();
 if(errors.length)throw Error(errors.join('; '));
 console.log(JSON.stringify({origin,widths:7,overflow:false,privateApi:401,login:true,errors}));
}finally{await browser.close();}
