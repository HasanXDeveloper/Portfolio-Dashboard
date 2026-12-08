# Design system pass · 2026-12-08

Local Onest variable type, two stationary reflected folds, single entry reveal and contextual icon, calendar, music and dialog motion implemented. Existing owner motion setting and system preference gate animations. Existing preset grid and glass renderer stay in place. See docs/DESIGN_SYSTEM_RELEASE.md.

40 tests, lint/typecheck and final production build passed. WebKit 390 and Chromium 390/1440 passed fonts, foreground motion, static backdrop and live OS preference changes. The final focused project focus-restoration and owner switch scenarios passed. Deployment pending.

# Previous release · 2026-12-08

Reviewed the live site at 390 and 1440. The first-publication shell now keeps profile, weather, calendar, music and projects. The published layout and widget catalogue remain owner-controlled. Header and footer links were revised, empty cards share Lucide icon treatment, and the empty portrait frame stays in the owner preview. Spotify uses the original wordmark, attributed provider cover art, a clear play button, and a short track list at L. The official frame still requires an explicit action.

40 tests, lint/typecheck and production build passed. Chromium 320/390/1440, WebKit 390 and the published-fixture flow passed. Live at https://x0vpn.xyz, code b5f4a5e, release /srv/portfolio/releases/20261208T172937Z-b5f4a5e and backup /var/backups/portfolio/portfolio-20261208T172938Z.tar.gz. Previous release /srv/portfolio/releases/20261208T171422Z-9109f70 retained. Live 390/1440 health, weather, artwork, layout and Spotify Embed HTTP 200 passed. Playback audio itself remains unverified. No owner draft was published.

GitHub push attempted to origin feature/portfolio-dashboard and failed with missing HTTPS authentication (exit 128). Commits remain local. See docs/MVP_POLISH_RELEASE.md and docs/screenshots/mvp.

## Earlier work

See docs/UTILITY_WIDGETS_RELEASE.md and docs/WEATHER_RELEASE.md for previous releases. Persistent SQLite and rollback remain in place. Drag/resize presets and touch gestures are maintained by the existing grid. Hardware refraction, FPS and a fresh Lighthouse score remain unmeasured.
