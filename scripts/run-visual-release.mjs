import {mkdtemp,cp,rm,access,readFile,chmod} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {randomBytes} from 'node:crypto';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {setTimeout as delay} from 'node:timers/promises';
import {chromium} from 'playwright';
import https from 'node:https';
import http from 'node:http';

await access('.next/standalone/server.js');
const directory=await mkdtemp(join(tmpdir(),'portfolio-visual-'));
const origin='https://127.0.0.1:3143';
const password=randomBytes(32).toString('base64url');
const env={...process.env,DATA_DIR:join(directory,'data'),APP_ORIGIN:origin,NODE_ENV:'production',VISUAL_FIXTURE:'true',DEMO_MODE:'false',NEXT_TELEMETRY_DISABLED:'1',GITHUB_TOKEN:''};
async function command(args,extra={}){
 const child=spawn(process.execPath,args,{env:{...env,...extra},stdio:'inherit'});
 const [code]=await once(child,'exit');
 if(code!==0)throw Error(`Visual validation command exited with ${code}`);
}
let server;let proxy;
try{
 await command(['node_modules/tsx/dist/cli.mjs','scripts/seed-visual-fixture.ts'],{OWNER_PASSWORD:password});
 const release=join(directory,'release');
 await cp('.next/standalone',release,{recursive:true,verbatimSymlinks:true});
 await cp('.next/static',join(release,'.next/static'),{recursive:true});
 await cp('public',join(release,'public'),{recursive:true});
 server=spawn(process.execPath,[join(release,'server.js')],{env:{...env,PORT:'3100',HOSTNAME:'127.0.0.1'},stdio:'inherit'});
 let ready=false;
 for(let attempt=0;attempt<120;attempt++){
  if(server.exitCode!==null)throw Error('Visual server failed to start');
  const response=await fetch('http://127.0.0.1:3100/api/health',{signal:AbortSignal.timeout(2000)}).catch(()=>null);
  if(response?.ok){ready=true;break;}await delay(500);
 }
 if(!ready)throw Error('Visual server timeout');
 const key=join(directory,'tls.key');const certificate=join(directory,'tls.crt');
 const openssl=spawn('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-days','1','-subj','/CN=localhost','-addext','subjectAltName=IP:127.0.0.1','-keyout',key,'-out',certificate],{stdio:'ignore'});
 const [certCode]=await once(openssl,'exit');if(certCode!==0)throw Error('Temporary TLS certificate failed');await chmod(key,0o600);
 proxy=https.createServer({key:await readFile(key),cert:await readFile(certificate)},(request,response)=>{
  const upstream=http.request({hostname:'127.0.0.1',port:3100,path:request.url,method:request.method,headers:{...request.headers,'x-forwarded-proto':'https'}},reply=>{response.writeHead(reply.statusCode,reply.headers);reply.pipe(response);});
  upstream.on('error',()=>{response.writeHead(502);response.end();});request.pipe(upstream);
 });
 await new Promise(resolve=>proxy.listen(3143,'127.0.0.1',resolve));
 await command(['scripts/visual-browser-check.mjs'],{BASE_URL:origin,VISUAL_HTTPS:'true'});
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage({ignoreHTTPSErrors:true});page.setDefaultTimeout(30000);
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  for(const width of [375,390,430,768,1024,1440,1920]){
   await page.setViewportSize({width,height:width<600?844:900});await page.goto(origin);
   await page.waitForSelector('.site[data-ready=true]');
   await page.waitForFunction(()=>!document.querySelector('.clock-value')?.textContent?.includes('—'));
   const time=(await page.locator('.clock-value').textContent()).replace(/\s+/g,'');
   const expected=[0,60000].map(offset=>new Intl.DateTimeFormat('ru',{timeZone:'Asia/Tokyo',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(Date.now()-offset)));
   if(!expected.includes(time))throw Error(`Clock timezone mismatch: ${time}`);
   await page.screenshot({path:`docs/screenshots/refactor-fixture/${width}.png`,fullPage:true});
   if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error(`Overflow at ${width}`);
  }
  await page.setViewportSize({width:390,height:844});
  await page.goto(`${origin}/admin`);await page.getByLabel('Логин').fill('visual-owner');await page.getByLabel('Пароль').fill(password);await page.getByRole('button',{name:'Войти',exact:true}).click();
  await page.getByRole('button',{name:'Открыть меню'}).click();await page.screenshot({path:'docs/screenshots/refactor-fixture/admin-mobile.png',fullPage:true});
  await page.getByRole('button',{name:'Закрыть меню',exact:true}).first().click();
  await page.setViewportSize({width:1440,height:900});await page.screenshot({path:'docs/screenshots/refactor-fixture/admin-desktop.png',fullPage:true});
  await page.getByRole('button',{name:'Опубликовать',exact:true}).click();await page.getByRole('alertdialog').waitFor();await page.screenshot({path:'docs/screenshots/refactor-fixture/admin-confirm.png',fullPage:false});await page.getByRole('alertdialog').getByRole('button',{name:'Отмена',exact:true}).click();await page.waitForSelector('[role=alertdialog]',{state:'detached'});
  if(errors.length)throw Error(errors.join('; '));
  console.log(JSON.stringify({chromiumWidths:7,admin:true,errors}));
 }finally{await browser.close();}
 await command(['node_modules/@playwright/test/cli.js','test','tests/visual.spec.ts','--workers=1','--retries=0','--trace=on','--output=.local/visual-release-tests'],{BASE_URL:origin,VISUAL_HTTPS:'true'});
}finally{
 if(proxy){proxy.closeAllConnections();await new Promise(resolve=>proxy.close(resolve));}
 if(server&&server.exitCode===null){const closed=once(server,'exit');server.kill('SIGTERM');await closed;}
 await rm(directory,{recursive:true,force:true});
}
