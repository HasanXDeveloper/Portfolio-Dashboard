export interface MediaAsset { id:string; url:string; alt:string; width:number; height:number; bytes?:number; createdAt:string }
export interface Version { id:string; createdAt:string }
export class ApiError extends Error {
  constructor(message:string, public code:string, public status:number) { super(message); }
}
export async function api<T>(url:string, method='GET', value?:unknown):Promise<T> {
  const form=value instanceof FormData;
  const response=await fetch(url,{method,credentials:'same-origin',cache:'no-store',headers:value&&!form?{'Content-Type':'application/json'}:undefined,body:value?(form?value:JSON.stringify(value)):undefined});
  const result=await response.json().catch(()=>({error:{message:'Сервер вернул неполный ответ. Попробуйте ещё раз.',code:'RESPONSE'}}));
  if(!response.ok){const detail=Array.isArray(result.error?.details)?result.error.details.map((d:{path:string;message:string})=>`${d.path}: ${d.message}`).join('; '):'';throw new ApiError([result.error?.message||'Не удалось выполнить запрос.',detail].filter(Boolean).join(' '),result.error?.code||'REQUEST',response.status);}
  return result as T;
}
export function downloadJson(value:unknown,name:string) {
  const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}));
  const anchor=document.createElement('a');anchor.href=url;anchor.download=name;anchor.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function dateLabel(value:string|null|undefined) { return value?new Intl.DateTimeFormat('ru',{dateStyle:'medium',timeStyle:'short'}).format(new Date(value)):'Ещё не было'; }
