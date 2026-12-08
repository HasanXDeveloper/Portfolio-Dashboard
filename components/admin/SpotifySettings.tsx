'use client';

import {Plus, Trash2} from 'lucide-react';
import {spotifyTrackId} from '@/lib/shared/spotify';
import type {Widget} from '@/lib/shared/schema';
import {Field, MediaField} from './Fields';
import type {MediaAsset} from './api';

export function SpotifySettings({widget, media, onChange}: {
  widget: Widget;
  media: MediaAsset[];
  onChange: (patch: Partial<Widget>) => void;
}) {
  const {items} = widget;
  function update(index: number, patch: Partial<Widget['items'][number]>) {
    onChange({items: items.map((item, position) => position === index ? {...item, ...patch} : item)});
  }

  return (
    <div className="admin-fields">
      <p className="admin-help">Без своих треков карточка показывает подборку сайта. Для своей подборки добавьте названия и ссылки формата https://open.spotify.com/track/…</p>
      <MediaField label="Обложка карточки" value={widget.image} alt={widget.imageAlt} onChange={(image, imageAlt) => onChange({image, imageAlt})} media={media}/>
      {items.map((item, index) => (
        <div className="admin-item-card" key={index}>
          <div className="admin-item-title">
            <strong>Трек {index + 1}</strong>
            <button className="icon-button danger" type="button" aria-label={`Удалить трек ${index + 1}`} onClick={() => onChange({items: items.filter((_, position) => position !== index)})}><Trash2 size={16}/></button>
          </div>
          <Field label="Трек" value={item.title} maxLength={150} onChange={title => update(index, {title})}/>
          <Field label="Исполнитель" value={item.detail} maxLength={500} onChange={detail => update(index, {detail})}/>
          <Field label="Ссылка на трек Spotify" value={item.url} maxLength={2048} onChange={url => update(index, {url})}/>
          {item.url && !spotifyTrackId(item.url) && <p className="admin-help">Нужна прямая ссылка на трек с open.spotify.com. Эта запись пропущена.</p>}
        </div>
      ))}
      <button className="button" type="button" disabled={items.length >= 30} onClick={() => onChange({items: [...items, {title:'', detail:'', date:'', url:'', status:'operational'}]})}><Plus size={16}/>Добавить трек</button>
    </div>
  );
}
