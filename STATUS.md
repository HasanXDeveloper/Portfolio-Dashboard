# Status
2026-12-08. Ветка feature/portfolio-dashboard. Активный этап: спокойный дизайн и карточки-блоки без режима редактирования.

## Production / доступ
- Пока live6900169/source3cac5e2: https://x0vpn.xyz, portfolio+Caddy. /srv/portfolio/releases/20261206T193211Z-3cac5e2. Backup /var/backups/portfolio/portfolio-20261206T193211Z.tar.gz. Данные /var/lib/portfolio сохранены; owner ещё не публиковал профиль.
- Владелец owner; приватный пароль /etc/portfolio/owner-password (600). Backend/API/SQLite/auth/snapshot/media сохраняются.
- GitHub HTTPS push раньше блокировался отсутствием авторизации; gh/connector отсутствовали. Не force push/не искать секреты.

## Новый запрос
- Удалить избыточные стили/анимации, planet, edit button/dock/панель/видимые drag-resize grips и серый placeholder.
- Взять материал https://github.com/bilalgursen/liquid-glass. Source54339a3 MIT, просмотрены GlassCard/GlassLayer/engine. Три core-файла скопированы verbatim в components/ui/vendor/bilal; LICENSE сохранён. Одна общая WebGL2 context, stationary Card optics, live/swell/pull/cursorLight выключены.
- Фон теперь неподвижный silver/charcoal SVG. Paper dependency/renderer, Magnetic, старый CSS material удалены. Global CSS полностью заменён спокойным визуальным слоем.
- Профиль без планеты/иконки: нейтральная рамка для реального owner avatar. Profile/Projects вынесены в отдельные компоненты с разными композициями S/M/L; clock digital vs analogue pair, tech marks/chips/category collection, GitHub compact/metrics/detail; остальные виджеты адаптированы к размеру.
- Всегда активный RGL: mouse drag за саму карточку, native touch capture+320ms hold/replayed start для того же жеста; scroll до hold не блокируется. Invisible corner hitbox28px. Серый placeholder скрыт.
- lib/shared/widget-presets.ts — единственный список размеров: S1block, M2blocks, L4blocks; clock/music толькоS/M. RGL constraints привязывают размеры/позиции к блокам. Legacy layouts мигрируют только при отображении/локальном чтении, БД не перезаписывается.
- Клавиатура без панелей: focus card, Alt arrows move, Alt plus/minus size, Alt Home reset. Admin layout dropdowns заменены теми же presets, old handles/actions удалены из карточек.

## Проверено
- Check/typecheck и финальный production build exit0 (/tmp/calm-shipping-build.log). Единственный прежний lint warning download location.assign; новый test unused key удалён.
-31unit/integration tests прошли,2обновлённых layout tests отдельно прошли. Проверены presets, collisions, nonmutation и авторские позиции поID.
- /tmp/calm-qa-shipping.log: Chromium7ширин, mouse drag, invisible handle, preset resize/reload, S/M/L compositions, real touch same-gesture hold+native scroll, project click, owner preset publication. WebKit390 passed; JS ошибок нет.
- /tmp/calm-touch-qa.log: отдельный реальный CDP touch resize, hold/drag/reload/native scroll passed15.8с.
- Software WebGL перегружал VPS; добавлен capability fallback (SwiftShader/llvmpipe/major caveat). Аппаратные refraction/FPS на реальном iPhone не проверены,90+/60FPS не заявлены.
- Снимки docs/screenshots/calm и отчёт docs/CALM_BLOCKS_RELEASE.md. Все mock stats/test covers только в temp fixture. Public E2E обновлены под прямое управление.

## Сейчас / далее
1. Коммит проверенного этапа и deploy/install-release.sh с backup. Короткий live smoke: node scripts/smoke-calm-live.mjs.
2. Обновить STATUS release/backup, финальный docs commit; push при доступной GitHub авторизации, иначе явно сообщить блокер.
3. Не возвращать planet/видимые drag-resize markers/edit button/gray placeholder. Не повторять глобальный анализ backend.
