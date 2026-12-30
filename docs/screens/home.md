# Экран: Главная `/`

Код: `src/app/(site)/page.tsx`. Восстановлено по коду `59169da`.

## Блоки
Страница — список блоков, собирает `homeToBlocks()` (`src/blocks/from-settings.ts`).

| Порядок | Блок · вариант | Из полей |
|---|---|---|
| 1 | Hero · `banner` | `heroLine1`, `heroLine2`, `heroSub`, `heroBody`, кнопка, `heroVideoUrl` |
| 2 | Text and media · `statement` | `problemTitle`, `problemVideoUrl` / `problemImageUrl`, `stats[]`, `solutionLine`, кнопка «Request a demo» |
| 3 | Text · `dark` | `engineeredTitle`, `engineeredBody`, `engineeredImageUrl`; есть заголовок или текст |
| 4 | News · `cards` | `newsTitle`, 4 новости, кнопка «View all news» |

## Доступ
Публичный. В preview / editor-режиме поверх live-настроек накладывается `setting_drafts.home`.

## Данные
| Источник | Что |
|---|---|
| `site_settings.home` | `heroLine1`, `heroLine2`, `heroSub`, `heroBody`, `heroCtaLabel`, `heroCtaHref`, `heroVideoUrl`, `problemTitle`, `problemVideoUrl`, `problemImageUrl`, `stats[] {value,label,iconUrl}`, `solutionLine`, `engineeredTitle`, `engineeredBody`, `engineeredImageUrl`, `newsTitle` |
| `news_items` | `getFeaturedNews(4)`: опубликованные с `featured = true` по дате; если таких нет — 4 последних опубликованных |
| cookie `rm_region` | Куда ведут CTA (регион последнего визита) |

## Структура и состояния
1. **Hero** (`VideoHero`): фон-видео `heroVideoUrl` с затемнением; без видео — светлый блок с нижней границей.
   Заголовок: `heroLine1` / `heroLine2` (дефолты «EXPAND» / «WHAT’S POSSIBLE»). `heroSub`, `heroBody` —
   только если заполнены. CTA: `heroCtaLabel` (дефолт «Explore Our Therapies») → `heroCtaHref`, иначе
   `/{region}/therapies`, а без региона — `/choose-your-location`.
2. **Проблема**: `problemTitle` + медиа: видео `problemVideoUrl`, без видео — картинка `problemImageUrl` (она же
   постер видео; каждый — если заполнен); ряд `stats` (если есть);
   `solutionLine`; кнопка «Request a demo» → `/contact-us?region={region}&topic=demo` (без региона — без `region`);
   **решение 2026-12-11:** ведёт к форме в баннере Request a demo на этой же странице (`contact-us.md` → «Request a demo на странице»).
3. **Engineered-баннер** (`Banner`): только если есть `engineeredTitle` или `engineeredBody`; фон — `engineeredImageUrl`.
4. **Новости**: заголовок `newsTitle` (дефолт «At the forefront of advancing stroke intervention»), до 4 карточек
   (месяц · источник, заголовок, «Continue reading →» — внешняя ссылка в новой вкладке), кнопка «View all news ›» → `/news-events`.

Пустые поля скрывают свой блок; пустых состояний-заглушек нет. Новостей 0 → пустой список (заголовок остаётся).

## Действия
| Действие | Результат |
|---|---|
| CTA hero | См. выше |
| Request a demo | `/contact-us` с предвыбранной темой «Request a demo» и регионом; **решение 2026-12-11** — короткая форма прямо в баннере (имя, рабочая почта, больница, терапия), `contact-us.md` → «Request a demo на странице» |
| Continue reading | Внешний URL новости, `target=_blank rel=noopener` |
| View all news | `/news-events` |

## Терапии на главной — решения владелицы 2026-12-09 (кода нет, прототип v6.87)
Порядок истории — `flows/site-pages.md → Home v3`; блок терапий стоит после четырёх кадров и до доказательств.
- **Карточка на каждую терапию региона** (пересмотр того же дня: было «три карточки по направлениям» — v6.79):
  Americas — 3 (Large vessel stroke · Aneurysm · Access), Europe & Middle East — 5 (Large vessel stroke · Medium vessel
  stroke · Aneurysm · Vasospasm · Access), Asia & Pacific — 5 (Access — COLUMBUS™). Порядок — `sortOrder` терапий
  региона. Карточка — «карточка терапии» библиотеки (DESIGN.md → Группа 4): кадр терапии 16:9, метка продукта,
  заголовок — терапия (`navLabel`), под ним строка первого экрана её страницы (`heroTitle`), «Explore →» и «N publications»
  (вид v14, владелица 2026-12-30, v6.200).
- **Нажатие:** одна цель — нажимается вся карточка (страница терапии); «N publications» — вторая ссылка поверх, на Evidence
  региона с вкладкой продукта; N — публикации семейства в регионе, как на Evidence.
- **Лента вбок:** блок не ниже экрана (на низком экране может быть выше). Картинки карточек держат 16:9 и не тянутся;
  на высоком экране заголовок и ряд стоят вместе по центру. Карточки не влезают по ширине — блок встаёт, прокрутка страницы
  двигает ряд вбок, после последней карточки страница идёт дальше вниз; стрелки и счёт «1 / 5» под рядом листают по
  карточке. Влезают (Americas на широком экране) — обычный ряд без стрелок. Без скрипта — обычная карусель.
- **Регион** — из `rm_region` (IP при первом заходе или выбор посетителя). Регион не определён — три карточки по
  направлениям (Ischemic stroke · Hemorrhagic stroke · Access) без числа публикаций, каждая ведёт в выбор региона
  (`RegionModal`).
- **Отдельная страница остаётся:** `/{region}/therapies` (`therapies-index.md`) — полная версия с текстами направлений;
  на неё ведёт кнопка первого экрана «Explore Therapies». Ссылки «All therapies» в шапке блока нет: в нём и так все терапии
  (владелица, 2026-12-27); подзаголовок стоит справа от заголовка.
- **Clinical evidence:** заголовок без надстрочника, три цифры на карточках с рисунком без подписей (точки, кресты, волны; v6.197, DESIGN.md → `.figure-art`), под ними «Latest publications» со ссылкой «All publications» и три строки.
- **Тексты** (черновик, на согласование клиенту): заголовок «Our therapies», подзаголовок — фраза клиента из обзора
  терапий; строки под заголовками карточек — `heroTitle` страниц терапий, как на сайте.
- **Из компонентов:** терапии, Clinical evidence и News собираются только из библиотеки (группы 1–6 и черновик группы 8
  «Блоки»: блок с заголовком, «на весь экран», лента вбок) — своих стилей у блоков нет.
- **Вид:** терапии — на тёмном поле; блок начинается листом, который наезжает на последний кадр истории (сцена уходит из
  фокуса, отъезжает и темнеет). У каждого блока свет сверху (решение 2026-12-06, «Плоская часть страницы»; в прототипе
  v6.90 — `.block.lit`). Clinical evidence и News — светлая тема (предложение страницы компонентов, v6.90: тонированный
  фон `#F4F7F8`, цифры и главная новость на белых панелях), Request a demo — баннер на цвете бренда с линиями света, форма на карточке (выбрано 2026-12-18, главная v6.146; DESIGN.md → `.banner.lines`). Светлая тема — открытый вопрос 1 DESIGN.md; в DESIGN.md —
  после закрытия страницы.

## On-page editor
Редактируются: `heroLine1/2`, `heroSub`, `heroBody`, CTA (label+href как ссылка), `problemTitle`,
`problemImageUrl` + `problemVideoUrl` (одно медиа: «Replace image…», «Replace video…», «Remove video (show image)» —
как у остальных секций с медиа; UX-прогон 2026-11-14: картинка раньше попадала в поле видео), `stats.{i}.value|label`, `solutionLine`, `engineeredTitle`, `engineeredBody`,
`newsTitle`, заголовки новостей (`news.title`).
Не редактируются на странице (только Site settings → Home): `heroVideoUrl`, `engineeredImageUrl`,
`stats.{i}.iconUrl`; текст кнопок «Request a demo», «Continue reading», «View all news» захардкожен.

## Валидация
Нет пользовательского ввода. Поля настроек сохраняются формой Site settings без серверной валидации
типов (строки как есть; см. `src/app/admin/(dashboard)/settings/page.tsx`).
