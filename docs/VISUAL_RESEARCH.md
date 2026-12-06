# Исследование визуального слоя · 2026-12-06

Исходники изучались отдельно в `.local/research`. Устанавливать полные UI-библиотеки для отдельных эффектов не требуется. Стек React Grid Layout и Motion уже присутствует.

## Стекло

| Реализация | Лицензия и исходники | Проверенный механизм и вывод |
| --- | --- | --- |
| React Bits GlassSurface | MIT + Commons Clause, David Haz, commit `5427a69`. `src/ts-default/Components/GlassSurface` | SVG displacement и WebGL renderer. Браузерное сравнение исходника на контрастном фоне выявило цветной шов при стандартной дисперсии. Адаптация требует сниженных RGB offsets. |
| React Bits FluidGlass | Та же лицензия, `src/ts-default/Components/FluidGlass` | WebGL-линзы с follow/drag/static; оправдано для одной иллюстрации, слишком тяжело для каждой карточки. |
| React Bits GlassIcons | Та же лицензия, `src/ts-default/Components/GlassIcons` | SVG и WebGL canvas, IntersectionObserver, прерываемый RAF. Для небольшой сетки технологий достаточно локальных SVG. |
| simple-liquid-glass 6.0 | MIT, lucaperullo, commit `63e19ca` | SVG desktop, автоматический WebGL и захват backdrop для iOS/Safari/Firefox. Scene pooling и snapshot cache. Это существенно сложнее старых описаний «CSS-only»; не выбран как общий слой. |
| @dpawlikowski/liquid-glass 0.3 | MIT, commit `0e98505` | Небольшой CSS/SVG слой с RGB edge shadows. Live backdrop через SVG url там, где он работает; копия `--lg-scene-background` как fallback. Выбран для выборочного оптического слоя. |

У dpaw используются `src/core/liquid-glass.css`, `src/core/liquid-glass.svg` и React adapter `src/react/LiquidGlass.tsx`. Рекомендованы статический фильтр без `<animate>`, scale8–12, blur6–10, слабый tint и отсутствие глобальной пульсации. Стандартный белый tint визуально слишком молочный для чёрного Dashboard. Фильтр нужен отдельным небольшим элементам и локальным изображениям, остальным поверхностям — общий лёгкий материал. CSS `@supports` проверяет синтаксис, а не фактическую отрисовку SVG backdrop в Safari. Fallback обязателен.

## Демо и фактическая визуальная проверка

Playwright Chromium1280×850 открыл React Bits, simpleliquidglass, dpaw, Motion-Primitives, CodePen и Codrops. Внешний dpaw demo вернул404. CodePen/Codrops в браузере показали403 challenge; обход не выполнялся. React Bits загрузил оболочку, но preview оставался skeleton. simpleliquidglass показал загрузочный экран. Поэтому сравнение двух стеклянных эффектов выполнено локально по проверенным исходникам.

`.local/research/source-comparison.png` показывает React Bits SVG и dpaw CSS/SVG на одинаковом локальном контрастном фоне. У первого заметны хроматические швы при стандартных offsets, у второго слишком светлый стандартный tint. Это основание настраивать материал вместо копирования defaults.

Motion-Primitives Morphing Dialog открылся, карточка EB27 была раскрыта и проверена визуально. Кадры `.local/research/motion-dialog.png` и `motion-dialog-expanded.png` показывают переход от карточки к панели с backdrop. Исходник `components/core/morphing-dialog.tsx` изучен. Для проекта подходит паттерн `layoutId`, AnimatePresence, portal, Escape и возврат фокуса. Самостоятельная серверная страница проекта сохраняется.

## Источники и решения

- [React Bits](https://reactbits.dev/components/glass-surface) — просмотрены GlassSurface, FluidGlass, GlassIcons, GlareHover, Orb, FadeContent и AnimatedContent. GlareHover использует прямую запись transform/opacity в DOM и прекращает RAF в покое. Orb использует WebGL2 и IntersectionObserver. Полный код не требуется для компактного Dashboard.
- [21st Spline Scene](https://21st.dev/@serafimcloud/components/splite) — открыты demo preview и usage-код. Компонент требует Spline и аккаунт для полного исходника; не выбран.
- [Magic UI Blur Fade](https://magicui.design/docs/components/blur-fade) — изучен небольшой Motion-паттерн входа и in-view. Для общего preset используем уже установленный Motion. [Лицензия MIT](https://github.com/magicuidesign/magicui/blob/main/LICENSE.md).
- [Aceternity Apple Cards Carousel](https://ui.aceternity.com/components/apple-cards-carousel) — изучен переход от списка карточек к подробностям. Полная карусель не нужна для пустого/малого портфолио; использование исходника не требуется.
- [Motion-Primitives Morphing Dialog](https://motion-primitives.com/docs/morphing-dialog) — выбран паттерн shared-element раскрытия. [Исходник](https://github.com/ibelick/motion-primitives/blob/main/components/core/morphing-dialog.tsx), [MIT](https://github.com/ibelick/motion-primitives/blob/main/LICENCE.md).
- [Motion layout animations](https://motion.dev/docs/react-layout-animations) — FLIP/layoutId, вложенная анимационная обёртка внутри элемента движка сетки предотвращает конфликт transform.
- [CodePen Liquid Glass CSS+SVG](https://codepen.io/grenish_rai/pen/pvgJyoY) — HTML/CSS/SVG просмотрены через веб-источник. Браузер заблокирован challenge, лицензия конкретного фрагмента не подтверждена; код не копировался.
- [Codrops Infinite Liquid Glass Grid](https://tympanus.net/codrops/2026/09/08/building-an-infinite-liquid-glass-grid-with-three-js-webgpu-and-tsl/) — изучены SDF края, Fresnel и разделение цветовых каналов. Three/WebGPU-архитектура не подходит для доступного DOM Dashboard; код не копировался.
- [CSS3D Lab planet](https://css3dlab.edgarasneverdauskas.com/models/planet/) — выбран MIT snippet как база локальной сферы профиля. 115 CSS/24 HTML, без JS/WebGL. Только model snippet MIT, остальная галерея имеет другую лицензию. Локально отрисован и проверен `.local/research/planet-demo.png`. Для компактного акцента достаточно адаптированного затенённого billboard-диска и колец с приглушёнными цветами.
- [Simple Icons](https://github.com/simple-icons/simple-icons) —13 официальных SVG сохранены в `public/icons`, CC0. Не подключается runtime icon-cloud/WebGL, названия технологий остаются редактируемым контентом владельца.

Внешние демо не доказывают производительность сайта. FPS и Safari/iOS проверяются отдельно на конечной интеграции. Результаты реальных устройств пока не заявляются.

## Atmosphere update —2026-12-06

Reviewed Paper Shaders' actual ShaderMount, MeshGradient and GodRays GLSL and official React uniform adapters. Version0.0.84 is Apache-2.0, zero runtime dependencies, tree-shakeable. Selected MeshGradient in a six-color near-black palette as flowing silk/veil and GodRays as an owner-selectable alternative. One shared lazy WebGL2 scene,170k/420k pixel budget, low-power context, paused during editing; library includes document visibility and IntersectionObserver. Reduced motion/transparency and low effects skip WebGL entirely. Actual visual results are checked in the local browser acceptance, not inferred from descriptions.

React Bits Dark Veil, Silk, Light Rays, Liquid Chrome and Aurora informed the selection; current Commons-Clause sources were not copied. Paper offers permissive production-ready alternatives without pulling Three/R3F. Shader source/API: https://github.com/paper-design/shaders; runnable catalog https://shaders.paper.design/god-rays and /mesh-gradient. Existing Motion-Primitives Magnetic MIT source adapted with Motion Values and local events. Text appearance uses a restrained word-mask reveal rather than random scrambling of the owner's name.

Additional catalogs reviewed: Uiverse's buttons/glass collection (community, check per-item provenance), Hover.dev (copyright/re-distribution restrictions; no code copied), Awwwards portfolio gallery (inspiration, no assumption of a code license). Previously reviewed 21st/MagicUI/Aceternity/Codrops remain references. Avoided animated conic neon borders and global rainbow gradients because they undermine the black material palette. Links: https://uiverse.io/, https://www.hover.dev/, https://www.awwwards.com/websites/portfolio/ . Awwwards web fetch was unavailable; not claimed as a tested runnable demo.
