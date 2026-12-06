import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir,copyFile,readFile,writeFile,readdir,rename,rm,chmod } from 'node:fs/promises';
import path from 'node:path';
import Database from 'better-sqlite3';
import { closeDb,dataDir,getDb } from '../lib/server/db';

interface Manifest {schemaVersion:1;createdAt:string;files:Record<string,string>}
async function digest(file:string):Promise<string>{const hash=createHash('sha256');for await(const chunk of createReadStream(file))hash.update(chunk);return hash.digest('hex');}
function argument(name:string):string|undefined{const i=process.argv.indexOf(name);return i<0?undefined:process.argv[i+1];}
function safeEntry(file:string):boolean{return file==='portfolio.sqlite'||/^media\/[a-f0-9-]{36}\.webp$/.test(file);}
async function verify(directory:string):Promise<Manifest>{
 const manifest=JSON.parse(await readFile(path.join(directory,'manifest.json'),'utf8')) as Manifest;
 if(manifest.schemaVersion!==1||!manifest.files||!manifest.files['portfolio.sqlite'])throw new Error('Unsupported or incomplete backup manifest');
 for(const [entry,hash]of Object.entries(manifest.files)){if(!safeEntry(entry)||typeof hash!=='string'||await digest(path.join(directory,entry))!==hash)throw new Error('Backup checksum verification failed');}
 const db=new Database(path.join(directory,'portfolio.sqlite'),{readonly:true});
 try{if(db.pragma('integrity_check',{simple:true})!=='ok')throw new Error('Database integrity check failed');if(db.pragma('user_version',{simple:true})!==1)throw new Error('Unsupported database schema');
  const rows=db.prepare('SELECT filename FROM media_asset').all() as {filename:string}[];for(const row of rows)if(!manifest.files[`media/${row.filename}`])throw new Error('Backup lacks a referenced media file');
 }finally{db.close();}return manifest;
}
async function createBackup(destination:string):Promise<void>{
 const directory=path.resolve(destination);
 if(directory===dataDir()||directory.startsWith(`${dataDir()}${path.sep}`))throw new Error('Store backups outside DATA_DIR');
 await mkdir(directory,{recursive:false,mode:0o700});
 await mkdir(path.join(directory,'media'),{mode:0o700});
 await getDb().backup(path.join(directory,'portfolio.sqlite'));await chmod(path.join(directory,'portfolio.sqlite'),0o600);
 const snapshot=new Database(path.join(directory,'portfolio.sqlite'),{readonly:true});let rows:{filename:string}[];try{rows=snapshot.prepare('SELECT filename FROM media_asset').all() as {filename:string}[];}finally{snapshot.close();}
 const files:Record<string,string>={'portfolio.sqlite':await digest(path.join(directory,'portfolio.sqlite'))};
 for(const row of rows){const entry=`media/${row.filename}`;if(!safeEntry(entry))throw new Error('Invalid media name in database');await copyFile(path.join(dataDir(),entry),path.join(directory,entry));await chmod(path.join(directory,entry),0o600);files[entry]=await digest(path.join(directory,entry));}
 await writeFile(path.join(directory,'manifest.json'),JSON.stringify({schemaVersion:1,createdAt:new Date().toISOString(),files},null,2),{mode:0o600});await verify(directory);
 console.log('Backup created and checksums/database verified. Keep this directory private; it contains credentials.');
}
async function restore(source:string):Promise<void>{
 if(!process.argv.includes('--yes'))throw new Error('Stop the application first, then pass --restore /backup --yes. Existing DATA_DIR will be retained as a rollback directory.');
 const directory=path.resolve(source);if(directory===dataDir()||directory.startsWith(`${dataDir()}${path.sep}`))throw new Error('Backup source must be outside DATA_DIR');
 const manifest=await verify(directory);closeDb();
 const target=dataDir();const staged=`${target}.restore-${Date.now()}`;await mkdir(staged,{recursive:true,mode:0o700});await mkdir(path.join(staged,'media'),{mode:0o700});
 try{for(const entry of Object.keys(manifest.files)){await copyFile(path.join(directory,entry),path.join(staged,entry));await chmod(path.join(staged,entry),0o600);}
  const restored=new Database(path.join(staged,'portfolio.sqlite'));try{restored.prepare('DELETE FROM session').run();restored.prepare('DELETE FROM rate_limit').run();}finally{restored.close();}
  let exists=true;try{await readdir(target);}catch(error){if((error as NodeJS.ErrnoException).code==='ENOENT')exists=false;else throw error;}
  if(exists)await rename(target,`${target}.rollback-${Date.now()}`);await rename(staged,target);
 }catch(error){await rm(staged,{recursive:true,force:true});throw error;}
 console.log('Backup restored. Previous sessions revoked. Set directory ownership for the service user before restarting.');
}
async function main(){const restoreFrom=argument('--restore');if(restoreFrom)return restore(restoreFrom);const verifyOnly=argument('--verify');if(verifyOnly){await verify(path.resolve(verifyOnly));console.log('Backup verified.');return;}const target=argument('--output')||path.join('backups',new Date().toISOString().replaceAll(':','-'));await mkdir(path.dirname(path.resolve(target)),{recursive:true,mode:0o700});await createBackup(target);}
main().catch(error=>{console.error(error instanceof Error?error.message:'Backup operation failed');process.exitCode=1;}).finally(()=>closeDb());
