# Typography, light and motion

The interface now uses locally hosted Onest Variable for Russian and English, with a system fallback and the complete SIL OFL 1.1 notice. Three unmodified WOFF2 subsets are available. The browser requests the subsets for the text it renders, so the common Russian view uses Cyrillic and Latin, about 50 KB combined before transfer encoding. Hierarchy separates the profile title, card labels, quiet metadata and tabular numeric displays.

The near-black backdrop adds two stationary reflected folds. One concentrates at the upper corner to give the glass something local to refract. The other fades out under the lower edge. Appearance settings still control the direction, intensity and off state. The asset uses simple paths and gradients in one SVG. There is no shader loop or pointer tracking on the background.

The initial grid uses one short stagger on its inner content. Calendar navigation moves the date table in the direction of travel. A new Spotify selection reveals the cover and track information, while the control and live region stay mounted. Previous and next, play, shuffle, external links and the language control use individually directed icon feedback. The Spotify dialog enters once and project details use the existing Motion spring and shared elements when enabled. The grid engine still owns drag and resize transforms. Motion follows the owner switch and the system preference.

Sources examined include the [Onest specimen](https://fonts.google.com/specimen/Onest), [Motion accessibility and MotionConfig](https://motion.dev/docs/react-accessibility), [Magic UI Blur Fade source](https://raw.githubusercontent.com/magicuidesign/magicui/main/apps/www/registry/magicui/blur-fade.tsx) and [React Bits Silk source](https://raw.githubusercontent.com/DavidHDev/react-bits/main/src/content/Backgrounds/Silk/Silk.jsx). Blur Fade's offset and opacity pattern informed the local CSS reveal. The background uses an original, static SVG composition. No additional client package or remote font request was added.

40 tests, lint/typecheck and standalone build passed. Playwright covered WebKit at 390 px and Chromium at 390/1440 px. Both engines loaded local Cyrillic and Latin, showed the stationary backdrop, and ran the finite entry, calendar, track and modal animations. Switching the OS reduced-motion preference disabled motion immediately and persisted across reload without hydration errors. Chromium also checked icon focus, layout dragging and persistence. Browser fixture data remained isolated in a temporary SQLite/HTTPS harness.

A focused final run verified that project dialog focus returns to its initiating link, and that turning motion off in the owner panel applies to the published snapshot.


The VPS release b34fff5 is live with the previous release retained for rollback. Live Chromium verification at 390 and 1440 px confirmed local fonts, the stationary asset, working weather, no horizontal overflow or JavaScript errors, and reduced motion. Screenshots are in docs/screenshots/design. Regular GitHub push returned exit 128 because HTTPS authorization is unavailable on the VPS.
