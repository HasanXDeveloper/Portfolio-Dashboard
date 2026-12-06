# Status
2026-12-06. Ветка feature/portfolio-dashboard. Визуальный рефакторинг.

## Основа
- Live https://x0vpn.xyz, systemd portfolio + Caddy; постоянные данные /var/lib/portfolio. До нового выпуска production на ef65802. Данные не заменялись.
- Владелец owner; пароль /etc/portfolio/owner-password (600). Backend/API/SQLite/auth/media/publish сохранены.
- Origin https://github.com/HasanXDeveloper/Portfolio-Dashboard.git. HTTPS push ранее отклонён из-за отсутствия Git-авторизации; connector GitHub отсутствует.

## Завершено
- 3c02565: исходники, лицензии, baseline семи ширин.
- 41b1939: единый GlassSurface, компактные сетки, Motion, drag/touch/resize, project dialog.
- Следующий коммит: оптимизация editing, большой Tech Stack с категориями, общий alertdialog админки, исправления обложки и пользовательского заголовка; финальная визуальная приёмка.
- docs/VISUAL_RESEARCH.md, VISUAL_ROADMAP.md и VISUAL_ACCEPTANCE.md содержат решения и воспроизводимые проверки. Лицензии сохранены.

## Проверено
- 30 unit/integration тестов, production build, check (один существующий lint warning о скачивании архива).
- Публичные Chromium E2E, keyboard reorder; отдельный финальный CDP touch hold/drag/resize/reload/scroll и project focus/Escape/deep link: 2 passed.
- Полный owner E2E: passed 59.1с, включая CRUD, preview, publish, конфликт, rollback, logout и high/compact.
- Chromium/WebKit/Firefox на375/390/430/768/1024/1440/1920, mouse drag и modal: без overflow/JS ошибок. Часовой пояс Tokyo и категории stack проверены.
- Скриншоты до в refactor-before, демонстрационная временная БД в refactor-fixture. Гостевые traces docs/interactions. Fixture никогда не публикуется на production.
- Настоящие Safari/iPhone и аппаратные60FPS не проверены. Linux WebKit/RAF не являются такой проверкой.

## Далее
1. Коммит проверенного UI, deploy/install-release.sh (backup включён), live read-only smoke на7ширинах.
2. Изолированные Lighthouse и Chromium interaction measurements; обновить PERFORMANCE.md и refactor-after.
3. Финальная документация/коммит; push если авторизация доступна, иначе явно оставить блокер.
