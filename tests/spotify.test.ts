import {expect, it} from 'vitest';
import {spotifySelection, spotifyTrackId} from '../lib/shared/spotify';

it('extracts only canonical Spotify track IDs for the fixed player origin', () => {
  const {id} = spotifySelection[0];
  expect(spotifyTrackId(`https://open.spotify.com/intl-de/track/${id}?si=shared`)).toBe(id);
  for (const url of [
    `https://open.spotify.com.example/track/${id}`,
    `https://open.spotify.com@elsewhere.example/track/${id}`,
    `https://user@open.spotify.com/track/${id}`,
    `https://open.spotify.com/embed/track/${id}`,
    `https://open.spotify.com/playlist/${id}`,
    `http://open.spotify.com/track/${id}`,
    `https://open.spotify.com/track/${id}/extra`,
  ]) expect(spotifyTrackId(url)).toBeNull();
});
