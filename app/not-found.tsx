import Link from 'next/link';
export default function NotFound(){return <main className="error-page"><span className="eyebrow">404 / NOT FOUND</span><h1>Здесь пока пусто</h1><p className="muted">Страница не найдена или ещё не опубликована.</p><Link className="button primary" href="/">Вернуться на главную</Link></main>;}
