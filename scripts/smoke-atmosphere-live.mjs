import {chromium} from 'playwright';
const origin=process.env.BASE_URL||'https://x0vpn.xyz';
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage();page.setDefaultTimeout(30000);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 for(const width of [390,1440]){
  await page.setViewportSize({width,height:width<700?844:900});await page.goto(origin);
  await page.waitForSelector('.site[data-ready=true]');await page.waitForSelector('.atmosphere[data-renderer=webgl]');
  if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error(`Live overflow at ${width}`);
  await page.screenshot({path:`docs/screenshots/atmosphere/live-${width}.png`,fullPage:true});
 }
 if((await page.request.get(`${origin}/api/health`)).status()!==200)throw Error('Live health failed');
 if((await page.request.get(`${origin}/api/admin/content`)).status()!==401)throw Error('Private API exposed');
 await page.goto(`${origin}/admin`);await page.getByLabel('Пароль').waitFor();
 if(errors.length)throw Error(errors.join('; '));
 console.log(JSON.stringify({origin,widths:2,webgl:true,overflow:false,health:200,privateApi:401,login:true,errors}));
}finally{await browser.close();}
