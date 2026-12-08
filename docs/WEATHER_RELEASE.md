# Water, rim highlights and weather ·2026-12-08

## Change
The chosen default weather city is New York, USA (40.71427,-74.00597). It does not describe the owner's residence. The bundled legacy clock slot now displays weather without rewriting stored layouts or snapshots. Custom clock widgets remain available. Weather has three block presets: S=current conditions; M=horizontal overview; L=overview, wind/humidity/feels-like and six forecast intervals in the location's timezone. In narrow M cards the extra metrics are omitted for legibility.

The owner selects a city under Widgets → Weather → city search, then publishes through the existing revision-safe workflow. Unsaved preview uses an authenticated same-origin route. Public weather accepts only visible published widget IDs, never visitor-provided locations. There is no visitor geolocation. Missing data has a neutral state; stale data is labeled and discarded after six hours.

Weather uses fixed Open-Meteo forecast/geocoding hosts, validated/size-bounded responses, a six-second timeout,15-minute SQLite cache, five-minute failure backoff and request coalescing. Public SSR reads cached data immediately; a provider outage does not block the page. No schema migration or new external dependency is needed. Free Open-Meteo endpoints are for noncommercial use; optional server-only OPEN_METEO_API_KEY selects customer endpoints for commercial subscriptions. Attribution remains on each populated card.

Material follows the existing bilalgursen/liquid-glass adapter. Pointer presses no longer show the keyboard focus outline; keyboard focus remains visible. Two thin, very faint water rings expire after720ms (+90ms second wave delay). No idle animation, array of old ripples or per-frame React state. Reduced motion and owner motion settings disable the response. Fixed silver glints sit on opposing edges; the backdrop is darker and stationary. Tech chips and large contact cards receive more distinct surfaces; real content and links are retained.

## Ready sources and licenses
- Magic UI RippleButton source inspected; adapted pointer-relative geometry only, MIT notice retained in public/licenses/MAGIC_UI_LICENSE.
- Meteocons static filled icon source inspected; eleven individual MIT SVGs (~44KB on disk), public/weather/LICENSE. No animated weather runtime or full icon package.
- Open-Meteo forecast/geocoding docs and terms inspected; a real API probe for New York returned status=ok, timezone America/New_York and six forecast entries. All screenshots with invented temperatures are explicitly labeled test fixtures in an isolated temporary database and never published to production.

## Acceptance
-38 unit/integration tests passed, including New York backward defaults, parallel request coalescing, cache/backoff/stale expiry, provider body limits, no fabricated errors, published-only public access, authenticated search and same-origin preview.
- Check/typecheck and production build passed. Existing Editor.tsx internal navigation lint warning remains; no lint errors.
- Targeted production-browser pass: Chromium390/1440, S/M/L desktop compositions, pointer focus vs keyboard focus, finite water-ring lifecycle, reduced motion, actual mouse drag, invisible-corner resize, persistence, real CDP touch hold/drag and native scroll. Owner city search/publish passed in a disposable HTTPS harness. No JS errors.
- WebKit390 passed. Narrow375 S/M/L passed in Chromium after correcting a12px overflow in the large mobile forecast; only mobile spacing changed. Final packaged build (exit0) passed375 S/M/L in both Chromium and WebKit, without overflow or JS errors. Screenshots: docs/screenshots/weather (explicit test fixtures).
- A real New York Open-Meteo probe passed against a separate temporary database. Production data was not used for tests.
- No new Lighthouse/FPS score claimed. Hardware refraction on an actual iPhone remains unmeasured; software rendering uses the existing CSS fallback.

## Deployment
- Live https://x0vpn.xyz, code37b81ed, release /srv/portfolio/releases/20261208T135934Z-37b81ed.
- Persistent data retained; backup /var/backups/portfolio/portfolio-20261208T135934Z.tar.gz. Previous66483c5 release retained for rollback. Owner draft was not published or replaced with fixtures.
- Read-only live390/1440 acceptance passed: health200, private city search401, New York weather statusok with America/New_York timezone, no overflow or JS errors. live-* screenshots contain actual production weather; other screenshots use explicitly labeled isolated fixtures.
- Normal GitHub push failed with missing HTTPS Username (exit128); code and documentation commits are local. Deployment succeeded independently. No force push or unrelated DNS changes.

Source completeness was corrected in37b81ed: Weather.tsx and its renderer are tracked. The identical tested build was reinstalled under the complete source commit; health check passed.
