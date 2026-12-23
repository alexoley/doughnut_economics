# Экономика пончика — для всех · Doughnut Economics for everyone

Статичный многостраничный сайт об «экономике пончика» Кейт Роуорт для людей любого возраста и достатка. Это маленький «мир-пончик», который можно исследовать: глиняная планета-тор, дыра в центре (нехватка) и стеклянная оболочка снаружи (потолок планеты). Каждая цифра — с источником; честный раздел скептика не короче рекламных страниц.

Под каждой картинкой есть настоящий семантический HTML (пререндер при сборке). Холст 3D помечен `aria-hidden`, а текст и холст управляются одним состоянием (`src/store/world.ts`). Бэкенда, внешних API, CDN, трекеров, аналитики и cookie нет.

*English version below.*

---

## 1. Запуск

```bash
npm install
npm run dev            # http://localhost:5173
npm test               # Vitest: 130 тестов в 17 файлах
npm run build          # dist/: 110 готовых HTML (10 страниц × 11 языков) + 404.html + sitemap.xml + robots.txt
npm run preview        # отдать dist/ на http://localhost:4173
npm run check:words    # запрещённые слова («просто», «легко», «всего лишь», simply, easy, just…) в текстах сайта
npm run check:budgets  # JS первого экрана ≤ 200 КБ gzip на каждой странице, весь JS ≤ 800 КБ gzip (после build)
npm run qa -- <режим>  # проверки в браузере на собранном сайте, см. раздел 6
npm run og             # перерисовать картинки превью (нужен Chrome)
npm run qr             # перерисовать QR-коды в подвале (public/qr/<язык>.svg и .png)
```

Node 22 (для `og` и `qa`; для сборки хватит Node 20+). `npm run qa` нужен запущенный `npm run preview` и установленный Google Chrome (`CHROME_PATH`, если он не в `/usr/bin/google-chrome`).

### Деплой на Vercel

1. Импортируйте репозиторий в Vercel. Настройки берутся из `vercel.json`: команда `npm run build`, папка `dist`, адреса со слешем в конце (`/uk` → 308 → `/uk/`).
2. Домен: Settings → Domains. Добавьте основной домен без www и для `www` выберите «Redirect to» основной домен. HTTP → HTTPS Vercel делает сам.
3. Адрес сайта для canonical, hreflang, og:url, og:image, sitemap и robots берётся из `SITE_URL`. Если её нет, Vercel подставляет `VERCEL_PROJECT_PRODUCTION_URL` (самый короткий ваш домен или `*.vercel.app`). Надёжнее задать явно: Settings → Environment Variables → `SITE_URL=https://ваш-домен` (Production и Preview), затем Redeploy.
4. `404.html` Vercel отдаёт сам со статусом 404 для любого неизвестного адреса. SPA-rewrite не нужен и не должен добавляться: он превратил бы 404 в «мягкую» 200.
5. Preview-деплои Vercel помечает `X-Robots-Tag: noindex` автоматически. Не включайте Bot Protection / Attack Challenge Mode для всего сайта: они могут блокировать ботов превью (TelegramBot, facebookexternalhit, WhatsApp и др.).

Локально без Vercel: `SITE_URL=https://ваш-домен npm run build`. Без переменной адреса указывают на `http://localhost:4173` (сборка предупредит).

### SEO и превью ссылок

* **Готовый HTML на каждом адресе.** Боты мессенджеров и соцсетей не выполняют JavaScript, поэтому всё, что им нужно, уже лежит в HTML: текст страницы, `<html lang dir>`, `<title>` (до 60 символов), description (до 160), canonical, 11 `hreflang` + `x-default`, `og:*` (`og:locale` + 10 `og:locale:alternate`), `twitter:*`, JSON-LD.
* **Одно место для метаданных:** `src/seo/head.ts`. Его использует и пререндер, и приложение при переходах между страницами, поэтому теги не расходятся. Тест `seo.test.ts` проверяет длины, уникальность, canonical, hreflang и JSON-LD для всех 110 страниц.
* **JSON-LD:** `WebSite` + `WebPage` на языке страницы, `about` → статья Wikipedia о модели пончика. Автора и организации нет: издатель не указан, а выдумывать его нельзя. Добавить можно в `buildHead()`.
* **Картинки превью:** 1200×630 JPEG, 42–85 КБ, своя для каждой страницы и языка. Главное — в центральных 630 px (часть приложений обрезает превью до квадрата), без почты и телефона. Отдаются как статические файлы, без оптимизатора.
* **Каждый h1** начинается с названия сайта (маленькой строкой над заголовком), поэтому ключевая фраза есть в заголовке каждой страницы.
* **sitemap.xml** — 110 адресов, у каждого 12 `xhtml:link` с hreflang. **robots.txt** разрешает всё и указывает sitemap.
* Полная таблица «адрес → title, description, og:image»: `docs/seo-pages.md`.
* **QR-код в подвале** ведёт на главную того же языка: `https://doughnut-economics.vercel.app/` для английского, `…/uk/`, `…/ru/` и т. д. для остальных. Коды лежат в `public/qr/` (SVG на странице, PNG 888 px для слайдов и печати) и делаются своим кодировщиком без пакетов (`scripts/qr-encode.mjs`). Адрес задан в `scripts/qr-encode.mjs` и `src/data/qr.ts`: при смене домена поменяйте оба и запустите `npm run qr`, тест `src/content/qr.test.ts` следит, чтобы файлы совпадали с маршрутами сайта.

**После публикации:**
1. Google Search Console: добавьте домен, отправьте `https://ваш-домен/sitemap.xml`, затем «Проверка URL» → «Проверить страницу на сайте» → «Просмотреть проверенную страницу» → HTML.
2. Facebook Sharing Debugger (developers.facebook.com/tools/debug): вставьте адрес, нажмите «Scrape Again».
3. LinkedIn Post Inspector (linkedin.com/post-inspector).
4. Telegram: отправьте ссылку боту @WebpageBot, он же обновляет кэш превью.
5. WhatsApp: отправьте ссылку себе и проверьте картинку и заголовок.
6. Bing Webmaster Tools — по желанию, туда же sitemap.

## 2. Страницы

Английский — в корне, остальные 10 языков — с префиксом (`/uk/`, `/ru/`, `/zh/`, `/hi/`, `/es/`, `/ar/`, `/fr/`, `/bn/`, `/pt/`, `/id/`).

| Адрес | Что там | Интерактив |
|---|---|---|
| `/` | герой с миром, «Зрозуміти за 60 секунд» (5 шагов: Назад / Далі / Пропустити), куда дальше | камера мира следует за прокруткой (без перехвата прокрутки) |
| `/what-is-doughnut` | что такое пончик, 12 потребностей и 9 границ | **«Збери пончик»**: 21 деталь, «Додати наступне», выбор любой детали, текстовая версия |
| `/why-it-matters` | почему это важно | **«Діра»** (12 потребностей, 100 квадратиков, условия, а не люди) и **«Стеля»** (9 границ, давление 2022), игра «Знайди тісто» |
| `/for-you` | «А що особисто мені?» | 7 аудиторий (вкладки) |
| `/sandbox` | песочница: удержать баланс | 4 стартовые точки, 8 рычагов, 3 неожиданности; модель открыта («Як це влаштовано») |
| `/how-to-count` | «З чого зроблена річ» | футболка / телефон / хлеб по цепочке «затраты-выпуск» Леонтьева, два уровня глубины |
| `/proof` | это уже происходит | **«Світ у 2000 і 2022»** (два состояния, график и таблица), **глобус** + поиск по списку мест |
| `/skeptic` | 10 честных возражений | фильтр по темам, у каждой карточки — «в чём скептик прав» и «что остаётся спорным» |
| `/act` | каждый может быть трим-табом | **трим-таб** (корабль с инерцией, без таймера и проигрыша) → действия для выбранной аудитории; **связывание времени** («что я передам», хранится только на устройстве) |
| `/about` | методология, источники, **6 находок** | список находок со ссылками на страницы, где они спрятаны |

У каждого интерактива есть цель в одном предложении, управление с клавиатуры и альтернатива перетаскиванию, «Скинути/Почати знову», текстовый результат (`aria-live`) и вариант без 3D. Очков, серий и давления нет. Всё, что запоминается (настройки, найденные находки, текст «что я передам»), лежит в `localStorage` в `try/catch`; если хранилище недоступно, сайт честно говорит, что не сохранил.

## 3. Структура

```
src/
  pages/            10 страниц + 404 (лениво, с пререндером)
  components/
    atoms/          Badge, Button, Container, ExternalLink, MagneticButton
    molecules/      AccessibilityToggle («Зручність»), PauseButton, LanguageSwitcher, HeaderSheet,
                    ReadAloudButton, StatCounter, SegmentedControl, Section, Reveal, FindSpot, SkepticAsks…
    organisms/      BuildDoughnut, HoleExplorer, CeilingExplorer, CeilingGame, TrimTabGame, PassOn,
                    DataYears, DealMap (глобус), SixtySeconds, SkepticCard, AudienceSwitcher, DoughnutChart…
  world/            мир: WorldStage (окно в мир на странице), World2D (уровень 1, SVG), WorldHost (выбор уровня),
                    quality.ts + probe.worker.ts (определение уровня), camera.ts, shapes.ts (фигуры из частиц),
                    sound.ts (процедурный звук), engine/ (3D: controller, objects, materials, post)
  store/world.ts    одно состояние мира: выбор, состояние 2000/2022, собранные детали, пауза, звук, уровень графики
  sim/              модели без интерфейса: sandbox.ts, trimtab.ts, things.ts (+ тесты)
  content/          types.ts (контракт), 11 языков, facts.ts (все числа), extra/ (тексты v2: en, uk, ru)
  data/             sources.ts (57 источников), conditions.ts, cities.ts, finds.ts, doughnut.ts, routes.ts
  lib/              leontief.ts (+тест), storage.ts, format.ts, motionFeatures.ts
  seo/, i18n/, hooks/, styles/index.css
scripts/            prerender.mjs, budgets.mjs, check-words.mjs, banned-words.mjs, qa.mjs, og-images.mjs, qr.mjs + qr-encode.mjs
```

## 4. Почему эти библиотеки

| Задача | Выбор | Почему |
|---|---|---|
| Сборка | Vite 8 + пререндер при сборке | Сайт статичный: сервер не нужен, каждая страница — готовый HTML, браузер его гидрирует. |
| Интерфейс | React 19, React Router 7, TypeScript strict | Ленивые страницы; тип `Content` не даёт собрать сайт, если в переводе не хватает ключа. |
| 3D | three.js + @react-three/fiber (`createRoot`, без `<Canvas>`) | Один холст на весь визит: он переезжает в самое видимое «окно» страницы, поэтому смена страницы — полёт камеры в том же мире. Грузится только на уровне 2–3, когда браузер свободен. |
| Состояние | zustand | Одно хранилище читают и HTML-интерфейс, и 2D/3D-мир. |
| Анимации | Motion (`LazyMotion` + `m`), CSS | Код анимаций Motion грузится после первого экрана. |
| Графики и карта | d3-shape, d3-geo + world-atlas 110m | Геометрию считает D3, рисует React (SVG) — так проще с доступностью. Глобус — отдельный ленивый чанк. |
| Вкладки | Radix Tabs | Правильные `tab`/`tabpanel` и стрелки. |
| Шрифты | @fontsource (Manrope, Source Serif 4, Noto для деванагари, бенгальского и арабского) | Без CDN. |
| Проверки | Vitest + Testing Library; playwright-core + axe-core (только dev) | Браузерные проверки идут с уже установленным Chrome, без скачивания браузеров. |

## 5. Уровни графики

| Уровень | Что | Когда |
|---|---|---|
| 0 | HTML + статичный SVG | без JavaScript: весь текст и картинка мира уже в HTML |
| 1 — «Легка» | 2D-мир на SVG (`World2D`), фоновое движение шагами | авто: нет WebGL2, программный рендер (SwiftShader, llvmpipe), Save-Data, ≤ 2 ГБ памяти или ≤ 2 ядра; потеря WebGL-контекста |
| 2 — «Стандартна» | 3D, DPR ≤ 1,5, 4500 частиц (2500 на сенсорных экранах) | большинство устройств |
| 3 — «Максимальна» | + тени, bloom, глубина резкости, зерно, DPR ≤ 2, 9000 частиц | ≥ 8 ГБ и ≥ 8 ядер, мышь |

* **Авто:** WebGL проверяется в Web Worker (`OffscreenCanvas`), чтобы не блокировать первые нажатия. Пока ответа нет, показан уровень 1. Перед загрузкой движка страница ещё раз проверяет, что ей самой дают WebGL-контекст: воркеру его могут дать, а странице нет (Chrome с 3D, выключенным политикой).
* **2D-мир (уровень 1)** — два SVG-слоя в одних координатах. Тяжёлый (~1100 элементов: земля, дома, деревья) меняется только вместе с данными. Лёгкий (лопасти мельниц, поезд, облака, контур выбранного сектора) меняется при анимации и выборе, поэтому шаг анимации или выбор не перерисовывает всю картинку.
* **Деградация:** если средний кадр дольше ~36 мс (28 fps) в течение 2,5 с, авто-уровень снижается на ступень.
* **Ручной выбор:** «Зручність» → Графіка (Авто / Легка / Стандартна / Максимальна). Для одного визита — `?graphics=light|standard|max`, для отладки — `?debug=world` (`window.__world`).
* **Не рисуем впустую:** мир не рисуется вне экрана и в скрытой вкладке; 2D-миры вне экрана замирают; кнопка паузы в шапке останавливает всё.
* **Reduced motion** (системная настройка или «Зручність»): камера не летает (смена кадров с коротким растворением), частицы не летят, параллакса нет.
* **Комфорт:** не больше 3 вспышек в секунду, курсор никогда не прячется.
* **Звук:** процедурный, Web Audio. По умолчанию выключен, включается явно в «Зручність», есть громкость. Ни один смысл не передаётся только звуком.

## 6. Проверки

* `npm test` — 113 тестов: скептик, вкладки аудиторий, «Зручність», пончик, переключатель языка, модель песочницы, Леонтьев, трим-таб, полнота переводов, у каждого факта есть источник и дата проверки, откат без WebGL, интерактивы v2.
* `npm run check:words` — запрещённые слова в UA/RU/EN (и es/fr/pt/id).
* `npm run check:budgets` — бюджеты JS по каждой из 110 страниц.
* `npm run qa -- axe` — axe (WCAG 2.0–2.2 A/AA) на каждой странице всех 11 языков, плюс тёмная тема для en/uk/ru/ar.
* `npm run qa -- width` — нет горизонтальной прокрутки при ширине 320 px на всех 110 страницах. `WIDTH=640 ZOOM=2 npm run qa -- width` — то же для окна 1280 px при масштабе 200%.
* `npm run qa -- header` — шапка на ширине 320–2560 px во всех 11 языках: логотип, название, ряд ссылок и кнопки не налезают друг на друга, название не обрезано, горизонтальной прокрутки нет. Ряд ссылок появляется с 112rem (1792 px при обычном размере текста), на более узких экранах вместо него меню.
* `npm run qa -- nojs` — без JavaScript у каждой страницы видны h1 и основной текст.
* `npm run qa -- motion` — при reduced motion: смена вида — мгновенная склейка, а не полёт (камера считается кадр за кадром); параллакса за мышью нет; частицы не летят; CSS-циклов нет. `MOTION=no-preference` — контрольный прогон: там всё это должно двигаться.
* `npm run qa -- keys` — 15 сценариев одной клавиатурой: все игры и интерактивы, тур «60 секунд», «Зручність», поиск мест, находка, «Прочитати вголос»; у каждого проверяется видимое кольцо фокуса.
* `npm run qa -- vitals` — лабораторные LCP/CLS/TBT/INP: каждая страница 3 раза (`RUNS`) в свежем Chrome, в отчёте медиана и разброс; процессор ×4 медленнее, «медленный 4G», композитинг на CPU (программный GPU в headless-Chrome добавляет ~200 мс к каждому кадру, на реальных устройствах этого нет). Это не Lighthouse, а замер тем же Chrome.
* `npm run qa -- shots [home|pages]` — скриншоты 375/768/1440, обе темы, все уровни графики (`qa/screenshots/`).

Отчёты пишутся в `qa/` (папка в `.gitignore`).

## 7. Как обновлять факты

1. **Число** — в `src/content/facts.ts` (`FACTS`, а показатели 2000/2022 — в `INDICATORS`): значение, `source` (id из реестра), `where` (таблица/страница), `checked` (дата сверки), `certainty` (данные / оценка / пример / иллюстрация).
2. **Источник** — в `src/data/sources.ts`: название в языке оригинала, издатель, год, URL.
3. **Тексты**, которые пересказывают число: `src/content/<язык>.ts` и `src/content/extra/*-{en,uk,ru}.ts`. Найдите старое число поиском во всех языках.
4. **Места на глобусе** — `src/data/cities.ts` (координаты, роли, источник) и `cityNames`/`cityNotes` в каждом языке. **Находки** — `src/data/finds.ts` и `src/content/extra/finds-*.ts`.
5. `npm test && npm run check:words && npm run build && npm run check:budgets`. Тесты не пропустят факт без источника или даты и перевод без ключа.

### Что уточнено по сравнению с первым ТЗ (v1)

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

## 8. Дизайн-система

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

## 9. Доступность

* WCAG 2.2 AA: landmarks, skip-link, после смены страницы меняется `<title>` и фокус переходит на h1.
* Клавиатура — везде, включая игры: корабль (← → / A D, «Пливти далі» в пошаговом режиме), глобус (стрелки, Home), рычаги песочницы, сборка пончика. У каждого перетаскивания есть кнопки.
* Холсты помечены `aria-hidden`; смысл всегда в тексте рядом (`aria-live`-статусы, таблицы к графикам).
* 320 px и масштаб 200% без горизонтальной прокрутки.
* «Зручність»: тема, размер текста, упрощённый режим, движение, уровень графики, звук.
* «Прочитати вголос» (Web Speech API): пауза, «читати далі», стоп. Если на устройстве нет голоса для языка страницы, кнопка говорит об этом, а не читает чужим голосом.
* Без JavaScript страница читается: текст в HTML, стартовая прозрачность анимаций снимается через `<noscript><style>`, счётчики сразу показывают настоящие числа.

## 10. Языки

UA, EN и RU полные. Остальные 8 языков (zh, hi, es, ar, fr, bn, pt, id) полные для текстов v1, а новые блоки v2 показывают на английском и помечены `lang="en"`. Английский живёт в корне `/`, потому что эти адреса уже проиндексированы (см. вопросы в отчёте).

---

## English

A static, multi-page site about Kate Raworth’s Doughnut Economics for people of every age and income. It is a small “doughnut world” to explore: a clay torus planet with a hole in the middle (shortfall) and a glass shell outside (the planet’s ceiling). Every number names its source, and the skeptics’ section is no shorter than the promotional pages.

Every picture sits on real semantic HTML (prerendered at build time). The 3D canvas is `aria-hidden`; text and canvas are driven by one store (`src/store/world.ts`). There is no backend, no external API, no CDN, no trackers, no analytics and no cookies.

**Run:**
* `npm install`, then `npm run dev`.
* `npm test` runs 113 tests.
* `npm run build` writes 110 HTML pages plus 404, sitemap and robots.
* `npm run preview` serves `dist/`.
* `npm run check:words` and `npm run check:budgets` check the texts and the JS budgets.
* `npm run qa -- axe|width|header|nojs|motion|keys|vitals|shots` runs browser checks on the built site. It needs `npm run preview` and an installed Chrome. `vitals` gives lab numbers (fresh Chrome per page, 4× CPU slowdown, slow 4G, CPU compositing), not Lighthouse scores.

**Pages:**
* `/`: hero and the 60-second tour.
* `/what-is-doughnut`: Build the Doughnut.
* `/why-it-matters`: the hole (12 needs) and the ceiling (9 boundaries).
* `/for-you`: seven audiences.
* `/sandbox`: eight levers, an open model.
* `/how-to-count`: what a thing is made of (Leontief input–output).
* `/proof`: the world in 2000 and 2022 as a chart and a table, and a globe with a searchable list.
* `/skeptic`: ten objections.
* `/act`: the trim-tab ship, then actions for the chosen audience; time-binding, stored on the device only.
* `/about`: method, sources and six hidden finds.

**Structure:**
* `src/pages/` holds the 10 pages.
* `src/components/` holds the components: `atoms`, `molecules` and `organisms`.
* `src/world/` holds the world:
  * the 2D SVG world, the stage windows and the level detection (with its worker);
  * camera, particle shapes and procedural sound;
  * `engine/`, the 3D code.
* `src/store/world.ts` is the one store.
* `src/sim/` holds the UI-free models: the sandbox, the trim tab and the input–output chains.
* `src/content/` holds the texts:
  * the type contract, 11 languages and `facts.ts`;
  * `extra/`, the v2 texts in en, uk and ru.
* `src/data/` holds the sources, places, finds and dimensions.
* `scripts/` holds prerendering, budgets, the banned-words check and the browser checks.

**Libraries:**
* Vite with build-time prerendering.
* React 19, React Router 7 and strict TypeScript.
* three.js with @react-three/fiber: one canvas for the whole visit, loaded only at levels 2–3.
* zustand for the store.
* Motion, through `LazyMotion` (its feature code loads after the first screen).
* d3-shape, and d3-geo with world-atlas (the globe is a lazy chunk).
* Radix Tabs; @fontsource fonts.
* For checks: Vitest, Testing Library, playwright-core and axe-core.

**Graphics levels:**
* **0**: HTML and a static SVG, without JS.
* **1**: the 2D SVG world. Chosen when there is no WebGL2, the renderer is software, Save-Data is on, the device is weak, or the WebGL context is lost.
* **2**: 3D at DPR ≤ 1.5.
* **3**: adds shadows, bloom, depth of field and grain.

How the level is chosen and changed:
* Auto-detection probes WebGL in a Web Worker and starts at level 1 until the answer arrives.
* Slow frames step the automatic level down.
* The level can be chosen manually in **Comfort**, or for one visit with `?graphics=light|standard|max`.
* Nothing renders off screen or in a hidden tab, and Pause stops everything.
* With reduced motion there are cuts instead of camera flights, no particle flight and no parallax.
* Sound is procedural (Web Audio). It is off by default and has its own toggle and volume. No meaning is carried by sound alone.

**Updating facts:**
* Numbers live in `src/content/facts.ts`, with value, source id, location in the source, date checked and certainty.
* Sources live in `src/data/sources.ts`.
* Texts that retell a number are in `src/content/<lang>.ts` and `src/content/extra/`.
* Places are in `src/data/cities.ts`; finds are in `src/data/finds.ts`.
* After a change, run `npm test`: it refuses a fact without a source or a checked date, and a translation with a missing key.

**Languages:**
* UA, EN and RU are complete.
* The other eight languages are complete for v1 texts. They show the new v2 blocks in English, marked `lang="en"`.

**Deploy (Vercel):**
* Import the repo; `vercel.json` sets the build, the `dist` output and trailing-slash URLs.
* Set `SITE_URL=https://your-domain` in Environment Variables. Without it, Vercel’s `VERCEL_PROJECT_PRODUCTION_URL` is used.
* Redirect `www` to the apex domain in Settings → Domains.
* `404.html` is served with a real 404 status. Do not add an SPA rewrite.

**SEO:**
* Every address ships with its text and metadata in static HTML: title, description, canonical, hreflang (11 + x-default), Open Graph, Twitter Card and JSON-LD (`WebSite` + `WebPage`).
* Each page and language has its own 1200×630 JPEG preview.
* All metadata comes from `src/seo/head.ts`. See `docs/seo-pages.md` for every page’s title, description and image.

**Fact-checking:** the brief’s figures were checked against primary sources (December 2026). Corrections:
* “60+ DEAL cities” → 50 local governments in a 2025 peer-reviewed overview plus 100+ in conversation with DEAL.
* The social foundation and ecological ceiling follow Raworth’s own 12 + 9 dimensions (no separate “transport” or “plastic”).
* Beyond GDP: 31 indicators in 3 dimensions plus foundational principles; no verified “tier classification”.
* Copenhagen’s annual report was a 2023–2025 pilot.

All 45 sources live in `src/data/sources.ts`, and every figure on the site carries a certainty label.

**Licence:** code MIT; texts CC BY-SA 4.0. The Doughnut concept and original diagram are by Kate Raworth and Christian Guthier (CC BY-SA 4.0); the interactive diagram here is redrawn from their model.
