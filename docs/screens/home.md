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
   `solutionLine`; кнопка «Request a demo» → `/contact-us?region={region}&topic=demo` (без региона — без `region`).
3. **Engineered-баннер** (`Banner`): только если есть `engineeredTitle` или `engineeredBody`; фон — `engineeredImageUrl`.
4. **Новости**: заголовок `newsTitle` (дефолт «At the forefront of advancing stroke intervention»), до 4 карточек
   (месяц · источник, заголовок, «Continue reading →» — внешняя ссылка в новой вкладке), кнопка «View all news ›» → `/news-events`.

Пустые поля скрывают свой блок; пустых состояний-заглушек нет. Новостей 0 → пустой список (заголовок остаётся).

## Действия
| Действие | Результат |
|---|---|
| CTA hero | См. выше |
| Request a demo | `/contact-us` с предвыбранной темой «Request a demo» и регионом |
| Continue reading | Внешний URL новости, `target=_blank rel=noopener` |
| View all news | `/news-events` |

## Терапии на главной — решение владелицы 2026-12-09 (кода нет, прототип v6.79)
Порядок истории — `flows/site-pages.md → Home v3`; блок терапий стоит после четырёх кадров и до доказательств.
- **Три карточки по направлениям во всех регионах:** Ischemic stroke (TIGERTRIEVER™) · Hemorrhagic stroke (COMANECI™) ·
  Access (DRIVEWIRE™, в Asia & Pacific — COLUMBUS™). Направлений и продуктов в каждом регионе три; число терапий разное
  (Americas — 3, Europe & Middle East и Asia & Pacific — 5), поэтому внутри карточки — список терапий региона посетителя:
  Ischemic — Large vessel stroke (+ Medium vessel stroke), Hemorrhagic — Aneurysm (+ Vasospasm), Access — одна.
- **Нажатие:** одна терапия — нажимается вся карточка (ссылка на страницу терапии); две — две ссылки, карточка целиком не
  нажимается (DESIGN.md → Группа 4). Терапия называется так же, как направление (Access), — ссылка «Explore». Справа внизу —
  «N publications» на Evidence региона с вкладкой продукта; N — публикации семейства в регионе, как на Evidence.
- **Регион** — из `rm_region` (IP при первом заходе или выбор посетителя). Регион не определён — те же три карточки без
  списка терапий и без числа публикаций, каждая ведёт в выбор региона (`RegionModal`); так же «All therapies».
- **Отдельная страница остаётся:** `/{region}/therapies` (`therapies-index.md`) — полная версия с текстами направлений;
  на неё ведут «All therapies» в шапке блока и кнопка первого экрана «Explore Therapies».
- **Тексты** (черновик, на согласование клиенту): заголовок «Our therapies», подзаголовок — фраза клиента из обзора
  терапий; заголовок карточки — из текста направления клиента, на уровне направления, а не одной терапии. Слоганы страниц
  терапий (`heroTitle`) остаются на своих страницах.
- **Вид:** терапии — на тёмном поле; блок начинается листом, который наезжает на последний кадр истории (сцена уходит из
  фокуса, отъезжает и темнеет). Clinical evidence и News — на светлом поле; полоса Request a demo — следующим шагом.
  Светлая тема — открытый вопрос 1 DESIGN.md; в прототипе стоят кандидаты, в DESIGN.md — после закрытия страницы.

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
