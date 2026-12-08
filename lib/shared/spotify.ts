export interface SpotifyTrack {
  id: string;
  title: string;
  artist: string;
}

export const spotifySelection: readonly SpotifyTrack[] = [
  { id: '0ofHAoxe9vBkTCp2UQIavz', title: 'Dreams', artist: 'Fleetwood Mac' },
  { id: '7ouMYWpwJ422jRcDASZB7P', title: 'Knights of Cydonia', artist: 'Muse' },
  { id: '2dLLR6qlu5UJ5gk0dKz0h3', title: 'Royals', artist: 'Lorde' },
  { id: '3ZFTkvIE7kyPt6Nu3PEa7V', title: "Hips Don’t Lie", artist: 'Shakira, Wyclef Jean' },
];

export function spotifyTrackId(value: string): string | null {
  try {
    const url = new URL(value);
    if (url.origin !== 'https://open.spotify.com' || url.username || url.password) return null;
    return /^\/(?:intl-[a-z]{2}(?:-[a-z]{2})?\/)?track\/([a-zA-Z0-9]{22})\/?$/.exec(url.pathname)?.[1] ?? null;
  } catch {
    return null;
  }
}
