# Third-party sources and licenses

The application uses original layout and glass styling. No complete third-party site, paid component, generated external script, font, or image was copied. System fonts require no bundled font assets. Exact installed packages and transitive versions are recorded in `package-lock.json`; their license files remain in the distributions.

## Package sources

| Package | License | Upstream |
| --- | --- | --- |
| Next.js | MIT | https://github.com/vercel/next.js/blob/canary/license.md |
| React / React DOM | MIT | https://github.com/facebook/react/blob/main/LICENSE |
| react-grid-layout | MIT | https://github.com/react-grid-layout/react-grid-layout/blob/master/LICENSE |
| react-resizable | MIT | https://github.com/react-grid-layout/react-resizable/blob/master/LICENSE |
| Motion | MIT | https://github.com/motiondivision/motion/blob/main/LICENSE.md |
| better-sqlite3 | MIT | https://github.com/WiseLibs/better-sqlite3/blob/master/LICENSE |
| SQLite | Public domain | https://www.sqlite.org/copyright.html |
| Zod | MIT | https://github.com/colinhacks/zod/blob/main/LICENSE |
| Sharp | Apache-2.0 | https://github.com/lovell/sharp/blob/main/LICENSE |
| Vitest | MIT | https://github.com/vitest-dev/vitest/blob/main/LICENSE.md |
| Playwright | Apache-2.0 | https://github.com/microsoft/playwright/blob/main/LICENSE |

This inventory documents the selected stack; entries do not imply that optional packages are installed. Update it when adding assets or dependencies. Native image dependencies retain their own licenses in installed distributions.

## Design research, no copied implementation

- [MDN `backdrop-filter`](https://developer.mozilla.org/en-US/docs/Web/CSS/backdrop-filter): behavior and compatibility reference. Original CSS implements a modest blur, transparent surface, border, and local highlight; no MDN code excerpt is incorporated.
- [liquid-glass-react](https://github.com/rdev/liquid-glass-react), Copyright 2025 MAX ROVENSKY, [MIT](https://github.com/rdev/liquid-glass-react/blob/master/LICENSE): evaluated React/SVG refraction. Not copied or installed; upstream notes partial Safari/Firefox support.
- [css-liquid-glass](https://github.com/nordify/css-liquid-glass), Copyright (c) 2026 Nordify, [MIT](https://github.com/nordify/css-liquid-glass/blob/main/LICENSE): evaluated SVG/CSS refraction. Not copied or installed; its font assets were not used.
- [Motion documentation](https://motion.dev/docs/react) and [React Grid Layout documentation](https://github.com/react-grid-layout/react-grid-layout): API references for library integration.

No claim of an exact reproduction of Apple's system Liquid Glass is made. Apple names are descriptive references, not this site's brand or bundled assets.
