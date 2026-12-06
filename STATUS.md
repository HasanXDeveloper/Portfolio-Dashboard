# Status
2026-12-06. Ветка feature/portfolio-dashboard. Визуальный рефакторинг.

## Production
- https://x0vpn.xyz, systemd portfolio + Caddy active. Выпуск3fb7948 установлен18:48UTC, постоянные данные /var/lib/portfolio сохранены. Owner ещё не опубликовал профиль; демонстрационные данные не загружались.
- Release /srv/portfolio/releases/20261206T184804Z-3fb7948. Backup /var/backups/portfolio/portfolio-20261206T184804Z.tar.gz (+sha256). Предыдущие рабочие releases74c6491/fe72a13 сохранены для отката.
- Владелец owner; пароль /etc/portfolio/owner-password (600). Backend/API/SQLite/auth/media/publish не переписаны.
- Origin https://github.com/HasanXDeveloper/Portfolio-Dashboard.git. Push74c6491 отклонён: could not read Username; connector GitHub отсутствует. Коммиты только локально.

## Завершено
- 3c02565: исходники, лицензии, baseline7ширин. 41b1939: GlassSurface, компактные сетки, Motion, drag/touch/resize, project dialog.
- 74c6491: оптимизация editing, большой Tech Stack с категориями, общий alertdialog админки, исправления обложки/авторского заголовка; финальная визуальная приёмка.
- 3fb7948: исправлены доступные имена часов/шапки после Lighthouse, check и build прошли. Live RU/EN/reduced-motion/focus E2E passed11.2с. Повторный Lighthouse Accessibility100, failing audits нет.
- Документы docs/VISUAL_RESEARCH.md, VISUAL_ROADMAP.md, VISUAL_ACCEPTANCE.md, PERFORMANCE.md. До/после7ширин docs/screenshots/refactor-{before,after}; отдельные fixture screenshots. Гостевые traces docs/interactions.

## Проверено
- 30 unit/integration тестов, check, production build. Один прежний lint warning о location.assign при скачивании архива.
- Chromium public E2E/keyboard; финальный CDP touch hold/drag/resize/reload/scroll + project focus/Escape/deep link:2passed.
- Полный owner E2E: passed59.1с, CRUD/preview/publish/conflict/rollback/logout/high/compact, только временная БД.
- Chromium/WebKit/Firefox на375/390/430/768/1024/1440/1920, mouse drag/modal/stack filter/Tokyo: без overflow/JS ошибок.
- Live read-only smoke:7ширин, health200, private API401, login доступен, JS ошибок нет.
- Lighthouse74c6491: Performance57, Accessibility96, BP96, SEO66, LCP2.3с, TBT11070мс, CLS0; медленный CPU VPS, цель90+ не достигнута. Chromium drag median16.7мс/p9566.6мс,4longtasks; стабильные60FPS не заявлены.
- Реальные Safari/iPhone/аппаратныйGPU не проверены. Linux WebKit не заменяет устройство.

## Осталось / продолжение
1. GitHub push требует авторизации в среде. Не создавать другой репозиторий и не force push; отправить feature/portfolio-dashboard после восстановления доступа.
2. Цель Performance90+ не достигнута: дальнейшая работа по профилю TBT/гидратации, без переписывания стабильного backend. Не запускать измерения параллельно сборке/браузерам.
3. Проверка на физическом iPhone/Safari и аппаратномGPU. Владельцу заполнить и опубликовать реальные данные через /admin.
