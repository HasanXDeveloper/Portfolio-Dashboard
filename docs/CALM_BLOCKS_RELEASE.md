# Карточки-блоки —2026-12-08

Текущий дизайн заменяет этап Atmosphere. Статичный серебристо-чёрный фон, спокойная типографика, неподвижное стекло, минимум анимаций. Удалены planet, Magnetic, shader background, dock, режим редактирования по кнопке, jiggle, декоративные номера/индикаторы/drag grips и видимые resize-уголки. Старый globals.css заменён целиком; серверный workflow сохранён.

## Материал

По указанию владельца выбран https://github.com/bilalgursen/liquid-glass, commit54339a3, MIT. GlassLayer/engine/dom-snapshot скопированы verbatim, GlassSurface адаптирует стационарный материал GlassCard. Tailwind не устанавливался: стили host и fallback находятся в едином globals.css. Параметры swell/pull/live/cursorLight выключены. Шейдерный фон Paper Shaders и его зависимость удалены.

Проверка VPS показала неприемлемую нагрузку software WebGL. Программные SwiftShader/llvmpipe/softpipe, major-performance-caveat, отсутствие WebGL2 и reduced transparency используют frosted CSS fallback. На подходящем аппаратном GPU работает общий upstream WebGL engine. Capability probe немедленно освобождается. Это не аппаратный performance benchmark; реальные Safari/iPhone и FPS не измерены.

## Размеры и композиции

Один источник — lib/shared/widget-presets.ts. Desktop/tablet блок занимает3колонки ×3ряда, телефон —1колонку ×3ряда. S:1блок, M:горизонтальные2блока, L:4блока. Clock/music имеют толькоS/M. Финальные произвольные размеры не допускаются: RGL constraint, сохранение, миграция старой пользовательской раскладки и авторский редактор используют одни presets.

- Profile: S маленькая фоторамка/короткая подпись; M горизонтальная портретная композиция; L портрет, bio и ссылки. При отсутствии реальной аватарки остаётся нейтральная рамка, без планеты, иконки кода или выдуманного фото.
- Projects: S thumbnail/название, M split image/text, L полная обложка, summary и tags. Обычное нажатие открывает проект, drag не вызывает переход.
- Technologies: S4логотипа, M6подписанных инструментов, L коллекция/категории. Официальные Simple Icons, без процентов навыка.
- GitHub: S главное число, M3метрики, L выбор месяца/график/репозитории/источник. Только реальные кешированные данные на сайте; mock встречается лишь в явно тестовой fixture.
- Clock: Sцифровые часы/дата, Mдополнены аналоговым циферблатом того же часового пояса.
- Contacts, experience, services, music и custom имеют компактные/развёрнутые композиции и внутреннее чтение по размеру.

## Взаимодействие

На компьютере карточка захватывается напрямую. На телефоне удержание320мс начинает перенос тем же пальцем; раннее движение отменяет hold и сохраняет обычный scroll. Невидимая28px область правого нижнего угла выбирает размер. Gray placeholder скрыт, маркеров/полосок/точек/уголков нет. RGL остаётся единственным layout engine.

Клавиатура без дополнительных панелей: focus card, Alt+Up/Down — перемещение, Alt+plus/minus — preset, Alt+Home — исходная раскладка. Посетитель хранит изменения только локально; owner публикует свою раскладку через прежнюю revision-protected систему. В админке произвольные width/height selects заменены preset select.

## Приёмка

Check/typecheck и production build прошли.31unit/integration тест прошёл;2обновлённых layout теста отдельно подтвердили presets/collisions/nonmutation/сохранение авторских координат. Единственное исправление теста: сравнение layout поID вместо порядка массива.

Целевая Chromium-проверка:375/390/430/768/1024/1440/1920, mouse direct drag, отсутствие edit button/placeholder/markers, corner resize S→L, reload persistence, размеры только из presets, S/M/L композиции, project click, owner preset publication. WebKit390 прошёл. Отдельный CDP touch тест за15.8с проверил перенос одним жестом, невидимый угол, размерL, reload и native scroll.

Снимки: docs/screenshots/calm.390/1440 и variants-* — демонстрационная временная БД, отдельно помеченные mock stats и тестовые обложки. live-* — реальные данные сайта. Full-page снимки трансформированных слоёв могут содержать compositor-артефакты вне текущего viewport; итоговые live-снимки снимаются по viewport.

Повторение после сборки: node scripts/run-calm-release.mjs. Только touch: CALM_TOUCH_ONLY=true node scripts/run-calm-release.mjs. Runner создаёт и удаляет временные БД/сертификат/сервер; production data не используется. Старые atmosphere runners относятся к предыдущему дизайну и не являются приёмкой этого выпуска.

Выпускe3474c6 установлен на https://x0vpn.xyz. Live390/1440: нет overflow/старых controls/JS ошибок, health200/private API401. Backup20261208T103435Z, предыдущий3cac5e2 сохранён. Итоговые live-* снимки сделаны по viewport на реальных данных, без mock статистики и тестовых проектов.

Финальная защита от нативного browser drag: dragstart изображений/ссылок отменяется внутри сетки, чтобы перетаскивалась карточка, а не image ghost. Отдельный реальный mouse-тест за11с подтвердил перенос за обложку. Пустое состояние проектов заменено нейтральным «Нет опубликованных проектов» без шаблонного слогана.
