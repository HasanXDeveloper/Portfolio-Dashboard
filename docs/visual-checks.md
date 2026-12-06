# Visual and browser checks

Environment: Ubuntu 22.04 VPS, Node24.23.0, Playwright1.65.2, Chromium159 headless, device scale1. Screenshots use explicitly labeled development fixtures; they contain no owner claims or production content.

## Stage A
- Initial captures at1440×900,1280×720 and390×844 located clipping in the mobile profile footer, stack last row and GitHub empty label, and an emoji presentation of the brand arrow.
- Root fixed mobile heights, changed the arrow to SVG, and removed initial zero-opacity from the SSR grid.
- The first browser run was interrupted by a Next config server restart; it is not acceptance evidence.
- Fresh multi-width check passed at1440×900,1280×720,768×1024,390×844,1920×1080 with six cards, visible main heading, no page JavaScript errors and no horizontal document overflow.
- All six public Chromium tests passed on 2026-12-06 (2.5 min). Covered pointer drag and resize, persisted positions, reset, keyboard reordering, language switch with reduced motion, project navigation and reload. The direct HTTP project check also warms the development compiler before the click. Final reference screenshot recapture remains pending.

## Reproduction
`BASE_URL=http://127.0.0.1:3000 npx playwright test tests/public.spec.ts` uses an already running development server.
Without BASE_URL, Playwright launches its own server on3100 with development fixtures and isolated `.local/e2e-data`.

Production measurements, Safari/Firefox/Edge, touch hardware, 200% zoom and real-user Core Web Vitals are not covered by the initial Chromium development run.
