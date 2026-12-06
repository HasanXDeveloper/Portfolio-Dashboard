# Status
2026-12-06. Ветка feature/portfolio-dashboard. В работе масштабный визуальный рефакторинг по новому запросу владельца.

## Стабильная основа
- Live https://x0vpn.xyz, systemd portfolio + Caddy, постоянные данные /var/lib/portfolio. Владелец owner; пароль /etc/portfolio/owner-password (600).
- Бэкенд, БД, auth, media, publish/rollback сохраняются. Прошлая версия ef65802 доступна для отката.
- GitHub содержит SPEC.md. HTTPS push ранее отклонён из-за отсутствия Git-авторизации; connector GitHub отсутствует в текущей сессии.

## Выполнено
- Изучены визуальные модули и исходники указанных решений, проверены лицензии. docs/VISUAL_RESEARCH.md.
- Baseline7 ширин в docs/screenshots/refactor-before.
- Созданы GlassSurface с MIT dpaw CSS/SVG, статической оптикой и Safari fallback, CSS-сфера из MIT snippet,13 Simple Icons CC0.
- Переработаны мобильная сетка, виджеты, Motion-переходы и project dialog. Включён touch drag/resize RGL, длительное нажатие, плавающий toolbar. Код пока проверяется.
- Первый скриншот выявил ожидание lazy Motion и обрезку логотипов. Исправлено видимое SSR-появление и компактные ряды иконок.

## Сейчас
- Dev :3100, DATA_DIR=.local/visual-data, DEMO_MODE=true. Production пока на прежнем дизайне.
- Сборка прошла. 30 unit/integration тестов прошли. Все8 Chromium E2E покрыты (7 общим прогоном, исправленная клавиатурная перестановка отдельно). WebKit прошёл7ширин, drag и modal на изолированном HTTPS. Firefox/скриншоты/owner workflow ещё в процессе.
- План и критерии docs/VISUAL_ROADMAP.md. После тестов переснять after7ширин и проверить глазами, затем build/owner workflow/performance/релиз.
- Не считать визуальную приёмку пройденной до touch, modal/focus и скриншотов. Реальные Safari/iOS, GPU60FPS не заявлены.

QA теперь запускается `node scripts/run-visual-release.mjs` после build. Временная база и локальный HTTPS на3143, сертификат только для QA. CSP production не изменён. До этого WebKit корректно блокировал HTTP-ресурсы из-за upgrade-insecure-requests. Текущий лог /tmp/visual-https-qa.log. Production пока на ef65802.
