'use client';

import {useEffect, useState} from 'react';
import {ChevronLeft, ChevronRight} from 'lucide-react';
import type {Locale, Widget} from '@/lib/shared/schema';

function localDay() {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
}

function Month({year, month, today, locale, step}: {year: number; month: number; today: number; locale: Locale; step: number}) {
  const first = new Date(Date.UTC(year, month, 1));
  const leadingDays = (first.getUTCDay() + 6) % 7;
  const monthLength = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const weekCount = Math.ceil((leadingDays + monthLength) / 7);
  const title = new Intl.DateTimeFormat(locale, {month: 'long', year: 'numeric', timeZone: 'UTC'}).format(first);
  const dayName = new Intl.DateTimeFormat(locale, {weekday: 'short', timeZone: 'UTC'});
  const longDayName = new Intl.DateTimeFormat(locale, {weekday: 'long', timeZone: 'UTC'});
  const fullDate = new Intl.DateTimeFormat(locale, {dateStyle: 'full', timeZone: 'UTC'});
  const weekdays = Array.from({length: 7}, (_, index) => Date.UTC(2024, 0, index + 1));

  return (
    <table className="calendar-month" data-month-step={step} aria-label={title}>
      <thead><tr>{weekdays.map(day => <th key={day} scope="col" aria-label={longDayName.format(day)}>{dayName.format(day)}</th>)}</tr></thead>
      <tbody>
        {Array.from({length: weekCount}, (_, week) => (
          <tr key={week}>
            {weekdays.map((weekday, index) => {
              const day = week * 7 + index - leadingDays + 1;
              if (day < 1 || day > monthLength) return <td key={weekday}/>;
              const date = Date.UTC(year, month, day);
              return <td key={weekday}><time dateTime={new Date(date).toISOString().slice(0, 10)} aria-current={date === today ? 'date' : undefined} aria-label={fullDate.format(date)}>{day}</time></td>;
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Calendar({size, locale}: {size: Widget['size']; locale: Locale}) {
  const ru = locale === 'ru';
  const [today, setToday] = useState<number>();
  const [{offset, step}, setMonth] = useState({offset:0, step:0});
  function go(step: -1 | 1) {setMonth(current => ({offset:current.offset+step, step}));}

  useEffect(() => {
    const refresh = () => setToday(localDay());
    refresh();
    const timer = setInterval(refresh, 60_000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  if (today === undefined) return null;
  const current = new Date(today);
  const shown = new Date(Date.UTC(current.getUTCFullYear(), current.getUTCMonth() + offset, 1));
  const year = shown.getUTCFullYear();
  const month = shown.getUTCMonth();
  const monthLabel = new Intl.DateTimeFormat(locale, {month: 'long', timeZone: 'UTC'});
  const weekday = new Intl.DateTimeFormat(locale, {weekday: 'long', timeZone: 'UTC'}).format(today);
  const todayLabel = ru ? 'Сегодня' : 'Today';

  return (
    <div className="calendar-card">
      <div className="calendar-main">
        <header className="calendar-heading">
          <h2 aria-live="polite">{monthLabel.format(shown)} <span>{year}</span></h2>
          <div className="calendar-nav">
            <button type="button" className="dashboard-widget-button" aria-label={ru ? 'Предыдущий месяц' : 'Previous month'} disabled={offset <= -1200} onClick={() => go(-1)}><ChevronLeft size={14}/></button>
            <button type="button" className="dashboard-widget-button" aria-label={ru ? 'Следующий месяц' : 'Next month'} disabled={offset >= 1200} onClick={() => go(1)}><ChevronRight size={14}/></button>
          </div>
        </header>
        <Month key={`${year}-${month}`} year={year} month={month} today={today} locale={locale} step={step}/>
      </div>
      {(size !== 'S' || offset !== 0) && (
        <div className="calendar-aside">
          {size !== 'S' && <><span>{todayLabel}</span><strong>{current.getUTCDate()}</strong><small>{weekday}</small></>}
          {offset !== 0 && <button type="button" className="calendar-reset" onClick={() => setMonth({offset:0, step:Math.sign(-offset)})}>{ru ? 'К текущему месяцу' : 'This month'}</button>}
        </div>
      )}
      {size === 'L' && <div className="calendar-next">
        <h3>{monthLabel.format(new Date(Date.UTC(year, month + 1, 1)))}</h3>
        <Month key={`${year}-${month+1}`} year={year} month={month + 1} today={today} locale={locale} step={step}/>
      </div>}
    </div>
  );
}
