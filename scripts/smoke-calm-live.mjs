import {chromium} from 'playwright';
const origin=process.env.BASE_URL||'https://x0vpn.xyz';
const browser=await chromium.launch();
try{
 const page=await browser.newPage();const errors=[];page.on('pageerror',error=>errors.push(error.message));
 for(const width of [390,1440]){
  await page.setViewportSize({width,height:width<700?844:900});await page.goto(origin);await page.waitForSelector('.site[data-ready=true]');await page.waitForSelector('.react-grid-layout',{state:'attached'});
  if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('Live overflow');
  if(await page.locator('.profile-sculpture,.floating-controls,.widget-tools').count())throw Error('Old decoration remains');
  if(await page.getByRole('button',{name:'Настроить сетку',exact:true}).count())throw Error('Edit button remains');
  await page.screenshot({path:`docs/screenshots/calm/live-${width}.png`,fullPage:false});
 }
 if((await page.request.get(`${origin}/api/health`)).status()!==200)throw Error('Health failed');
 if((await page.request.get(`${origin}/api/admin/content`)).status()!==401)throw Error('Private API exposed');
 if(errors.length)throw Error(errors.join('; '));
 console.log(JSON.stringify({origin,widths:2,overflow:false,noOldControls:true,health:200,privateApi:401,errors}));
}finally{await browser.close();}
