# Implementation research — 2026-12-06

## Verified package baseline

The npm registry `/<package>/latest` metadata was checked directly; use exact versions and retain the generated lockfile. These are research results, not a claim that every package is installed.

| Package | Stable version observed | Compatibility |
| --- | --- | --- |
| next | 16.5.0 | Node >=20.9; React 19 supported |
| react / react-dom | 19.3.1 | Matching versions required |
| react-grid-layout | 2.4.0 | React >=16.3, bundled TypeScript declarations |
| motion | 15.0.1 | React 18/19 |
| better-sqlite3 | 13.2.0 | Node >=22; use Node 24 LTS |
| zod | 4.6.7 | Runtime boundary validation |
| sharp | 0.35.6 | Node >=20.9 |
| vitest | 5.1.2 | Node 22.12/24/26 |
| @playwright/test | 1.65.2 | Node >=20 |

[Next November security release](https://nextjs.org/blog/november-2026-security-release) patches the 16.x line at 16.4.5; the observed 16.5.0 is newer. Recheck advisories and `npm audit` at release, not merely version age. Keep authorization at each server operation. Do not cache authenticated draft/session responses.
[React versions](https://react.dev/versions) documents the 19.3 line. Registry metadata gives the current patch. Native SQLite binaries must be installed for the deployment OS/architecture; never copy macOS dependencies to Linux.

## Grid API checked against 2.4.0 published declarations

Prefer the v2 API for this new application; the [official README](https://github.com/react-grid-layout/react-grid-layout) also documents `/legacy` if migrating existing v1 code. Do not install `@types/react-grid-layout` for v2.

```tsx
import { Responsive, useContainerWidth, verticalCompactor } from 'react-grid-layout';
import type { Layout, ResponsiveLayouts } from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';

// Inside a client component. Keep SSR content visible in a CSS grid fallback.
const { width, containerRef, mounted } = useContainerWidth({ measureBeforeMount: true });
const onChange = (_layout: Layout, next: ResponsiveLayouts) => setLayouts(next);
return <div ref={containerRef}>{mounted && <Responsive
  width={width} layouts={layouts}
  breakpoints={{ desktop: 1100, tablet: 700, mobile: 0 }}
  cols={{ desktop: 12, tablet: 6, mobile: 2 }}
  rowHeight={72} margin={[16, 16]} containerPadding={[0, 0]}
  compactor={verticalCompactor}
  dragConfig={{ enabled: editing && width >= 700, handle: '.drag-handle', bounded: true }}
  resizeConfig={{ enabled: editing && width >= 700, handles: ['se'] }}
  onLayoutChange={onChange}
>{children}</Responsive>}</div>;
```

`Responsive` uses flat `rowHeight`, `margin`, `containerPadding`, and `cols`; `gridConfig` is for the non-responsive `GridLayout` component. `Layout` is a readonly array. Callback items must not be mutated. Grid child elements need stable keys matching `i`; wrap custom widget components in a plain `div` so refs, styles, and pointer handlers reach a DOM node.
Use the latest layout ref and the final callback layout to persist on `onDragStop`/`onResizeStop`, not every movement. A breakpoint callback gives `(name, cols)`. Buttons for reorder/resize are required separately; pointer drag is not keyboard accessibility. Disable free dragging on mobile. Storage needs schema/layout versions and validated dimensions. Lazy-load editing code; serve public content in SSR HTML.

## Glass comparison

| Approach | License/source | Browser and cost tradeoff | Decision |
| --- | --- | --- | --- |
| Original CSS border/highlight + moderate `backdrop-filter` | [MDN behavior documentation](https://developer.mozilla.org/en-US/docs/Web/CSS/backdrop-filter); no source copied | Modern cross-browser blur; zero new dependency; blur cost grows with area | Adopt, with no-filter fallback |
| React displacement component | [rdev/liquid-glass-react](https://github.com/rdev/liquid-glass-react), MIT, Max Rovensky | React integration; SVG distortion is absent in Safari/Firefox according to upstream; additional runtime work | Evaluated, not copied/installed |
| SVG filter + layered CSS refraction | [nordify/css-liquid-glass](https://github.com/nordify/css-liquid-glass), MIT, Nordify | Chromium refraction; Safari/iOS/Firefox get frosted fallback; extra compositing and filters | Evaluated, defer until profiling proves affordable |

Use black page background, localized imagery behind a few translucent surfaces, thin lit borders, and restrained highlights. Do not animate blur. Disable filters while dragging and in low-effects mode. Container queries select compact/full widget details. Browser visual checks and traces determine cost; no performance measurement has been made by this research task.

## Motion and persistence

[Motion React](https://motion.dev/docs/react): import from `motion/react`; use one spring preset. [Reduced motion](https://motion.dev/docs/react-accessibility): `MotionConfig reducedMotion="user"` plus CSS `prefers-reduced-motion`. [Bundle guide](https://motion.dev/docs/react-reduce-bundle-size): lazy animation features or small hooks where appropriate; avoid shipping layout editor features on initial public load.
[better-sqlite3](https://github.com/WiseLibs/better-sqlite3): one server process, persistent disk, WAL, foreign keys, busy timeout, prepared statements. Transactions should atomically validate revision, write snapshot, and switch published pointer. Use the driver backup API, not a live-file copy without the WAL. Keep uploads and DB outside the source/build directory. Public reads use an explicitly projected published snapshot.
