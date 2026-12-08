'use client';

import {useEffect, useRef, useState} from 'react';
import {ArrowUpRight, Disc3, Headphones, Shuffle, X} from 'lucide-react';
import {spotifySelection, spotifyTrackId, type SpotifyTrack} from '@/lib/shared/spotify';
import type {Locale, Widget} from '@/lib/shared/schema';

function SpotifyPlayer({track, locale, onClose}: {track: SpotifyTrack; locale: Locale; onClose: () => void}) {
  const ref = useRef<HTMLDialogElement>(null);
  const ru = locale === 'ru';

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className="spotify-dialog"
      aria-label={ru ? 'Плеер Spotify' : 'Spotify player'}
      onCancel={event => {event.preventDefault(); onClose();}}
      onClick={event => {if (event.target === event.currentTarget) onClose();}}
      data-no-drag
    >
      <div className="spotify-dialog-body">
        <header>
          <a href={`https://open.spotify.com/track/${track.id}`} target="_blank" rel="noopener noreferrer">
            {ru ? 'Открыть в Spotify' : 'Open in Spotify'} <ArrowUpRight size={15}/>
          </a>
          <button type="button" className="icon-button" aria-label={ru ? 'Закрыть плеер' : 'Close player'} onClick={onClose}><X size={19}/></button>
        </header>
        <iframe
          src={`https://open.spotify.com/embed/track/${track.id}?theme=0`}
          title={`Spotify · ${track.title}`}
          allow="encrypted-media"
          referrerPolicy="strict-origin-when-cross-origin"
          width="100%"
          height="152"
        />
      </div>
    </dialog>
  );
}

export function Spotify({widget, locale}: {widget: Widget; locale: Locale}) {
  const ru = locale === 'ru';
  const tracks = [...new Map(widget.items.flatMap(item => {
    const id = spotifyTrackId(item.url);
    return id && item.title.trim()
      ? [[id, {id, title: item.title.trim(), artist: item.detail.trim()}] as const]
      : [];
  })).values()];
  const usesSelection = widget.items.length === 0;
  const playlist = usesSelection ? spotifySelection : tracks;
  const [picked, setPicked] = useState<string>();
  const [sample, setSample] = useState(0);
  const [opened, setOpened] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const track = playlist.find(item => item.id === picked) ?? playlist[Math.floor(sample * playlist.length)];

  useEffect(() => {
    setSample(Math.random());
  }, []);

  function shuffle() {
    const others = playlist.filter(item => item.id !== track?.id);
    if (others.length) setPicked(others[Math.floor(Math.random() * others.length)].id);
  }

  if (!track) return <p className="empty-state">{ru ? 'Добавьте ссылки на треки Spotify' : 'Add Spotify track links'}</p>;

  return (
    <div className="spotify-card">
      <div className="spotify-art" aria-hidden="true">
        {widget.image
          ? <img src={widget.image} width={176} height={176} alt="" draggable={false}/>
          : <Disc3 strokeWidth={0.9}/>}
      </div>
      <div className="spotify-meta">
        <div className="spotify-track" aria-live="polite">
          <strong>{track.title}</strong>
          {track.artist && <span>{track.artist}</span>}
        </div>
        <div className="spotify-actions">
          <button ref={trigger} type="button" className="spotify-listen" onClick={() => setOpened(true)}>
            <Headphones size={14}/>{ru ? 'Слушать' : 'Listen'}
          </button>
          {playlist.length > 1 && <button type="button" className="dashboard-widget-button" title={ru ? 'Другой трек' : 'Another track'} aria-label={ru ? 'Другой трек' : 'Another track'} onClick={shuffle}><Shuffle size={14}/></button>}
        </div>
      </div>
      {opened && <SpotifyPlayer track={track} locale={locale} onClose={() => {
        setOpened(false);
        requestAnimationFrame(() => trigger.current?.focus());
      }}/>}
    </div>
  );
}
