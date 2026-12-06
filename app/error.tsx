'use client';
import Link from 'next/link';
export default function ErrorPage({reset}:{reset:()=>void}){return <main className="error-page"><h1>Не удалось загрузить страницу</h1><p className="muted">Попробуйте ещё раз через несколько секунд.</p><button className="button" onClick={reset}>Повторить</button><Link href="/">На главную</Link></main>;}
