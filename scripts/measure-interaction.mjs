import {chromium} from 'playwright';
const base=process.env.BASE_URL||'https://x0vpn.xyz';
const browser=await chromium.launch();
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 await page.goto(base,{waitUntil:'networkidle'});
 await page.waitForSelector('.site[data-ready=true]');
 await page.getByRole('button',{name:/^(Настроить сетку|Customize grid)$/}).click();
 await page.waitForSelector('.react-grid-layout');
 await page.bringToFront();await page.waitForTimeout(500);
 const handle=await page.locator('.widget-profile .drag-handle').boundingBox();
 if(!handle)throw Error('Missing drag handle');
 const x=handle.x+handle.width/2,y=handle.y+handle.height/2;
 await page.mouse.move(x,y);
 await page.evaluate(()=>{
  const state=window.__interaction={frames:[],tasks:[],last:0,active:true};
  state.observer=new PerformanceObserver(list=>{state.tasks.push(...list.getEntries().map(entry=>entry.duration));});
  state.observer.observe({entryTypes:['longtask']});
  requestAnimationFrame(function tick(time){if(state.last)state.frames.push(time-state.last);state.last=time;if(state.active)requestAnimationFrame(tick);});
 });
 await page.mouse.down();
 await page.mouse.move(x+110,y+120,{steps:30});
 await page.mouse.up();await page.waitForTimeout(400);
 const result=await page.evaluate(()=>{
  const state=window.__interaction;state.active=false;state.observer.disconnect();
  const frames=state.frames.sort((a,b)=>a-b);
  return {visibility:document.visibilityState,samples:frames.length,medianFrameMs:frames[Math.floor(frames.length/2)]||null,p95FrameMs:frames[Math.floor(frames.length*.95)]||null,longTasks:state.tasks.length,maxLongTaskMs:Math.max(0,...state.tasks)};
 });
 console.log(JSON.stringify({url:base,browser:await browser.version(),viewport:'1440x900',cpuThrottle:1,recording:false,...result}));
 await page.getByRole('button',{name:/^(Сбросить|Reset)$/}).click();
}finally{await browser.close();}
