import { readFile,stat } from 'node:fs/promises';
import { bootstrapOwner } from '../lib/server/auth';
import { closeDb } from '../lib/server/db';

function argument(name:string):string|undefined{const i=process.argv.indexOf(name);return i<0?undefined:process.argv[i+1];}
async function hiddenPrompt(label:string):Promise<string>{
 if(!process.stdin.isTTY)throw new Error('Use an interactive terminal, OWNER_PASSWORD, or --password-file with mode 600.');
 process.stdout.write(label);process.stdin.setRawMode(true);process.stdin.resume();process.stdin.setEncoding('utf8');
 return new Promise((resolve,reject)=>{let value='';const cleanup=()=>{process.stdin.off('data',onData);process.stdin.setRawMode(false);process.stdin.pause();process.stdout.write('\n');};const onData=(chunk:string)=>{for(const ch of chunk){if(ch==='\u0003'){cleanup();reject(new Error('Cancelled'));return;}if(ch==='\r'||ch==='\n'){cleanup();resolve(value);return;}if(ch==='\u007f'||ch==='\b')value=value.slice(0,-1);else if(ch>=' '&&value.length<256)value+=ch;}};process.stdin.on('data',onData);});
}
async function main(){
 const username=argument('--username');if(!username)throw new Error('Usage: npm run bootstrap -- --username owner [--reset] [--password-file /protected/file]');
 let password=process.env.OWNER_PASSWORD;delete process.env.OWNER_PASSWORD;
 const passwordFile=argument('--password-file');
 if(passwordFile){const metadata=await stat(passwordFile);if((metadata.mode&0o077)!==0)throw new Error('Password file must not be readable by group or others (chmod 600).');password=(await readFile(passwordFile,'utf8')).trimEnd();}
 if(!password){password=await hiddenPrompt('Password (14–256 characters, hidden): ');const again=await hiddenPrompt('Confirm password: ');if(password!==again)throw new Error('Passwords do not match.');}
 await bootstrapOwner(username,password,process.argv.includes('--reset'));password='';
 console.log('Owner credentials saved. All previous sessions revoked. Log in at /admin.');
}
main().catch(error=>{console.error(error instanceof Error?error.message:'Bootstrap failed');process.exitCode=1;}).finally(()=>closeDb());
