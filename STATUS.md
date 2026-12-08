# Current stage ·2026-12-08

Calendar, Spotify and Quick links added in S/M/L. Default (unpublished) dashboard includes them. Saved owner drafts and public snapshots retain their contents; the owner can add cards in Widgets and layout. Weather uses monochrome Lucide SVGs and the compact city/condition/temperature arrangement. New York and the Open-Meteo cache are unchanged.

Spotify uses the official on-demand player. The app builds the frame URL from validated track IDs and only permits open.spotify.com in frame-src. It sends no requests until Listen, adds no OAuth or autoplay, and keeps a direct track link. Owner music selection is optional. See docs/UTILITY_WIDGETS_RELEASE.md.

39 unit/integration tests, check and standalone build passed. Chromium widths 375/390/1440 passed, including calendar, layout presets, lazy player and publishing a curated track in a disposable DB. This stage is pending live deployment and remote push.

# Previous release
2026-12-08 · feature/portfolio-dashboard. Water/rim/weather stage deployed and verified.

## Production / access
- Live37b81ed: https://x0vpn.xyz. Release /srv/portfolio/releases/20261208T135934Z-37b81ed; backup /var/backups/portfolio/portfolio-20261208T135934Z.tar.gz. Rollback code66483c5 remains /srv/portfolio/releases/20261208T104121Z-66483c5. Data /var/lib/portfolio preserved; owner profile remains unpublished.
- Owner owner; private password /etc/portfolio/owner-password (600), environment /etc/portfolio/environment. Never print credentials or run tests on production data.
- GitHub normal push attempted2026-12-08 after release; exit128: missing HTTPS Username (terminal prompts disabled). Origin HasanXDeveloper/Portfolio-Dashboard, branch feature/portfolio-dashboard. Code/report commits remain local; no force push.

## Completed code
- Near-black stationary background, fixed silver rim glints, pointer focus glow removed; keyboard focus retained. Two faint finite water rings adapted from MIT Magic UI; no continuous animation. Bilal glass optics remain stationary with software/reduced-transparency fallback.
- User explicitly chose New York for default weather (not owner residence). Cached Open-Meteo model data, MIT static Meteocons icons, distinct S/M/L weather, owner city search and existing preview/publish workflow. Published-only public endpoint, bounded provider responses,6s timeout,15min TTL,5min backoff,6h stale limit; no geolocation or fabricated forecasts.
- Legacy bundled clock displays weather without DB migration or snapshot writes. Custom clocks remain in catalog. Admin labels/presets agree. Tech chips and large real contact actions refined.
- Direct mouse/touch hold dragging and invisible corner preset resize preserved. No planet, decorative grips, edit mode/button, gray placeholder, dock or shader background.

## Verification
-38 unit/integration tests passed, including6 weather/security/cache tests. Check/typecheck and production build passed; one existing Editor.tsx lint warning only.
- Chromium390/1440: S/M/L, finite wave/reduced motion, actual mouse drag/resize/reload, CDP same-gesture touch hold/native scroll, owner city search/publish passed. WebKit390 passed; no JS errors.
- Final packaged build exit0; narrow375 S/M/L passed in Chromium and WebKit after12px overflow fix. Real New York provider probe passed using a disposable DB.
- Live390/1440 passed: health200, private city search401, weather ok/New York/America/New_York, no overflow or JS errors. /tmp/weather-live.log; live-* screenshots are real production data.
- docs/WEATHER_RELEASE.md, THIRD_PARTY_NOTICES.md, README and screenshots updated. New Lighthouse/FPS/hardware iPhone refraction not measured; no90+/60FPS claim.

## Continuation / limits
1. Stage complete on VPS. GitHub push still needs repository authorization; send existing feature/portfolio-dashboard commits normally after access is restored. Do not hunt secrets or force push.
2. No further broad tests or build needed for this release. Logs: /tmp/weather-tests.log, /tmp/weather-build-final.log, /tmp/weather-shipping-build.log, /tmp/weather-qa-final.log, /tmp/weather-packaged-qa.log, /tmp/weather-deploy.log.
3. Hardware iPhone refraction/FPS and a fresh Lighthouse score remain unmeasured. Keep the existing capability fallback; do not promise90+/60FPS. Preserve direct hold/drag, invisible preset resize and no edit/grip/planet/shader decorations.
