export interface GithubRepository {name:string;description:string;url:string;language:string;stars:number;updatedAt:string}
export interface GithubData {username:string;repoCount:number;followers:number;stars:number;sampleSize:number;repositories:GithubRepository[];updatedAt:string|null;status:'ok'|'stale'|'disabled'|'error'|'loading';message?:string}
