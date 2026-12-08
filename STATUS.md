# Current stage ·2026-12-08

Calendar, Spotify and Quick links added in S/M/L. Default (unpublished) dashboard includes them. Saved owner drafts and public snapshots retain their contents; the owner can add cards in Widgets and layout. Weather uses monochrome Lucide SVGs and the compact city/condition/temperature arrangement. New York and the Open-Meteo cache are unchanged.

Spotify uses the official on-demand player. The app builds the frame URL from validated track IDs and only permits open.spotify.com in frame-src. It sends no requests until Listen, adds no OAuth or autoplay, and keeps a direct track link. Owner music selection is optional. See docs/UTILITY_WIDGETS_RELEASE.md.

39 unit/integration tests, check and standalone build passed. Chromium widths 375/390/1440 passed for all new presets, lazy player and publishing a curated track in a disposable DB. Focused WebKit 375 passed for calendar S/M/L, navigation and player opening. The release is live at https://x0vpn.xyz. Code commit 9109f70, release /srv/portfolio/releases/20261208T171422Z-9109f70, backup /var/backups/portfolio/portfolio-20261208T171424Z.tar.gz. Previous code /srv/portfolio/releases/20261208T135934Z-37b81ed remains available. No owner draft was published.

Live Chromium 390 and 1440: service healthy, weather loaded from Open-Meteo, calendar and shortcuts visible, real Spotify frame HTTP 200 and playback control visible. No JS errors or horizontal overflow. Audio playback itself was not confirmed in headless Chromium. GitHub push exit 128 (missing HTTPS credentials). Push the existing branch normally once authorization is restored.

## Prior stage

Weather cache, auth and presets passed the previous acceptance. Hardware refraction, FPS and a fresh Lighthouse score remain unmeasured. User instructions for direct touch/mouse dragging, preset resize, black background and no visual grips still apply. Earlier deployment and verification details are in docs/WEATHER_RELEASE.md.
