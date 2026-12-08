# Third-party sources and licenses

The application retains its original architecture and uses adapted, attributed visual snippets listed below. No complete third-party site or paid component was copied. System fonts require no bundled font assets. Exact installed packages and transitive versions are recorded in `package-lock.json`; their license files remain in the distributions.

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

## Visual refactor sources

- **Liquid glass material** adapts CSS/SVG layering from [dpawlikowski/liquid-glass](https://github.com/dpawlikowski/liquid-glass), commit `0e98505`, Copyright (c) 2026 liquid-glass contributors, MIT. Vendored source retains its license. SVG motion is disabled and optics are restricted to selected surfaces. Research and source comparison are documented in [docs/VISUAL_RESEARCH.md](docs/VISUAL_RESEARCH.md).
- **Profile planet** adapts the individual [CSS 3D Lab planet snippet](https://css3dlab.edgarasneverdauskas.com/models/planet/). Copyright (c) 2026 Edgaras Neverdauskas (https://css3dlab.edgarasneverdauskas.com). The snippet HTML/CSS is [MIT](https://github.com/Evirtual/css-3d-lab/blob/main/LICENSES/MIT-snippets.txt). This permission applies to the model snippet; the gallery/tool code uses a separate license and is not included.
- **Technology logos** are curated [Simple Icons](https://github.com/simple-icons/simple-icons/tree/develop/icons) SVGs under CC0 1.0, with full text in [public/icons/LICENSE.md](public/icons/LICENSE.md). Brand marks identify technologies and do not imply endorsement. No full icon runtime is installed.
- **Shared-element interaction reference** is [Motion-Primitives Morphing Dialog](https://github.com/ibelick/motion-primitives/blob/main/components/core/morphing-dialog.tsx), [MIT](https://github.com/ibelick/motion-primitives/blob/main/LICENCE.md). The site's implementation uses the existing Motion dependency and preserves independent project URLs.

React Bits sources were evaluated, including GlassSurface, FluidGlass, GlassIcons, GlareHover and Orb at commit `5427a69`. Their current license is MIT + Commons Clause, not plain MIT. No React Bits implementation is bundled. simple-liquid-glass, CodePen, 21st, Magic UI, Aceternity and Codrops were research references; their implementations/assets were not bundled in that earlier stage. Browser-demo access failures are recorded in the research document.

## Atmosphere and interaction update
- Paper Shaders, Lost Coast Labs Inc., `@paper-design/shaders`0.0.84, Apache-2.0. MeshGradient/GodRays and ShaderMount used directly; uniform mappings adapted from official React adapters. Full LICENSE/NOTICE: components/ui/licenses/PAPER_SHADERS_{LICENSE,NOTICE}. https://github.com/paper-design/shaders
- Magnetic component adapted from ibelick/motion-primitives (MIT,2024). Local pointer events and reduced-effects guards replace upstream global listeners. License: components/ui/licenses/MOTION_PRIMITIVES_LICENSE. https://github.com/ibelick/motion-primitives/blob/main/components/core/magnetic.tsx

## Calm block-card redesign —2026-12-08
GlassLayer, shared WebGL engine and DOM snapshot renderer copied from bilalgursen/liquid-glass at54339a3 (MIT). GlassSurface adapts the stationary GlassCard material; no swell, pull, cursor light or live background. Source files remain verbatim in components/ui/vendor/bilal; LICENSE retained there and in public/licenses/bilal-liquid-glass.txt. https://github.com/bilalgursen/liquid-glass
The previous dpawlikowski CSS material, Paper Shaders background and Magnetic component are no longer used by this release. Their earlier notices document previous releases.

## Water response and weather —2026-12-08
- Pointer-relative ripple geometry adapted from Magic UI RippleButton (MIT,2024). The local version uses only two reusable, faint, finite wavefronts; no button runtime or perpetual ripple background is bundled. Source: https://github.com/magicuidesign/magicui/blob/main/apps/www/registry/magicui/ripple-button.tsx . License: public/licenses/MAGIC_UI_LICENSE.
- Static filled weather icons: Meteocons, Copyright (c)2020–2024 Bas Milius, MIT. Only eleven individual SVGs from production/fill/svg-static are bundled; no icon package or permanent animation runtime. Source: https://github.com/basmilius/meteocons/tree/dev/production/fill/svg-static . License: public/weather/LICENSE.
- Weather model data: Open-Meteo, CC BY4.0 attribution displayed in every populated weather card. Forecast/geocoding: https://open-meteo.com/ and https://open-meteo.com/en/terms . Free endpoint is for noncommercial use; an optional server-only OPEN_METEO_API_KEY supports the customer endpoints. No visitor geolocation or paid service is enabled.

## Utility widgets
- Current weather SVGs and widget controls use Lucide React. Lucide is ISC with Feather portions under MIT. See [retained package license](public/licenses/LUCIDE_LICENSE). The older Meteocons assets documented above are no longer bundled.
- Spotify playback uses the official on-demand [Spotify Embed](https://developer.spotify.com/documentation/embeds/tutorials/creating-an-embed). The app does not download, rehost, or autoplay tracks. Track metadata in the default selection links to the original Spotify recordings.

## MVP polish
- The original white Spotify wordmark is used solely to attribute and link to Spotify content. Source: the [official Full Logo package](https://developer.spotify.com/images/guidelines/design/2024-spotify-full-logo.zip) under the [Spotify branding guidelines](https://developer.spotify.com/documentation/design). Spotify owns the mark. Default artwork is loaded from the providers' oEmbed thumbnail URLs in its original aspect ratio and is not included in the repository.

## Typography and motion
- **Onest Variable** by the Onest Project Authors, SIL OFL 1.1. Onest v11 Cyrillic, Latin and extended Latin WOFF2 distributions from [Google Fonts](https://fonts.google.com/specimen/Onest) are served locally. Copyright and license: [OFL.txt](public/fonts/onest/OFL.txt).
- The finite reveal uses a CSS adaptation of the offset and opacity idea reviewed in [Magic UI Blur Fade](https://github.com/magicuidesign/magicui/blob/main/apps/www/registry/magicui/blur-fade.tsx). MIT notice is retained in [MAGIC_UI_LICENSE](public/licenses/MAGIC_UI_LICENSE). React Bits Silk was a reference only.
