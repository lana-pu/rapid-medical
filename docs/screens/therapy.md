# Экран: Страница терапии `/{region}/therapies/{slug}`

Код: `src/app/(site)/[seg]/therapies/[slug]/page.tsx`. Данные: `solutions` (одна строка на slug+region).
Восстановлено по коду `59169da`.

## Доступ
Публичный. Регион не из `us|ous|apac` → 404. Запись не найдена или не `published` → 404
(в preview — видны черновики и pending-правки).

## Данные
`getSolution(region, slug)` (+ `product`), `getSolutionRegions(slug)` — в каких ещё регионах есть эта терапия.
Поля — см. `docs/spec.md → Данные → solutions`. Метаданные: `metaTitle` || «{navLabel} – {REGION}»,
`metaDescription` || первые 160 символов `heroBody`.

## Блоки
Страница — список блоков (`src/blocks/`), который `solutionToBlocks()` (`src/blocks/from-solution.ts`) собирает
из полей записи при показе. Правила показа ниже реализованы в адаптере и компонентах блоков.

| Порядок | Блок · вариант | Из полей |
|---|---|---|
| 1 | Hero · `video` (есть `heroVideoUrl`) или `image` | hero*, `breadcrumb`, регионы |
| 2 | Text · `lead` | intro* |
| 3 | Text and media · `mediaRight` / `mediaLeft` по очереди, `threeColumn` при `secondaryImageUrl` | `benefits[]`, по блоку на ряд; ряды подряд стоят в одной полосе |
| 4 | Product details · `pills` | вкладки ниже |
|  | — Product overview | Text (`overviewBody`), Columns · `features`, группа «Specifications»: Device diagram, Spec table · `table` / `images`; Call to action · `buttons` |
|  | — How it works | Columns · `steps`, Call to action · `buttons` |
|  | — In-Practice | Call to action · `panel` (вебинары), People · `physicians`, Call to action · `buttons` |
|  | — Clinical evidence | вкладка-ссылка |
| 5 | Video · `band` | `closingTitle`, `closingEmbedUrl` |
| 6 | Call to action · `band` | `closingBody` |
| 7 | Indications and references | `regulatoryHtml`, `referencesHtml` |

## Структура и правила показа
| Блок | Условие / правило |
|---|---|
| Hero | Фон-видео `heroVideoUrl` (постер — `heroImageUrl`); без видео — картинка `heroImageUrl` справа. Eyebrow: `breadcrumb` или «Our solutions / {navLabel}» + ссылки «{REGION} version» на другие регионы. CTA `heroCta` — если есть `href` |
| Intro | Если заполнено хоть одно из `introTitle/Body/VideoUrl/ImageUrl` |
| Benefits | Для каждого блока: текст (eyebrow, title, body, footnote, link) + медиа. Приоритет медиа: `stats` (круги) → `chart` (SVG, только если `categories` не пусто) → видео/картинка. С `secondaryImageUrl` — раскладка в 3 колонки; иначе 2 колонки, чётные блоки зеркально |
| Табы (pills; аккордеон на мобильном) | **Product overview** — всегда. **How it works** — если есть шаги. **In-Practice** — если есть элементы или `webinarCtaEnabled`. **Clinical evidence** — ссылка на `/{region}/evidence#{product.slug}` (без продукта — `#browse-by-product`) |
| Overview | `overviewBody`; `overviewFeatures` (2×2) или, если их нет, legacy `overviewImageUrl`. Specifications: `annotatedImage` (маркеры); `specs` таблица, иначе `specImageUrls` (кроме совпадающей с диаграммой); сноска `specs.note` || `specNote` |
| Action links | Под каждым табом: первая — primary, остальные — secondary; `actionNote` рядом. **Решение 2026-11-10 (кода нет):** кнопок во вкладках нет — см. «Действия на странице» ниже |
| Webinar CTA | В табе In-Practice при `webinarCtaEnabled`: «Request to view» → `/{region}/webinars` (текст захардкожен) |
| Closing band | Если `closingTitle` или `closingEmbedUrl`. `.mp4` → фоновое видео, иначе iframe (YouTube → embed) |
| Questions band | Если `closingBody`; префикс «Questions?» из текста срезается; кнопка «Contact us» → `/contact-us?region={region}` |
| Regulatory / References | `regulatoryHtml`, `referencesHtml` через `safeHtml` (санитайзер) |

## Действия на странице — решение 2026-11-10 (аудит Emily), сделано
Два действия для двух аудиторий вместо шести:
- **Request a demo** (главная, для тех, кто изучает продукт) — в hero и в финальном блоке → `/contact-us?region=&topic=demo`.
  **Решение 2026-12-11:** в финальном блоке — короткая форма на странице, чип этой терапии выбран; кнопка в hero ведёт к ней
  (`contact-us.md` → «Request a demo на странице»).
- **Customer support** (второстепенная, для действующих клиентов) — только в финальном блоке → контактная форма,
  где тема выбирается: заказ (`orders`), IFU (`ifu`, новая тема), вопрос по продукту (`support`).
- Вкладки — только содержание, без кнопок. Полоса «Questions?» (Call to action · `band`, текст из `closingBody`,
  без текста — только кнопки) показывается всегда, с этими двумя кнопками (`Btn onDark`). «Demo» берётся из `heroCta`,
  без него — ссылка по умолчанию. «Request to view» (вебинары) и ссылки на материалы в тексте остаются.
- `actionLinks` / `actionNote` на странице не показываются, в записи сохранены.
- Ссылки на другие регионы над заголовком — словами («Americas version»), не кодами.

## Видео и картинки по ссылке — решение 2026-11-10, сделано
Ссылки «See the comparison» (COMANECI) и кейсы In-Practice ведут прямо на файл видео или картинки, сайт открывает его
в окне поверх страницы (`MediaLightbox`, DESIGN.md). Мини-страницы Duda с одним медиа (`see-the-comparison`,
`comparison-video`, `comaneci-for-vasospasm`, `dw24-svin-poster`) сняты с публикации (миграция 0012, остались
черновиками), их адреса → страница продукта. Поправка к аудиту Emily: видео сравнения — COMANECI (аневризма), не LVO.
- Открыто (вопрос клиенту, MLR): должна ли ссылка на IFU быть прямой; если да — ссылка рядом с показаниями, не кнопка.

## Визуальный дизайн — черновик на утверждение (2026-12-19), кода сайта нет
Прототип Large vessel (US): `docs/flows/refs/therapy-2026-12-19/page/`; блоки — DESIGN.md → «Блоки страницы терапии». Порядок,
тексты и вкладки прежние. Что меняется в поведении:
- Первый экран (пересборка 2026-12-27, владелица: «видео с тигром — на автоплее, в Hero»): заголовок и ролик с тигром, как
  на живом сайте, только ролик рядом с заголовком, а не под ним. Рядом с Request a demo — ссылка «Indications, Safety &
  Warnings» к показаниям внизу страницы. Абзац «TIGERTRIEVER™ is the only active thrombectomy device…» — следующим блоком,
  рядом со своей 3D-сценой, которая идёт по прокрутке (пятый заход 2026-12-27, владелица: «детальную анимацию без упрощения
  форм… на сером фоне, реалистичные рендеры»): студийный вид прибора в тромбе на сером поле, корзинка раскрывается внутри
  тромба, нити уходят в него, и прибор уходит с ним назад. Под текстом — показатель ползунка (Retract to expand / Push forward to relax, процент). Сюжет — ролик клиента
  «Penetrate», он остаётся первым шагом How it works. Без скрипта или WebGL — текст на первом кадре сцены.
- Схема прибора в Specifications — картинка с живой US-страницы «US LVO Both Handles Annotated» (2026-12-27, решение владелицы):
  чёрная ручка (US: T13 · T17 · T17 ULTRA · T21 · T25) и белая (US: T13 MICRO), подписи вшиты клиентом, «Control» вместо
  «Slider». Это пункт A.1 из списка правок Emily. Своих номеров поверх нет; на планшете и телефоне схема листается вбок.
  Исходник без подписей у клиента не запрошен. В коде сайта (`TIGER_DIAGRAM` в `content/seed/solutions.ts`) для US пока стоит старая схема с одной ручкой.
- Иконка «Small microcatheter compatibility» — US-версия (0.013″ · 0.0165″ · 0.021″) из обзорной картинки живой US-страницы.
  Прежняя (0.017″ · 0.021″ · 0.025″) была с OUS-страницы. В коде сайта иконки общие для всех регионов: US нужна своя.
- Ролики How it works играют по очереди, а не все сразу; у каждого короткого ролика есть пауза; при «уменьшить движение» сами не играют.
- Номера сносок ведут к источнику, от источника есть возврат; DOI — ссылки.
- Кейс без адреса (Dr. Rishi Gupta, в данных «#») показывается без ссылки.
- Фоны глав (владелица 2026-12-27, вариант A «тёмный финал»; заменяет вариант C ниже): первый экран — световое поле,
  прибор с абзацем — серая глава (со сценой, пятый заход), доводы — белый лист, вкладки о приборе — светлый лист другого тона, финальная фраза и
  вопросы с формой — тёмная глава, показания — светлый лист. Абзац «TIGERTRIEVER™ is the only active thrombectomy device…»
  разбит на заявление и пояснение рядом со сценой; текст прежний.
- Композиция (владелица 2026-12-20, вариант C «светлый рассказ, тёмная глава прибора»): световое поле — только под первым
  экраном. Доводы (Gain active control, Accelerate thrombectomy, The 1st pass…) — на светлом листе; вкладки о приборе — тёмная
  нейтральная глава; финальная фраза, вопросы с формой и показания — снова на светлом. Вкладки держатся под шапкой, пока глава
  на экране.
- Раскладка (2026-12-22, после отзыва «нестандартная раскладка разваливается»): доводы — зигзаг «текст рядом с одной
  картинкой», заголовок и его текст вместе. Тёмная глава о приборе открывается подсказкой и вкладками. In practice — слова
  о вебинарах слева, врачи и случаи справа.
- Ролики доводов — как на живой US-странице (сверено 2026-12-27): «Gain active control» — ролик «сила против раскрытия»
  (лесенка INTEGRATE), «Accelerate thrombectomy» — ролик со временем процедуры (TIGER 24 мин против ASTER и COMPASS, самая
  быстрая — 6 мин с TICI 3). Под ним подпись с источниками TIGER², COMPASS³, ASTER⁴, так что в тексте страницы цитируются
  все восемь источников. В сиде (`tigerBenefits` в `content/seed/solutions.ts`) ролики перепутаны: тигр стоит в Gain,
  лесенка — в Accelerate, ролика со временем процедуры нет; поправить при переносе в код.
- Внутри вкладок нет заголовка, повторяющего имя вкладки («Product overview», «How it works», «In practice»): вкладку
  называет она сама. Лид Product overview стоит крупным текстом над карточками.
- Ритм и первый экран (2026-12-27, после разбора «глазами арт-директора»): одна плотность на всю страницу; между доводами
  одной главы — один отступ секции, на смене фона — два. В первом экране абзац стоит справа от заголовка с одной верхней
  линии, Request a demo и Indications, Safety & Warnings — под заголовком. Страница стала короче примерно на 500 px.
- Финал и вопросы (2026-12-27): финальная фраза крупно над кадром ролика во всю строку; вопросы с формой — без своей
  панели, на листе, слова посередине высоты формы. Содержимое прежнее.
- Финальный блок (2026-12-27): картинка-ссылка на ролик YouTube — фото клиента «Tiger Pic 4» (прибор с захваченным
  тромбом) вместо обложки YouTube с вшитым титром «5 LESS VESSEL WALL RESISTANCE»; ссылка та же. Ролик-лесенка (теперь
  в «Gain active control») начинает играть с 2.6 с, чтобы не открываться пустой коробкой.

## Действия посетителя
Переключение табов; переход на версию другого региона; CTA / action links (URL, `mailto:`); Evidence;
Webinars; Contact us. Внешние ссылки (`http…`, `mailto:`) — `<a>`, `http` открываются в новой вкладке.

## On-page editor
Почти все тексты и медиа обёрнуты в `<E>/<EMedia>` (hero, intro, benefits.*, overviewBody,
overviewFeatures.*, маркеры диаграммы, specImageUrls.*, specNote, howItWorks.*, inPractice.*,
actionLinks.* (label+href), actionNote, closingTitle/Body, regulatory/references как rich).
Не редактируются на странице: `overviewTitle`, `breadcrumb`, таблица `specs`, `chart`, `stats` в benefits
кроме value/label, `heroVideoUrl` без картинки-слота, порядок и состав блоков, slug, SEO.

## Валидация (админ-форма, `src/admin/resources.ts` + `engine.ts`)
- Обязательны: `navLabel`, `slug` (нормализуется в `a-z0-9-`), `region`, `heroTitle`.
- Уникальность `slug + region` → «A record with this slug/region already exists.»
- `url`-поля: `http(s)://`, `mailto:` или путь `/…`. `json`-поля (`chart` в benefits — внутри repeater, `annotatedImage`) — валидный JSON.
- Внутри repeater-ов (benefits, steps, inPractice, actionLinks) обязательность и формат подполей
  **на сервере не проверяются** — только JSON-массив (см. BACKLOG).
- Сохранение опубликованной страницы → pending-черновик (см. `docs/spec.md → Редакционный процесс`).

## Проход по юзабилити 2026-11-13
- Над заголовком «Therapies / {терапия}»: «Therapies» — ссылка на обзор терапий региона.
- Таблица спецификаций на узком экране: первая колонка (модель) закреплена, над таблицей — «Scroll the table sideways →»,
  если колонок больше трёх.
- Адрес терапии, которой нет в регионе (`/us/therapies/mvo`): вместо «Page not found» — «{Терапия} is not available in
  {регион}», ссылки на эту терапию в регионах, где она есть, и «All therapies in {регион}».
- Схема устройства на телефоне не сжимается до нечитаемой: держит ширину не меньше 40rem и прокручивается вбок, над ней
  «Scroll the drawing sideways →». Иконки преимуществ на телефоне меньше (текст получает ширину).
- Надпись над заголовком секции («Gain active») — часть заголовка `<h2>` («Gain active control»).
- «Request to view» во вкладке In-Practice → `/{region}/webinars?product={product}`: в форме выбран первый вебинар
  этого продукта (сохранённые страницы — миграция `0019`).
- Переключатель региона на терапии, которой нет в другом регионе, ведёт на обзор терапий этого региона — без плашки
  (решение 2026-11-15, `therapies-index.md`); открытая вкладка (`#…`) переносится в другой регион.
- Ссылки на PDF открываются в новой вкладке и помечены «(PDF)» (везде на сайте).
