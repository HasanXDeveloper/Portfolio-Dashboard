'use client';
import {useState,type FormEvent} from 'react';
import {useRouter} from 'next/navigation';
import Link from 'next/link';
import {ArrowLeft,ArrowRight,LockKeyhole} from 'lucide-react';
import {api} from './api';
import {GlassSurface} from '@/components/ui/GlassSurface';

export function Login(){const router=useRouter();const [busy,setBusy]=useState(false);const [error,setError]=useState('');
 async function submit(event:FormEvent<HTMLFormElement>){event.preventDefault();const form=new FormData(event.currentTarget);setBusy(true);setError('');try{await api('/api/auth/login','POST',{username:form.get('username'),password:form.get('password')});router.refresh();}catch(e){setError(e instanceof Error?e.message:'Не удалось войти.');setBusy(false);}}
 return <main className="admin-login"><Link href="/" className="admin-back"><ArrowLeft size={16}/> На сайт</Link><GlassSurface variant="panel" className="admin-login-card"><div className="admin-login-symbol"><LockKeyhole size={22}/></div><p className="eyebrow">ВАШЕ ПРОСТРАНСТВО</p><h1>Вход в управление</h1><p className="muted">Проекты, идеи и детали — под вашим контролем.</p><form onSubmit={submit}><div className="admin-field"><label htmlFor="username">Логин</label><input id="username" name="username" autoComplete="username" required maxLength={64} autoCapitalize="none" autoCorrect="off"/></div><div className="admin-field"><label htmlFor="password">Пароль</label><input id="password" name="password" type="password" autoComplete="current-password" required maxLength={256}/></div>{error&&<p role="alert" className="admin-alert error">{error}</p>}<button disabled={busy} className="button primary" type="submit">{busy?'Входим…':'Войти'}<ArrowRight size={16}/></button></form><p className="admin-login-note">Доступ только для владельца портфолио.</p></GlassSurface></main>;
}
