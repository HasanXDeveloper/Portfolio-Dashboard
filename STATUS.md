# Status
2026-12-06. Ветка feature/portfolio-dashboard. Этап живого фона и взаимодействий выпущен.

## Production / доступ
- https://x0vpn.xyz, portfolio+Caddy active. Установлен3cac5e2: /srv/portfolio/releases/20261206T193211Z-3cac5e2. Backup /var/backups/portfolio/portfolio-20261206T193211Z.tar.gz (+sha256). Предыдущий3fb7948 сохранён для отката. Persistent data /var/lib/portfolio сохранены; owner ещё не публиковал профиль.
- Владелец owner; пароль /etc/portfolio/owner-password (600). Backend/API/SQLite/auth/media/publish не переписаны.
- GitHub HTTPS push ранее отклонён из-за отсутствия авторизации; gh и GitHub connector отсутствуют. Все коммиты локальны. Не force push и не искать секреты.

## Новый этап
- AGENTS.md: постоянное правило сначала изучать готовые реализации/исходники/лицензии на12каталогах, пакетная разработка без избыточных повторных проверок.
- Paper Shaders0.0.84 Apache-2.0, zero deps: один ленивый WebGL2 фон (veil/rays/off), pixel budget170k/420k, low-power, pointer parallax, pause editing/hidden/IO. Reduced motion/transparency/low effects не создают canvas. LICENSE/NOTICE доступны в репозитории и public/licenses.
- Валидируемые background settings с defaults для legacy snapshots, без миграции БД. Настройки и настоящий preview в админке, прежний save/publish workflow.
- Motion Primitives MIT Magnetic, dock hover/press/tooltip, language flip, save feedback после реальной localStorage write, стеклянные rim highlights/parallax профиля и word-mask intro.
- Clock minute/day-night orbit, выбираемые месяцы GitHub только по cached data, cinematic projects/status, tech hover, server status signals, vinyl/timeline/contact refinements. Без fake данных в production.
- Удалён старый декоративный sample админки. Исправлены GitHub digits/caption/flex, WebKit inline-grid digits, корневой viewport overflow compositor-слоя. Лучи дожидаются image.decode; async mount отменяется/освобождается.

## Проверки
- Check прошёл (один прежний lint warning download location.assign),32unit/integration tests passed. Финальный production build exit0: /tmp/atmosphere-webkit-build.log; код3cac5e2.
- Chromium7ширин375/390/430/768/1024/1440/1920,1canvas/pixel budget, low/reduced, chart; затем оба шейдера и owner save/publish/preview/off прошли на disposable HTTPS БД.
- WebKit390: renderer=webgl, overflow отсутствует, JS ошибок нет. /tmp/atmosphere-qa-accept.log.
- CDP touch hold/drag/resize/reload/native scroll passed48.8с. Project focus/Escape/deep-link passed13.2с в reduced-motion, отдельно от software WebGL нагрузки. /tmp/atmosphere-project-qa.log.
- Live smoke390/1440: WebGL=true, overflow=false, health200, private API401, login доступен, JS ошибок нет. /tmp/atmosphere-live-smoke.log. Реальные live-* снимки отделены от тестовой fixture.
- Физические Safari/iPhone/аппаратныеFPS не проверены. Lighthouse после этого этапа не запускался; прежний Performance57 нельзя приписывать новому выпуску.
- Артефакты docs/screenshots/atmosphere; решения docs/ATMOSPHERE_RELEASE.md и VISUAL_RESEARCH.md. Mock GitHub только в явно помеченной защищённой временной fixture; production данные не заменяются.

## Продолжение / ограничения
1. GitHub push требует авторизации в среде. Отправить feature/portfolio-dashboard после восстановления доступа; не force push/не создавать другой repo. Локальные коммиты сохранены.
2. Отдельная последующая работа: аппаратные Safari/iOS, GPU/FPS и Lighthouse нового выпуска. Не заявлять90+/60FPS по размеру canvas; не перепроверять старый backend.
3. Владельцу заполнить и опубликовать реальные данные через /admin. Фон управляется «Внешний вид → Живой фон».
