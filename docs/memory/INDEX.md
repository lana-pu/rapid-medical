# INDEX — память проекта Rapid Medical

Реестр решений, находок и сессий. Активная работа — `state.md`; что не сделано — `BACKLOG.md`;
инфраструктура — `infrastructure.md`.

## Решения (ADR) — `decisions/`

| ID | Тема | Статус | Дата |
|---|---|---|---|
| [ADR-001](decisions/ADR-001-stack.md) | Стек: Next.js 16 + Drizzle + Postgres + своя админка | принято (ретро) | 2026-10-28 / зафикс. 2026-11-05 |
| [ADR-002](decisions/ADR-002-region-in-path.md) | Регион в пути URL, legacy-поддомены → 301 | принято (ретро) | 2026-11-05 |
| [ADR-003](decisions/ADR-003-drafts-vs-live.md) | Live-таблица + `drafts` / `setting_drafts` / `revisions` | принято (ретро) | 2026-11-05 |
| [ADR-004](decisions/ADR-004-storage-drivers.md) | Медиа: драйверы `local` / `s3`, медиа временно в git | принято частично | 2026-11-05 |
| [ADR-005](decisions/ADR-005-one-repo-unified-admin.md) | Один репозиторий и единая админка на сайт и инструмент | принято | 2026-11-05 |
| [ADR-006](decisions/ADR-006-admin-work-model.md) | Как люди работают в единой админке: роли, комментарии, регионы | принято | 2026-11-06 |
| [ADR-007](decisions/ADR-007-page-as-block-list.md) | Страница хранится списком блоков; синглтоны — `site_pages`; списки — источники при показе | принято | 2026-11-12 |
| [ADR-008](decisions/ADR-008-security-baseline.md) | Базовая линия безопасности: 2FA с лимитами, переадресации на свой сайт, загрузки по содержимому, обязательные секреты | принято | 2026-11-13 |
| [ADR-009](decisions/ADR-009-publications-and-news-one-type.md) | Публикации и новости — одна сущность с видом; своя страница по желанию; дизайн страницы по виду | принято направление | 2026-11-14 |
| [ADR-010](decisions/ADR-010-tool-stack-same-app.md) | Инструмент Tigertriever — в том же Next.js и той же базе; Studio — раздел админки; пакет — ZIP из зафиксированных ревизий; не Supabase | предложение | 2026-11-16 |

## Находки (findings) — `findings/`

- [pre-launch-audit](findings/pre-launch-audit.md) — дефекты кода, чек-лист перед запуском (2026-11-05)
- [admin-ux-review](findings/admin-ux-review.md) — разбор текущей админки, основа для единой (2026-11-06)
- [admin-editor-best-practices](findings/admin-editor-best-practices.md) — практики для нетехнических редакторов, разбор прототипа v0.1 (2026-11-07)
- [block-inventory](findings/block-inventory.md) — все секции сайта, состав коллекции блоков (2026-11-07)
- Атлас исследования инструмента — `docs/research/` (этап 07 бенчмарк, 2026-11-08)
- [client-brief-lesson-content](findings/client-brief-lesson-content.md) — что клиент сказал о содержимом урока инструмента: структура секции, материал по этапам, статусы (2026-11-08)
- [website-audit-ga4-oct-2026](findings/website-audit-ga4-oct-2026.md) — аудит Emily по GA4 (13.10.2026): что закрыто сборкой, что нет, предложения (2026-11-10)
- [client-email-2026-11-10](findings/client-email-2026-11-10.md) — письмо Emily: COMANECI US = только номера каталога, доступы, Mailchimp, лидов нет, запрос DAM, заголовок главной (2026-11-10)
- [duda-form-leads-2026-11-16](findings/duda-form-leads-2026-11-16.md) — выгрузки форм Duda: 197 заявок в Contact us, клиенты и дистрибьюторы без ответа; куда уходят уведомления (2026-11-16)
- [embed-external-pages-2026-11-16](findings/embed-external-pages-2026-11-16.md) — встраивать страницы журналов нельзя: 63 из 94 ссылок публикаций запрещают, остальное — чужой сайт в окне (2026-11-16)
- [create-from-document-probe-2026-11-16](findings/create-from-document-probe-2026-11-16.md) — проба «Create from a document»: текст SUCCESS и DISTALS извлекается, ClinicalTrials.gov даёт паспорт; SUCCESS — 8 центров в реестре против 17 в статье, PDF под CC BY-NC (2026-11-16)
- [publication-duplicates-2026-11-16](findings/publication-duplicates-2026-11-16.md) — дубли публикаций: 27 групп, уникальных статей 74 из 102 (проверено); пары делят регионы, посетитель дублей не видит, но число на главной считает записи (2026-11-16)
- [client-email-2026-11-25](findings/client-email-2026-11-25.md) — ответ Alyssa на №1–4: Direction 02 без острых углов, материалы есть, ChatGPT / Claude / Copilot, заявки никто не видит, Outlook и два info@, правки с внутренним одобрением (2026-11-25)
- [design-references](findings/design-references.md) — референсы визуала: решено — тёмная тема; v3 — 12 сайтов с сильной арт-дирекцией, рецепт для Rapid Medical (2026-11-11)
- [site-ux-pass-2026-11-13](findings/site-ux-pass-2026-11-13.md) — юзабилити публичного сайта глазами нового посетителя (2026-11-13)
- [evidence-benchmark-2026-11-14](findings/evidence-benchmark-2026-11-14.md) — как конкуренты и смежные компании показывают клинические данные; практики и анти-паттерны (2026-11-14)

## Сессии — `sessions/`

| Дата | Задача | Файл |
|---|---|---|
| 2026-12-27 | Главная v6.154–v6.155: живая проба перенесена на главную — светлое поле страницы, подставка «узор Tigertriever», кадры перерисованы; публичный артефакт с v6.150–v6.153; переключатель «Как было» убран | [2026-12-27-home-v6154-clean-on-home.md](sessions/2026-12-27-home-v6154-clean-on-home.md) |
| 2026-12-27 | Главная v6.151–v6.153: сосуды превращаются в линии отпечатка — один сосуд → одна линия; публикация разрешена, отдана соседней сессии с v6.154 | [2026-12-27-home-vessels-become-ridges.md](sessions/2026-12-27-home-vessels-become-ridges.md) |
| 2026-12-22 | Large vessel: правила раскладки (три раскладки, один фон картинок, эмблема открывает главу прибора); библиотека референсов сеток — 179 секций Mobbin в 30 группах | [2026-12-22-therapy-layout-rules-and-references.md](sessions/2026-12-22-therapy-layout-rules-and-references.md) |
| 2026-12-20 | Large vessel (US) в новом дизайне: блоки терапии в библиотеке, страница из них; после разбора — композиция C (светлый рассказ, тёмная глава прибора), витрина обновлена | [2026-12-20-therapy-large-vessel-composition.md](sessions/2026-12-20-therapy-large-vessel-composition.md) |
| 2026-12-20 | Главная v6.150: мозг распадается в два шага — сначала поверхность, потом сосуды со своими частицами; кадры мозга перерисованы, не опубликовано | [2026-12-20-home-brain-two-step-dissolve.md](sessions/2026-12-20-home-brain-two-step-dissolve.md) |
| 2026-12-20 | Живая проба главной: фон как на Large vessel (`.field-light`), убраны лишние слои (старый фон `.bgl`, каше, дальние уровни свечения сцен); главная не изменена | [2026-12-20-home-trial-therapy-field.md](sessions/2026-12-20-home-trial-therapy-field.md) |
| 2026-12-19 | Главная «почище»: варианты света и подставки, выбор владелицы (узор Tigertriever, свет в сосуде), живая проба отдельным артефактом; главная не изменена | [2026-12-19-home-cleaner-live-trial.md](sessions/2026-12-19-home-cleaner-live-trial.md) |
| 2026-12-19 | Главная v6.138–v6.148, тёмная часть: «Ярче, по бренду», свет не едет за прибором, зелёное пятно в центре, проба готовых кадров и прокрутка без рывков | [2026-12-19-home-dark-part-light-and-frames.md](sessions/2026-12-19-home-dark-part-light-and-frames.md) |
| 2026-12-11 | Request a demo: одна подложка вместо трёх (канвас примеров, эскиз v7 с вариантами), вариант А на главной — v6.116 | [2026-12-11-request-demo-layers.md](sessions/2026-12-11-request-demo-layers.md) |
| 2026-12-11 | Главная v6.106, v6.109, v6.112: сосуд сцены 4 одной поверхностью (круглое объединение трубок, просвет — вторая поверхность), контур стенки сцены 3 от оси, рисунок отпечатка пальца без пересечений | [2026-12-11-home-vessel-surface-fingerprint.md](sessions/2026-12-11-home-vessel-surface-fingerprint.md) |
| 2026-12-10 | Главная v6.90–v6.101: блоки после истории освещены, варианты .lg, вся шкала шрифтов × --k, без моноширинного; аудит текстов; сверка шрифтов с Revolut (Montserrat 550, текст +1 px — предложение) | [2026-12-10-home-blocks-type-scale.md](sessions/2026-12-10-home-blocks-type-scale.md) |
| 2026-12-10 | Главная v6.93–v6.102: стеклянная стенка сосудов, прибор в просвете, гладкие стыки обеих развилок, ровный контур | [2026-12-10-home-vessel-glass-joints.md](sessions/2026-12-10-home-vessel-glass-joints.md) |
| 2026-12-10 | Request a demo: доска примеров, когда терапий несколько (выбор в баннере, карточки, соседи по нише) | [2026-12-10-request-demo-refs.md](sessions/2026-12-10-request-demo-refs.md) |
| 2026-12-06 | Главная v6.39–v6.45: мозг виден в артефакте (CSP), анимация, фон «Шлейф», частицы за камерой сцены | [2026-12-06-home-brain-anim-bg-focus.md](sessions/2026-12-06-home-brain-anim-bg-focus.md) |
| 2026-12-06 | Дизайн-система: три слоя токенов, группы 1 «Действия» и 2 «Выбор и метки» закрыты; фоны — черновик 3, правило «частицы со сценой» | [2026-12-06-design-system-groups-1-2.md](sessions/2026-12-06-design-system-groups-1-2.md) |
| 2026-12-05 | Сосудистая сетка hero: сеть артерий, ткань «стекло», облако и частицы; мозг на главной (v6.38) | [2026-12-05-vessel-canvas-brain.md](sessions/2026-12-05-vessel-canvas-brain.md) |
| 2026-12-04 | Главная v6.24–v6.28: шкала шрифтов по Revolut, поля 5 %, «Our solution?» в заголовке, H1 в три строки | [2026-12-04-home-type-scale.md](sessions/2026-12-04-home-type-scale.md) |
| 2026-12-04 | Главная v6.5–v6.23: сосуд по процедуре, hero с вылетом, DRIVEWIRE 24, адаптив, сцены не пропадают в Chrome | [2026-12-04-home-v6-procedure-hero.md](sessions/2026-12-04-home-v6-procedure-hero.md) |
| 2026-12-03 | Главная v6–v6.4: сцены за прокруткой, мозг рассыпается в отпечаток, чёткое свечение, загрузка | [2026-12-03-home-v6-scroll-scenes.md](sessions/2026-12-03-home-v6-scroll-scenes.md) |
| 2026-12-03 | Облегчённая сцена главной: TT25 подстраивается под сосуд, 4 стиля, сосуд вторым планом | [2026-12-03-home-light-scene.md](sessions/2026-12-03-home-light-scene.md) |
| 2026-11-27 | Полный прогон e2e на своей базе; гонка редактора после Publish исправлена | [2026-11-27-e2e-run.md](sessions/2026-11-27-e2e-run.md) |
| 2026-11-27 | Settings: Where requests go отдельной настройкой, обзор строками, Save полосой, поля-обманки подключены | [2026-11-27-admin-settings.md](sessions/2026-11-27-admin-settings.md) |
| 2026-11-24 | Песочница блоков /lab/blocks: модель, выделение, медиатека, панель по темам и правам, компактный вид — принята | [2026-11-24-blocks-sandbox.md](sessions/2026-11-24-blocks-sandbox.md) |
| 2026-11-24 | Media: Upload в шапке, видео с кадрами, «No description» только на сайте, описание первым в карточке файла | [2026-11-24-admin-media.md](sessions/2026-11-24-admin-media.md) |
| 2026-11-24 | Analytics: числа вкладками графика, четыре панели с вкладками, подписи колонок, страна одной строкой | [2026-11-24-admin-analytics.md](sessions/2026-11-24-admin-analytics.md) |
| 2026-11-24 | Inbox: один список вместо таблицы, вкладки Open · Mine · Done · Spam, кто отвечает в строке и в полосе заявки | [2026-11-24-admin-inbox.md](sessions/2026-11-24-admin-inbox.md) |
| 2026-11-24 | Списки записей и форма: вкладки статуса с числами, статус только необычный, события группами, форма одной карточкой, Publish над навигацией на телефоне | [2026-11-24-admin-records.md](sessions/2026-11-24-admin-records.md) |
| 2026-11-23 | Экран страницы: одна Edit on page, полоса состояния, регионы таблицей, графики, склейка сниппетов Google | [2026-11-23-admin-page-screen.md](sessions/2026-11-23-admin-page-screen.md) |
| 2026-11-23 | Home админки: разбор с Mobbin, три уровня иерархии, Site health с числами и шкалами, неделя графиками, подсказки | [2026-11-23-admin-home.md](sessions/2026-11-23-admin-home.md) |
| 2026-11-23 | Адаптивная админка: вторая колонка за «☰» ниже 1024, полоска внизу на телефоне, таблицы не обрезаются; замер 70 экранов × 6 ширин 153 → 0 | [2026-11-23-admin-responsive.md](sessions/2026-11-23-admin-responsive.md) |
| 2026-11-23 | Админка и редактор: регион «Europe & Middle East», модель прав editor / designer / admin в коде, Article — четвёртый шаблон | [2026-11-23-admin-rights.md](sessions/2026-11-23-admin-rights.md) |
| 2026-11-23 | Ветки в вайрфреймах (снимок на ветку, `rm-dialog`); черновик Webinars в коде — ветка `webinars-draft` | [2026-11-23-webinars-draft.md](sessions/2026-11-23-webinars-draft.md) |
| 2026-11-22 | Всё в вайрфреймах на дизайн-системе: шапка, футер, окно региона, страницы по адресу, состояния форм, прототип | [2026-11-22-wireframes-all-on-system.md](sessions/2026-11-22-wireframes-all-on-system.md) |
| 2026-11-20 | Вайрфреймы рисуют настоящие блоки сайта: снимок через `BlockList`, серая тема токенов, «как было» — кодом до редизайна | [2026-11-20-wireframes-real-blocks.md](sessions/2026-11-20-wireframes-real-blocks.md) |
| 2026-11-15 | Админка глазами пользователя: дашборд, Inbox как Gmail, экран страницы, Settings блоками, Google-тексты, медиатека по группам | [2026-11-15-admin-ux.md](sessions/2026-11-15-admin-ux.md) |
| 2026-11-15 | Закрытые страницы сайта в коде (ветка `site-redesign`): Contact, Legal, About, Careers, обзор терапий, окно региона | [2026-11-15-site-redesign-code.md](sessions/2026-11-15-site-redesign-code.md) |
| 2026-11-14 | Страницы сайта на вайрфреймах по одной: 7 закрыто, страница из документа, ADR-009, Evidence-ресёрч | [2026-11-14-site-pages-wireframes.md](sessions/2026-11-14-site-pages-wireframes.md) |
| 2026-11-12 | Рабочий редактор страниц: список блоков в базе, секции, проверка, история, Pages, демо | [2026-11-12-page-editor.md](sessions/2026-11-12-page-editor.md) |
| 2026-11-11 | Аудит Emily по GA4: регионы, кнопки продукта, аналитика, события, медиа-окно, JSON-LD | [2026-11-11-emily-audit-site.md](sessions/2026-11-11-emily-audit-site.md) |
| 2026-11-11 | Инструмент Tigertriever: атлас 00–10, учебные v0.4–v0.5, Studio (время пунктов, различия), S0 с проверкой хранения | [2026-11-11-tigertriever-learner-v05.md](sessions/2026-11-11-tigertriever-learner-v05.md) |
| 2026-11-10 | Набор для вайрфреймов (`/wireframes`), флоу редактора сайта | [2026-11-10-wireframes-kit.md](sessions/2026-11-10-wireframes-kit.md) |
| 2026-11-09 | Весь сайт на блоках: списки, Gallery, Region chooser, варианты | [2026-11-09-whole-site-on-blocks.md](sessions/2026-11-09-whole-site-on-blocks.md) |
| 2026-11-09 | Сверка библиотеки блоков с сайтом; текстовые страницы, Contact и About на блоках | [2026-11-09-blocks-pages.md](sessions/2026-11-09-blocks-pages.md) |
| 2026-11-08 | Механизм блоков: реестр с вариантами, страницы терапий на блоках, витрина `/style-guide` | [2026-11-08-blocks-foundation.md](sessions/2026-11-08-blocks-foundation.md) |
| 2026-11-08 | Инструмент Tigertriever: модель контента в спеке, прототип Content Studio v0.1, сверка с материалами клиента, учебный прототип v0.3 | [2026-11-08-tigertriever-content-studio.md](sessions/2026-11-08-tigertriever-content-studio.md) |
| 2026-11-08 | Единая админка: модель работы, правка на странице, коллекция блоков | [2026-11-08-unified-admin-blocks.md](sessions/2026-11-08-unified-admin-blocks.md) |
| 2026-11-06 | Ревизия, чистка, добор с Duda | [2026-11-06-revision-duda-tails.md](sessions/2026-11-06-revision-duda-tails.md) |
