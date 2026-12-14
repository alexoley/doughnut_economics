# Экономика пончика — для всех · Doughnut Economics for everyone

Статичный многостраничный сайт, который объясняет «экономику пончика» Кейт Роуорт людям любого возраста и достатка, с источниками и отдельным честным разделом для скептиков.
11 языков (EN, UK, RU, ZH, HI, ES, AR, FR, BN, PT, ID) · React 19 + Vite + TypeScript · каждая страница пререндерится в готовый HTML · без бэкенда, трекеров и cookie.

*English version below.*

---

## 1. Концепция (коротко)

1. **Один образ — две границы.** Весь сайт держится на одной метафоре: внутреннее кольцо — 12 социальных измерений Роуорт, внешнее — 9 планетарных границ, тесто между ними — цель. Пончик в hero, интерактивная схема, мини-пончик в «60 секундах», логотип и Lottie-подтверждение — один и тот же рисунок.
2. **Каждая цифра — с источником и меткой надёжности:** «данные», «оценка», «пример», «иллюстрация». Если исследования расходятся (6 или 7 из 9 границ), показаны обе оценки.
3. **Скептик весит не меньше промо.** Восемь возражений в самой сильной формулировке. Блок «что остаётся спорным» виден всегда, его нельзя свернуть; под каждым ответом есть переключатель источников.
4. **Аудитории как вкладки, а не отдельные сайты.** Семь аудиторий получают одинаковую структуру: выгоды, собирательный персонаж и честная оговорка. Детский режим отдельный: эмодзи, крупный шрифт, тёплый фон, игра.
5. **Два уровня сложности.** Метод «затраты-выпуск» показан как цепочка из четырёх шагов (для разговора) и как настоящая модель Леонтьева из трёх отраслей с ползунками (для политики), с честной пометкой «числа иллюстративные».
6. **Надежда и агентность вместо страха.** Трим-таб Фуллера, время-связывание Коржибски, действия для каждого возраста. Тревожные данные всегда идут рядом с тем, что можно сделать.
7. **Доступность в основе:** WCAG 2.2 AA, клавиатура, скринридеры, упрощённый режим, `prefers-reduced-motion`, озвучка.
8. **Редакционный стиль + data-viz:** мятно-белый фон, тёплый песок, глубокий синий. Заголовки — Manrope, текст — Source Serif 4; в упрощённом режиме весь текст набран Manrope.

## 2. Стек и почему именно он

| Задача | Выбор | Почему |
|---|---|---|
| Сборка | **Vite 8 + пререндер при сборке (SSG)** | Сайт статичный, поэтому SSR-сервер не нужен. `npm run build` собирает клиент, затем серверный бандл `src/entry-server.tsx`, и `scripts/prerender.mjs` пишет 88 HTML-файлов (8 страниц × 11 языков) + `404.html`, `sitemap.xml`, `robots.txt`. В каждом файле уже есть текст страницы и все мета-теги; браузер затем гидрирует его (`hydrateRoot`). Переход на Next.js не понадобился. |
| Роутинг | **React Router 7** | Английский — в корне (`/proof/`), остальные языки — с префиксом (`/uk/proof/`). Все страницы, кроме главной, грузятся лениво; код текущей страницы подгружается до гидратации (`<link rel="modulepreload">`). `VITE_ROUTER=hash|memory` — сборки для файлового хостинга и встраивания (без пререндера). |
| Язык | **TypeScript (strict)** | Тип `Content` запрещает сборку, если в переводе не хватает ключа. |
| Стили | **Tailwind CSS 4 + CSS custom properties** | Темы и цвета — в CSS-переменных (`src/styles/index.css`), Tailwind их только читает. |
| Headless UI | **Radix Tabs** | Корректные `tab/tabpanel`, перемещение фокуса стрелками. Всё остальное — свои маленькие компоненты. |
| Анимации | **Motion (бывший Framer Motion)**, **GSAP ScrollTrigger**, **lottie-web (light)** | Motion отвечает за раскрытия, смену панелей и reveal. GSAP — за вращение пончика и параллакс в hero, грузится лениво. Lottie — микроанимация «пончик замкнулся» после отправки форм; JSON (2 КБ) сделан вручную, плеер грузится только по требованию. |
| Графики | **D3 (модули `d3-shape`, `d3-geo`)** | Пончик — нестандартный радиальный график, Recharts его не нарисует. Модульный D3 считает геометрию, а React рисует SVG — так проще с доступностью (роли, фокус, aria). Карта: `d3-geo` + `world-atlas` (110m, 55 КБ, только на странице «Доказательства»). |
| Иконки | **lucide-react** | Импортируются по одной (tree-shaking). |
| Шрифты | **@fontsource**: Manrope, Source Serif 4 (latin + cyrillic), Noto Sans Devanagari, Noto Sans Bengali, Noto Sans/Naskh Arabic | Работают офлайн и без CDN. Файл шрифта скачивается только на страницах своего языка. Китайский использует системный CJK-шрифт (PingFang, Microsoft YaHei, Noto Sans CJK): свой CJK-шрифт — это сотни файлов. |
| i18n | **Свой слой** (`src/i18n`) | Каждый язык — отдельный типизированный модуль (`src/content/*.ts`), грузится по требованию. Тип `Content` не даёт собрать сайт, если в переводе не хватает ключа. Язык определяет адрес; переключатель языка — настоящие ссылки на ту же страницу на другом языке. Арабский — справа налево (`dir="rtl"`, логические CSS-свойства). Цифры везде западные. |
| Тесты | **Vitest + React Testing Library** | 54 теста в 8 файлах. |

Бандл (gzip): основной JS — 140 КБ; весь JS и CSS вместе со всеми 11 языками и ленивыми чанками — 584 КБ (лимит 800 КБ); посетитель скачивает основной JS, один язык (~26 КБ) и код текущей страницы. Lighthouse (mobile, локальный сервер с gzip, как на Vercel): производительность 84–93 (ниже всего арабский: крупный шрифт заголовков), доступность 100, best practices 100, SEO 100, CLS 0.

## 3. Маршруты и структура

Английский — в корне, остальные 10 языков — с префиксом: `/uk/`, `/ru/`, `/zh/`, `/hi/`, `/es/`, `/ar/`, `/fr/`, `/bn/`, `/pt/`, `/id/`. Все адреса заканчиваются на `/`.

```
/                    hero, «понять за 60 секунд», куда дальше
/what-is-doughnut    интерактивный пончик (21 сегмент), три зоны, 4 идеи, «как это посчитать» (2 уровня)
/why-it-matters      дыра в центре (до/после), игра «найди тесто», данные 2025, неравенство
/for-you             7 аудиторий: выгоды, персонаж, «что остаётся сложным» (?audience=teen)
/proof               счётчики, карта примеров, таймлайн, Beyond GDP, TFFF
/skeptic             8 возражений + форма «ваше возражение»
/act                 трим-таб (интерактив), действия по возрастам, время-связывание
/about               методология, метки, уточнения, слабые места, все 45 источников, лицензия
/uk/proof/ …         то же самое на других языках
любой другой адрес   404.html со статусом 404 и noindex
```

```
src/
  components/
    atoms/        Badge, Button, MagneticButton, Container, ExternalLink
    molecules/    StatCounter, LanguageSwitcher, AccessibilityToggle, ReadAloudButton,
                  SourcesToggle, SourceList, SegmentedControl, PageHeader, Section, Reveal,
                  NextPageLink, LottieBadge
    organisms/    DoughnutChart, DoughnutMark (hero + mini), AudienceSwitcher, SkepticCard,
                  Timeline, DealMap, InputOutputExplainer, CeilingGame, NeedsExplorer,
                  InequalityBars, SixtySeconds, TrimTabDemo, ObjectionForm, EmailForm,
                  Header, Footer, Layout
    __tests__/
  pages/          8 страниц + 404
  content/        types.ts (контракт), en, uk, ru, zh, hi, es, ar, fr, bn, pt, id, content.test.ts
  data/           sources.ts (реестр источников), doughnut.ts, cities.ts, audiences.ts,
                  routes.ts (адреса и языковые префиксы)
  i18n/           I18nProvider (ленивые словари), locales.ts (названия, hreflang, og:locale)
  seo/            head.ts (все мета-теги страницы из одного места), site.ts, seo.test.ts
  hooks/          settings (тема, упрощённый режим, reduced motion), usePageMeta, useLocalizedPath
  entry-server.tsx  рендер любой страницы в HTML (только при сборке)
  lib/            leontief.ts (+тест), doughnutGeometry.ts, storage.ts, format.ts
  assets/lottie/  doughnut-complete.json
  styles/         index.css (токены, темы, шрифты по языкам, keyframes)
scripts/          prerender.mjs, og-images.mjs, site-url.mjs
public/           og/<язык>/<страница>.jpg (88 картинок превью), favicon.svg, favicon.ico, apple-touch-icon.png
docs/seo-pages.md таблица «адрес → title, description, og:image» для всех 88 страниц
vercel.json       выходная папка, адреса со слешем, заголовки кэша
```

## 4. Запуск

```bash
npm install
npm run dev          # http://localhost:5173
npm test             # Vitest, 54 теста
npm run build        # dist/: 88 готовых HTML + 404.html + sitemap.xml + robots.txt
npm run og           # перерисовать картинки превью после правки заголовков (нужен Chrome)
npm run build:hash   # HashRouter, без пререндера — для файлового хостинга
npm run build:embed  # MemoryRouter, без пререндера — для встраивания в iframe/песочницу
```

Node 22.18+ (скрипт `og` читает TypeScript-файлы напрямую). Для сборки достаточно Node 20+.

### Деплой на Vercel

1. Импортируйте репозиторий в Vercel. Настройки берутся из `vercel.json`: команда `npm run build`, папка `dist`, адреса со слешем в конце (`/uk` → 308 → `/uk/`).
2. Домен: Settings → Domains. Добавьте основной домен без www и для `www` выберите «Redirect to» основной домен. HTTP → HTTPS Vercel делает сам.
3. Адрес сайта для canonical, hreflang, og:url, og:image, sitemap и robots берётся из `SITE_URL`. Если её нет, Vercel подставляет `VERCEL_PROJECT_PRODUCTION_URL` (самый короткий ваш домен или `*.vercel.app`). Надёжнее задать явно: Settings → Environment Variables → `SITE_URL=https://ваш-домен` (Production и Preview), затем Redeploy.
4. `404.html` Vercel отдаёт сам со статусом 404 для любого неизвестного адреса. SPA-rewrite не нужен и не должен добавляться: он превратил бы 404 в «мягкую» 200.
5. Preview-деплои Vercel помечает `X-Robots-Tag: noindex` автоматически. Не включайте Bot Protection / Attack Challenge Mode для всего сайта: они могут блокировать ботов превью (TelegramBot, facebookexternalhit, WhatsApp и др.).

Локально без Vercel: `SITE_URL=https://ваш-домен npm run build`. Без переменной адреса указывают на `http://localhost:4173` (сборка предупредит).

## SEO и превью ссылок

* **Готовый HTML на каждом адресе.** Боты мессенджеров и соцсетей не выполняют JavaScript, поэтому всё, что им нужно, уже лежит в HTML: текст страницы, `<html lang dir>`, `<title>` (до 60 символов), description (до 160), canonical, 11 `hreflang` + `x-default`, `og:*` (`og:locale` + 10 `og:locale:alternate`), `twitter:*`, JSON-LD.
* **Одно место для метаданных:** `src/seo/head.ts`. Его использует и пререндер, и приложение при переходах между страницами, поэтому теги не расходятся. Тест `seo.test.ts` проверяет длины, уникальность, canonical, hreflang и JSON-LD для всех 88 страниц.
* **JSON-LD:** `WebSite` + `WebPage` на языке страницы, `about` → статья Wikipedia о модели пончика. Автора и организации нет: издатель не указан, а выдумывать его нельзя. Добавить можно в `buildHead()`.
* **Картинки превью:** 1200×630 JPEG, 42–85 КБ, своя для каждой страницы и языка. Главное — в центральных 630 px (часть приложений обрезает превью до квадрата), без почты и телефона. Отдаются как статические файлы, без оптимизатора.
* **Каждый h1** начинается с названия сайта (маленькой строкой над заголовком), поэтому ключевая фраза есть в заголовке каждой страницы.
* **sitemap.xml** — 88 адресов, у каждого 12 `xhtml:link` с hreflang. **robots.txt** разрешает всё и указывает sitemap.
* Полная таблица «адрес → title, description, og:image»: `docs/seo-pages.md`.

**После публикации:**
1. Google Search Console: добавьте домен, отправьте `https://ваш-домен/sitemap.xml`, затем «Проверка URL» → «Проверить страницу на сайте» → «Просмотреть проверенную страницу» → HTML.
2. Facebook Sharing Debugger (developers.facebook.com/tools/debug): вставьте адрес, нажмите «Scrape Again».
3. LinkedIn Post Inspector (linkedin.com/post-inspector).
4. Telegram: отправьте ссылку боту @WebpageBot, он же обновляет кэш превью.
5. WhatsApp: отправьте ссылку себе и проверьте картинку и заголовок.
6. Bing Webmaster Tools — по желанию, туда же sitemap.

## 5. Дизайн-система

| Токен | Светлая | Тёмная | Роль |
|---|---|---|---|
| `--c-bg` | `#f3f8f5` | `#0b1a2a` | фон (мятно-белый / глубокий синий) |
| `--c-ink` | `#0f2740` | `#e7f0ec` | текст |
| `--c-dough` | `#3fae8a` | `#2f9c7c` | безопасное пространство |
| `--c-sand` | `#d9bf86` | `#c9ad72` | социальный фундамент |
| `--c-ocean` | `#1d4e89` | `#96bff2` | экологический потолок, ссылки, кнопки |
| `--c-short-fill` / `--c-over-fill` | `#e39b45` / `#a8325e` | `#d48a33` / `#ef94b8` | нехватка / выход за потолок |

* Все текстовые пары проверены на WCAG ≥ 4.5:1 в обеих темах.
* Цвета графиков прогнаны через валидатор (дальтонизм, ΔE в OKLab). Изначальная пара «зелёный ↔ розовый» не различалась при дейтеранопии — «выход за потолок» перекрашен. Остаточное замечание: в тёмной теме розовый немного светлее рекомендуемого диапазона. Цвет никогда не единственный носитель смысла: есть положение (внутри/снаружи), легенды, текстовый статус и режим «списком».
* Типографика: 1rem = 18px (в упрощённом режиме 21px). Заголовки hero 44–79px, страниц 43–76px, акценты 22–28px.
* Движение: одна сцена в hero (вращение + параллакс + «дыхание» дыры), reveal секций по одному разу, count-up, магнитная кнопка, свет за курсором, раскрытие карточек. Всё отключается в режиме reduced motion и в упрощённом режиме.

## 6. Доступность

* Семантические landmarks, skip-link (работает и с HashRouter), фокус переносится в `<main>` после навигации, `<title>` на каждой странице.
* Пончик: одна табуляционная остановка, стрелки/Home/End по 21 сегменту, выбор следует за фокусом, есть альтернативный вид «Списком».
* Вкладки аудиторий (Radix), раскрытия с `aria-expanded/controls`, переключатели `role="switch"`, `aria-live` для изменяемых результатов (игра, модель, формы, «60 секунд»).
* Диалог «60 секунд» — нативный `<dialog>` (ловушка фокуса, Esc). Автопрокрутку можно поставить на паузу (WCAG 2.2.2); при reduced motion она стартует на паузе.
* Упрощённый режим: крупнее шрифт, шрифт без засечек, анимации выключены, блок «Коротко» в начале каждой страницы.
* «Прочитать вслух» через Web Speech API (кнопка скрыта, если API нет). Ничего не мигает чаще 3 раз в секунду (самый быстрый цикл — 4,5 с).
* Карта: SVG помечена как изображение, управление идёт через список городов рядом.
* Без JS страница всё равно читается: весь текст есть в HTML, а стартовая прозрачность анимаций отключается через `<noscript><style>`.
* `<html lang>` и `dir` правильные уже в HTML каждой страницы; у ссылок переключателя языка есть `lang` и `hreflang`.

## 7. Проверка фактов: что уточнено по сравнению с ТЗ

Факты проверены по первоисточникам в декабре 2026 года (см. `src/data/sources.ts`, 45 источников).

| В ТЗ | На сайте | Почему |
|---|---|---|
| «60+ городов DEAL» | **50** местных правительств в рецензируемом обзоре (окт. 2025) и **100+** в диалоге с DEAL | Первоисточника для «60+» не нашлось. На сайте это объяснено открыто. |
| 12 потребностей: …работа, доход, связь, **транспорт**, безопасность, равенство | 12 измерений самой Роуорт: еда, здоровье, образование, доход и работа, мир и справедливость, право голоса, соц. равенство, гендерное равенство, жильё, связи, энергия, вода | Транспорт — не отдельное измерение (общественный транспорт входит в показатели). |
| Потолок: 10 пунктов, включая **пластик** | 9 планетарных границ; пластик входит в «новые вещества» | Так в рамке планетарных границ. |
| Beyond GDP: 31 индикатор в **4 блоках** | 31 индикатор в **3 измерениях** (благополучие сейчас; справедливость и включённость; устойчивость и стойкость) на основании «мир, права человека, уважение к планете» | Так в докладе «Counting What Counts» (7 мая 2026). |
| «Tier-классификация» в Beyond GDP | Не упоминается | Подтверждения не нашлось. Вместо неё приведён проверяемый факт: доклад сам призывает усилить показатели там, где данных мало. |
| Копенгаген — «ежегодный отчёт» | Ежегодный отчёт в рамках **пилота 2023–2025** | О продолжении после 2025 года данных нет — это сказано прямо. |
| Скептик №5: «план предусматривает компенсации… держатели суверенного долга — проигравшие» | Проигравшие названы общо (ископаемые активы, энергоёмкие отрасли, ресурсоёмкие привычки), плюс данные о неравенстве нагрузки | Конкретного «плана» с такими пунктами в источниках нет. |
| — | Добавлено 8-е возражение: «ни одна страна не внутри пончика» | Самый сильный эмпирический аргумент (O’Neill et al., 2018). |

Новые подтверждённые факты: 7 из 9 границ пересечены (Planetary Health Check, сент. 2025); медианная нехватка около 35% (около 3 млрд человек) и медианный выход за потолок около 2× (Fanning & Raworth, *Nature*, окт. 2025); TFFF запущен 6.11.2025, обещано более $5,5 млрд, цель $125 млрд, Нидерланды добавили $500 млн (окт. 2026); Львов есть в обзоре DEAL.

## 8. Тесты (54)

* `lib/leontief.test.ts` — обращение матрицы, учебный пример 2×2, «выпуск > спроса», «больше чистой энергии → меньше выбросов», вырожденная матрица.
* `content/content.test.ts` — у всех 10 переводов структура совпадает с EN; у каждого языка свои `lang` и `dir` (арабский — rtl), нет арабских и индийских цифр; 12 + 9 измерений; в каждом языке не меньше 7 возражений со «спорным» и существующими источниками; **нет запрещённых слов** (ru, uk, en, es, fr, pt, id); все ссылки https.
* `seo/seo.test.ts` — у каждой из 88 страниц свой адрес, который разбирается обратно; неизвестные адреса, чужие префиксы и `/en/` — 404; title ≤ 60 и description ≤ 160, все уникальны; canonical, og:url и картинка — абсолютные и про эту же страницу; полный набор hreflang + x-default; валидный JSON-LD; 404 с noindex; экранирование кавычек.
* `DoughnutChart` — 21 сегмент и одна табуляционная остановка; стрелки, Home/End; статус мира в accessible name; режим «списком».
* `SkepticCard` — «спорное» видно без клика; раскрытие с `aria-expanded`; источники с `rel="noopener noreferrer"`.
* `AudienceSwitcher` — 7 вкладок, клик и стрелки.
* `Settings` — переключатель языка ведёт ссылками на ту же страницу (`/proof/` → `/uk/proof/`), меняет текст, `<html lang>` и адрес; арабский по `/ar/` — rtl; упрощённый режим и тёмная тема; Esc закрывает панель; StatCounter при reduced motion.
* `Timeline` / `CeilingGame` — порядок событий; зоны игры и `aria-valuetext`.

## 9. Чек-лист самопроверки

| Критерий | Статус |
|---|---|
| WCAG 2.2 AA: контраст, фокус, клавиатура, скринридеры | ✅ Lighthouse a11y 100; контраст пересчитан вручную; вручную со скринридером **не проверялось** |
| `prefers-reduced-motion` + упрощённый режим | ✅ |
| Адаптивность 360–1920 | ✅ проверено скриншотами 390 и 1366 px, светлая и тёмная темы |
| Performance ≥ 85 (mobile) | ⚠️ 84–93: английский, хинди, бенгальский, украинский ≥ 86; арабский 83–85 из-за шрифта заголовков |
| Бандл < 800 КБ gzip | ✅ 584 КБ весь JS и CSS вместе со всеми 11 языками |
| SEO: готовый HTML, мета-теги, hreflang, превью, sitemap, 404 | ✅ все 88 страниц проверены без JS; 0 ошибок гидратации; 404 отдаёт статус 404 |
| Нет горизонтальной прокрутки на 360 px | ✅ 88 страниц (11 языков × 8) |
| Все 7 аудиторий раскрыты | ✅ выгоды, персонаж, оговорка, действия |
| Скептик-раздел ≥ 7 возражений, «спорное» не сглажено | ✅ 8, «спорное» видно всегда |
| Нет выдуманных данных | ✅ все цифры со ссылками и метками; персонажи и модель Леонтьева помечены как вымышленные/иллюстративные |
| Без трекеров, cookie, бэкенда; формы — честные заглушки | ✅ |

### Что осталось слабым — честно

1. **Схема показывает факт, а не масштаб** нехватки и выхода за потолок по сегментам. Посегментных чисел Fanning & Raworth (2025) в коде нет: их нужно взять из supplementary data статьи.
2. **Переводы без редактуры носителями.** Украинский, русский и английский написаны внимательно; китайский, хинди, испанский, арабский, французский, бенгальский, португальский и индонезийский — качественный машинный уровень. Перед продвижением нужна вычитка носителями, особенно терминов («пончик», «потолок», «трим-таб»).
3. **Боевой хостинг не проверен.** Статусы, редиректы, заголовки и превью проверены на локальном сервере, который ведёт себя как Vercel. На настоящем домене их нужно проверить ещё раз (см. «После публикации»).
4. **Скринридеры не тестировались вживую** (NVDA, VoiceOver). Автоматические проверки и тесты RTL — да.
5. **Карта схематичная** (110m, примеры, а не реестр). Дробные сегменты пончика в тёмной теме выглядят немного «землистыми».
6. **Озвучка** зависит от голосов ОС; украинского голоса может не быть.
7. **Lottie-анимация одна** (подтверждение форм). Остальная микроанимация — Motion/CSS.
8. Lighthouse запускался на локальном сервере, а не на боевом хостинге. Арабские страницы чуть ниже порога 85: крупный шрифт заголовков.
9. **Язык браузера больше не выбирается автоматически.** Язык теперь задаёт адрес (так требуют поисковики), и по `/` всегда открывается английский. Подсказки «есть версия на вашем языке» пока нет.

### Вопросы (не больше пяти)

1. Какой домен основной? Пока адрес берётся из `SITE_URL` или из `VERCEL_PROJECT_PRODUCTION_URL`.
2. Кто издатель сайта (человек или организация, ссылки на профили)? Это нужно для `Organization`/`Person` в JSON-LD.
3. Будет ли реальная рассылка и сбор возражений? Если да, через какой сервис и с какой политикой приватности?
4. Нужны ли посегментные данные Fanning & Raworth (2025) на схеме — то есть настоящие размеры «красных клиньев»?
5. Есть ли носители языков для вычитки восьми новых переводов?

---

## English

A static, multi-page site explaining Kate Raworth’s Doughnut Economics to people of every age and income, with sources and an honest skeptics’ section. 11 languages: English at `/`, and Ukrainian, Russian, Chinese, Hindi, Spanish, Arabic (right-to-left), French, Bengali, Portuguese and Indonesian under `/uk/`, `/ru/`, `/zh/` and so on.

**Stack:**
* React 19, Vite 8, TypeScript (strict), React Router 7 (lazy routes; `VITE_ROUTER=browser|hash|memory`).
* Build-time prerendering: `npm run build` writes 88 static HTML pages (8 pages × 11 languages) plus `404.html`, `sitemap.xml` and `robots.txt`; the browser hydrates them.
* Tailwind CSS 4 on CSS custom properties; Radix Tabs.
* Motion + GSAP ScrollTrigger (lazy) + lottie-web light (lazy).
* Modular D3 (`d3-shape`, `d3-geo` + `world-atlas`); lucide-react; self-hosted fonts via @fontsource.
* A tiny typed i18n layer with lazily loaded dictionaries; Vitest + React Testing Library (54 tests).

**Run:** `npm install && npm run dev` · `npm test` · `npm run build` (prerendered site in `dist/`) · `npm run og` (redraw preview images; needs Chrome).

**Deploy (Vercel):**
* Import the repo; `vercel.json` sets the build, the `dist` output and trailing-slash URLs.
* Set `SITE_URL=https://your-domain` in Environment Variables. Without it, Vercel’s `VERCEL_PROJECT_PRODUCTION_URL` is used.
* Redirect `www` to the apex domain in Settings → Domains.
* `404.html` is served with a real 404 status. Do not add an SPA rewrite.

**SEO:**
* Every address ships with its text and metadata in static HTML: title, description, canonical, hreflang (11 + x-default), Open Graph, Twitter Card and JSON-LD (`WebSite` + `WebPage`).
* Each page and language has its own 1200×630 JPEG preview.
* All metadata comes from `src/seo/head.ts`. See `docs/seo-pages.md` for every page’s title, description and image.

**Numbers:**
* Main JS 140 KB gzip; all JS and CSS with all 11 languages 584 KB gzip.
* Lighthouse mobile (local server with gzip): performance 84–93, accessibility / best practices / SEO 100, CLS 0.

**Fact-checking:** the brief’s figures were checked against primary sources (December 2026). Corrections:
* “60+ DEAL cities” → 50 local governments in a 2025 peer-reviewed overview plus 100+ in conversation with DEAL.
* The social foundation and ecological ceiling follow Raworth’s own 12 + 9 dimensions (no separate “transport” or “plastic”).
* Beyond GDP: 31 indicators in 3 dimensions plus foundational principles; no verified “tier classification”.
* Copenhagen’s annual report was a 2023–2025 pilot.

All 45 sources live in `src/data/sources.ts`, and every figure on the site carries a certainty label.

**Weak spots:**
* Segment sizes in the diagram are schematic.
* Translations need native-speaker editing; eight of them are machine-quality.
* Hosting behaviour was verified on a Vercel-like local server, not on the live domain.
* Arabic pages score 83–85 for mobile performance (large heading font).
* The browser language is no longer auto-selected: the address decides, and `/` is English.
* No live screen-reader testing yet.
* The map is coarse.

**Licence:** code MIT; texts CC BY-SA 4.0. The Doughnut concept and original diagram are by Kate Raworth and Christian Guthier (CC BY-SA 4.0); the interactive diagram here is redrawn from their model.
