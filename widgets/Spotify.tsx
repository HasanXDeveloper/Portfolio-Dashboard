'use client';

import {useEffect, useRef, useState} from 'react';
import {ArrowUpRight, ChevronRight, Disc3, ListMusic, Play, Shuffle, X} from 'lucide-react';
import {spotifySelection, spotifyTrackId, type SpotifyTrack} from '@/lib/shared/spotify';
import type {Locale, Widget} from '@/lib/shared/schema';
import {CardEmpty} from '@/components/dashboard/CardEmpty';

const trackUrl = (id: string) => `https://open.spotify.com/track/${id}`;

function Artwork({source}: {source?: string}) {
  const [failed, setFailed] = useState(false);
  return (
    <span className="spotify-art" aria-hidden="true">
      {source && !failed
        ? <img src={source} width={176} height={176} alt="" draggable={false} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setFailed(true)}/>
        : <Disc3 strokeWidth={1.4}/>}
    </span>
  );
}

function SpotifyPlayer({track, locale, onClose}: {track: SpotifyTrack; locale: Locale; onClose: () => void}) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const [loaded, setLoaded] = useState(false);
  const ru = locale === 'ru';

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    close.current?.focus();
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
          <a href={trackUrl(track.id)} target="_blank" rel="noopener noreferrer">
            {ru ? 'Открыть в Spotify' : 'Open in Spotify'} <ArrowUpRight size={15}/>
          </a>
          <button ref={close} type="button" className="dashboard-widget-button" aria-label={ru ? 'Закрыть плеер' : 'Close player'} onClick={onClose}><X size={19}/></button>
        </header>
        <div className="spotify-embed">
          {!loaded && <p role="status">{ru ? 'Загружаем плеер…' : 'Loading player…'}</p>}
          <iframe
            src={`https://open.spotify.com/embed/track/${track.id}?theme=0`}
            title={`Spotify · ${track.title}`}
            allow="encrypted-media"
            referrerPolicy="strict-origin-when-cross-origin"
            width="100%"
            height="152"
            onLoad={() => setLoaded(true)}
          />
        </div>
      </div>
    </dialog>
  );
}

export function Spotify({widget, locale}: {widget: Widget; locale: Locale}) {
  const ru = locale === 'ru';
  const tracks = new Map<string, SpotifyTrack>();
  for (const item of widget.items) {
    const id = spotifyTrackId(item.url);
    if (id && item.title.trim()) tracks.set(id, {id, title: item.title.trim(), artist: item.detail.trim()});
  }
  const playlist = widget.items.length ? [...tracks.values()] : spotifySelection;
  const [picked, setPicked] = useState<string>();
  const [sample, setSample] = useState(0);
  const [opened, setOpened] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const track = playlist.find(item => item.id === picked) ?? playlist[Math.floor(sample * playlist.length)];

  useEffect(() => {
    setSample(Math.random());
  }, []);

  if (!track) return <CardEmpty icon={ListMusic}>{ru ? 'Треки пока не добавлены' : 'No tracks added yet'}</CardEmpty>;

  const others = playlist.filter(item => item.id !== track.id);
  const listen = ru ? 'Слушать' : 'Listen';
  const shuffle = ru ? 'Другой трек' : 'Another track';
  const artwork = widget.image || track.artwork;
  const expanded = widget.size === 'L' && others.length > 0;

  return (
    <div data-track-changed={Boolean(picked)} className={`spotify-card ${expanded ? 'spotify-with-tracks' : ''}`}>
      <a className="spotify-brand" href={trackUrl(track.id)} target="_blank" rel="noopener noreferrer" data-no-drag aria-label={ru ? 'Открыть трек в Spotify' : 'Open track in Spotify'}>
        <img src="/icons/spotify-wordmark.svg" width={76} height={22} alt="Spotify"/>
        <ArrowUpRight size={13} aria-hidden="true"/>
      </a>
      <div className="spotify-feature">
        <a className="spotify-cover-link" href={trackUrl(track.id)} target="_blank" rel="noopener noreferrer" data-no-drag aria-label={`Spotify · ${track.title}`}>
          <Artwork key={track.id+artwork} source={artwork}/>
        </a>
        <div className="spotify-track" aria-live="polite">
          <div className="spotify-track-copy" key={track.id}>
            <strong title={track.title}>{track.title}</strong>
            {track.artist && <span title={track.artist}>{track.artist}</span>}
          </div>
        </div>
        <div className="spotify-actions">
          <button ref={trigger} type="button" className="spotify-listen" aria-haspopup="dialog" onClick={() => setOpened(true)}>
            <Play size={14} fill="currentColor" aria-hidden="true"/><span>{listen}</span>
          </button>
          {others.length > 0 && (
            <button type="button" className="dashboard-widget-button spotify-shuffle" title={shuffle} aria-label={shuffle} onClick={() => setPicked(others[Math.floor(Math.random() * others.length)].id)}>
              <Shuffle size={16} aria-hidden="true"/>
            </button>
          )}
        </div>
      </div>
      {expanded && (
        <ul className="spotify-tracks" aria-label={ru ? 'Другие треки' : 'Other tracks'}>
          {others.slice(0, 3).map(item => (
            <li key={item.id}>
              <button type="button" onClick={() => {setPicked(item.id); trigger.current?.focus();}}>
                <span><strong>{item.title}</strong>{item.artist && <small>{item.artist}</small>}</span>
                <ChevronRight size={14} aria-hidden="true"/>
              </button>
            </li>
          ))}
        </ul>
      )}
      {opened && <SpotifyPlayer track={track} locale={locale} onClose={() => {
        setOpened(false);
        requestAnimationFrame(() => trigger.current?.focus());
      }}/>}
    </div>
  );
}
