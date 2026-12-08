import {mkdtemp,cp,rm,access,readFile,chmod} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {randomBytes} from 'node:crypto';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {setTimeout as delay} from 'node:timers/promises';
import https from 'node:https';
import http from 'node:http';

await access('.next/standalone/server.js');
const directory=await mkdtemp(join(tmpdir(),'portfolio-visual-'));
const origin='https://127.0.0.1:3143';
const password=randomBytes(32).toString('base64url');
const env={...process.env,DATA_DIR:join(directory,'data'),APP_ORIGIN:origin,NODE_ENV:'production',VISUAL_FIXTURE:'true',ATMOSPHERE_FIXTURE:'true',CALM_FIXTURE:'true',DEMO_MODE:'false',NEXT_TELEMETRY_DISABLED:'1',GITHUB_TOKEN:''};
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
 if(process.env.CALM_IMAGE_DRAG_ONLY)await command(['node_modules/@playwright/test/cli.js','test','tests/direct-image-drag.spec.ts','--workers=1','--retries=0'],{BASE_URL:origin,VISUAL_HTTPS:'true'});
 else if(process.env.CALM_TOUCH_ONLY)await command(['node_modules/@playwright/test/cli.js','test','tests/visual.spec.ts','--grep','mobile direct','--workers=1','--retries=0'],{BASE_URL:origin,VISUAL_HTTPS:'true'});
 else await command(['scripts/calm-browser-check.mjs'],{BASE_URL:origin,VISUAL_HTTPS:'true',E2E_OWNER_PASSWORD:password});
}finally{
 if(proxy){proxy.closeAllConnections();await new Promise(resolve=>proxy.close(resolve));}
 if(server&&server.exitCode===null){const closed=once(server,'exit');server.kill('SIGTERM');await closed;}
 await rm(directory,{recursive:true,force:true});
}
