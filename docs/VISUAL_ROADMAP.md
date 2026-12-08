# Визуальный рефакторинг

Основание — запрос владельца от 2026-12-06 и два приложенных изображения. Главные критерии: чёрный фон, оптическое прозрачное стекло, компактная двухколоночная мобильная сетка, drag/resize пальцем и мышью, Motion-переходы, сохранение контента и авторской раскладки. Существующие API, auth, БД и публикация сохраняются.

- [x] 1. Проверены только визуальные модули, сняты baseline на375/390/430/768/1024/1440/1920.
- [x] 2. Изучены исходники, лицензии и доступные демо. Выбран MIT CSS/SVG dpawlikowski, единичная локальная CSS-сфера и13 Simple Icons CC0. См. VISUAL_RESEARCH.md.
- [x] 3. Pointer/touch drag/resize, placeholder, collision, сохранение.
- [x] 4. Компактная адаптивная раскладка с сохранением авторских размеров.
- [x] 5. GlassSurface, общие Motion presets, Safari fallback, reduced effects.
- [x] 6. Разные композиции виджетов и честные компактные пустые состояния.
- [x] 7. Проектный shared-element dialog, плавающая навигация, смена цифр.
- [x] 8. Согласованный визуальный слой админки.
- [x] 9. Скриншоты, реальные жесты, Chromium/WebKit/Firefox, production замеры. См. VISUAL_ACCEPTANCE.md и ../PERFORMANCE.md; Performance90+ и реальные Safari/60FPS не подтверждены.
- [ ] 10. Выпуск3fb7948 установлен на x0vpn.xyz с backup. Документация и локальные коммиты готовы; GitHub push блокируется отсутствием авторизации. Исправление доступных имён проверено сборкой и live language/focus E2E; повторный аудит фиксируется в PERFORMANCE.md.

Визуальная миграция распознаёт только исходную bundled-компоновку. Она применяется к представлению, не изменяя сохранённый snapshot. Пользовательская раскладка получает новый layout ID visual-2 и уведомление о сбросе старой версии. Изменённые владельцем координаты сохраняются. Автор может сохранить новую компоновку через существующий редактор.

## Следующий визуальный этап: атмосфера и взаимодействия

Реализация и приёмка описаны в ATMOSPHERE_RELEASE.md. Один Paper Shaders фон с owner settings, физические microinteractions, разные композиции виджетов и постоянное правило готовых решений в AGENTS.md. Без изменения серверного workflow. Выпуск и GitHub blocker — STATUS.md.

##2026-12-08: спокойные карточки-блоки

Текущий визуальный этап заменяет Atmosphere: источник bilalgursen/liquid-glass, static background, direct drag и невидимые corners без edit mode/placeholder, единые presets и отдельные композиции. Реализация/проверки — CALM_BLOCKS_RELEASE.md; deployment/GitHub — STATUS.md.

-2026-12-08: quieter water press response, static rim glints, darker backdrop and real New York weather S/M/L. See WEATHER_RELEASE.md for focused acceptance and source licenses.
