export interface SpotifyTrack {
  id: string;
  title: string;
  artist: string;
  artwork?: string;
}

export const spotifySelection: readonly SpotifyTrack[] = [
  { id: '0ofHAoxe9vBkTCp2UQIavz', title: 'Dreams', artist: 'Fleetwood Mac', artwork: 'https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02e52a59a28efa4773dd2bfe1b' },
  { id: '7ouMYWpwJ422jRcDASZB7P', title: 'Knights of Cydonia', artist: 'Muse', artwork: 'https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e0228933b808bfb4cbbd0385400' },
  { id: '2dLLR6qlu5UJ5gk0dKz0h3', title: 'Royals', artist: 'Lorde', artwork: 'https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02187331e276c898d39764cc98' },
  { id: '3ZFTkvIE7kyPt6Nu3PEa7V', title: "Hips Don’t Lie", artist: 'Shakira, Wyclef Jean', artwork: 'https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e0227ddd747545c0d0cfe7595fa' },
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
