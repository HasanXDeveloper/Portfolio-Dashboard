'use client';
import type {Content,Locale,Widget} from '@/lib/shared/schema';
export function Profile({profile:p,size,locale,preview=false}:{profile:Content['profile'];size:Widget['size'];locale:Locale;preview?:boolean}){
 return <div className="profile-content">
  <div className="profile-overview">{(p.avatar||preview)&&<div className={`profile-photo ${p.avatar?'':'photo-empty'}`} role={p.avatar?undefined:'img'} aria-label={!p.avatar?(locale==='ru'?'Фото профиля не добавлено':'Profile photo not added'):undefined}>{p.avatar&&<img src={p.avatar} width={280} height={340} alt={p.avatarAlt||p.name} fetchPriority="high"/>}</div>}
   <div className="profile-intro">{p.availability&&<span className="availability">{p.availability}</span>}<h1>{p.name||(locale==='ru'?'Портфолио':'Portfolio')}</h1>{p.role?<p className="profile-role">{p.role}</p>:!p.name&&<p className="profile-role muted">{locale==='ru'?'Профиль ещё не опубликован':'Profile not published yet'}</p>}</div>
  </div>
  {size==='L'&&p.bio&&<p className="profile-bio">{p.bio}</p>}
  {size==='L'&&(p.location||p.links.length>0)&&<div className="profile-meta">{p.location&&<span>{p.location}</span>}<div>{p.links.slice(0,3).map(link=><a href={link.url} key={link.label+link.url} target="_blank" rel="noopener noreferrer">{link.label}</a>)}</div></div>}
 </div>;
}
