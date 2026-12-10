# init.energy

Сайт INIT ENERGY: сонячні електростанції, накопичувачі SVIT і LITHIUMVALLEY, калькулятор окупності СЕС. Українська версія — на корені домену, англійська — під `/en/`.

**Стек:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Motion, lucide-react.

## Вимоги

- Node.js **22.18+** (рекомендовано 24 LTS): тести запускають `.ts` напряму.
- npm.

## Команди

| Команда | Що робить |
|---|---|
| `npm ci` | Встановити залежності точно за `package-lock.json` |
| `npm run dev` | Dev-сервер на http://localhost:3000 |
| `npm run lint` | ESLint |
| `npm test` | Тести формул калькуляторів і форми заявки (`node --test`) |
| `npm run build` | Продакшн-збірка (має проходити перед кожним мерджем) |
| `npm start` | Запуск зібраного сайту (порт 3000, інший — `npm start -- -p 3100`) |

## Змінні середовища

Задаються на сервері у `.env.local` або в systemd-сервісі. У Git їх немає.

| Змінна | Для чого |
|---|---|
| `LEAD_STORAGE_FILE` | Шлях до файлу заявок (за замовчуванням `storage/leads.jsonl`). Каталог має бути доступний для запису й не очищатися під час деплою. Поруч пишеться `leads-sent.jsonl` (результати відправки в Odoo; інший шлях — `LEAD_SENT_FILE`). |
| `ODOO_LEADS_URL`, `ODOO_LEADS_KEY` | Адреса й ключ модуля Odoo «Website Leads Gateway» (видає адміністратор Odoo: кнопка «Сайти» → «Додати сайт»). Лише на сервері, без `NEXT_PUBLIC_`, не в Git. Порожні — заявки пишуться тільки у файл. |
| `GOOGLE_SITE_VERIFICATION` | Код підтвердження Google Search Console (мета-тег `google-site-verification`). |
| `BING_SITE_VERIFICATION` | Код підтвердження Bing Webmaster Tools (`msvalidate.01`). |
| `NEXT_PUBLIC_GTM_ID`, `NEXT_PUBLIC_GA4_ID`, `NEXT_PUBLIC_GADS_ID`, `NEXT_PUBLIC_META_PIXEL_ID`, `NEXT_PUBLIC_TIKTOK_PIXEL_ID` | ID тегів аналітики й реклами. Завантажуються лише після згоди на cookie (аналітика → GA4, маркетинг → Google Ads, Meta, TikTok; GTM — після будь-якої згоди). Порожня змінна — тег не підключається. Вбудовуються під час `npm run build`, тож після зміни потрібна перезбірка. |

## Деплой

Сайт працює як Node.js-сервіс (systemd, назва за замовчуванням `init.energy`).

Юніт запускає Next з `-H localhost` і IPv4 першим, nginx (`/etc/nginx/sites-available/init.energy`) іде на `proxy_pass http://127.0.0.1:3001`:

```ini
Environment=NODE_OPTIONS=--dns-result-order=ipv4first
ExecStart=/usr/bin/npm run start -- -H localhost -p 3001
```

Не `-H 127.0.0.1`: Next нормалізує `127.0.0.1` до `localhost` і вважає переписування з `src/proxy.ts` (404, «в розробці», технічні роботи) зовнішнім — відповідь 500. Без `ipv4first` Node прив'язується до `::1`, і nginx дає 502.

```bash
./deploy.sh        # git pull гілки main, npm ci, npm run build, перезапуск сервісу
./maintenance.sh   # увімкнути / вимкнути екран «технічні роботи» (503) і перезапустити
npm run deploy     # оновити develop, змерджити його в main і запушити origin/main
```

Перед першим запуском:
1. Задати змінні середовища (див. вище).
2. Переконатися, що `storage/` (або `LEAD_STORAGE_FILE`) доступний для запису.
3. Після публікації: додати сайт у Google Search Console і Bing Webmaster, надіслати `https://init.energy/sitemap.xml`, перевірити сторінки в Rich Results Test.

## Заявки: файл і Odoo

Кожна заявка з форми (Server Action `src/app/actions/lead.ts`):

1. **Спершу дописується в `storage/leads.jsonl`** — постійна копія всіх заявок, рядки не змінюються й не видаляються.
2. Потім іде в Odoo (`src/lib/odoo-leads.ts`) з `request_id` = `id` заявки. Результат — рядок у `storage/leads-sent.jsonl`: `{ id, at, ok, leadId | error }`.
3. **Черга.** Якщо Odoo не відповідає (вимкнений, оновлюється, таймаут), заявка чекає у файлі. Щохвилини сервер перевіряє Odoo (`/ping`) і, щойно той відповідає, надсилає всі заявки, що чекають (`src/instrumentation.ts`). Чергу також одразу розвантажує перша заявка, яку Odoo прийняв. Поки Odoo мовчить, у `leads-sent.jsonl` нічого не пишеться. Заявки старші за 7 днів з черги випадають (лишаються у файлі). Odoo впізнає той самий `request_id`, тож дублів немає.
4. Відвідувач бачить «Дякуємо», якщо Odoo прийняв заявку або вона чекає в черзі. Помилка «Не вдалося надіслати заявку» — лише коли Odoo відмовив (ключ чи код, 3 відмови — і заявка виходить з черги) або файл не записався.

Вручну надіслати чергу: `npm run leads:resend` (бере змінні з `.env.local` / `.env` або з оточення).

Протокол Odoo — `docs/integration.md` у репозиторії модуля `nyaremiiy/init-odoo-site-leads`.

## Згода на cookie

Банер згоди й налаштування — `src/components/consent/`, логіка — `src/lib/consent/`. До рішення відвідувача сайт не робить жодного запиту до Google, Meta чи TikTok (Google Consent Mode v2 стоїть у «denied»). Змінити вибір можна будь-коли через «Налаштування cookie» у футері. Список cookie на сторінці «Політика cookie» — `src/content/cookies.ts`. Якщо додаєте новий тег або категорію, оновіть цей список і збільште `CONSENT_VERSION`, щоб банер з’явився знову.

## Події аналітики (dataLayer)

Усі події йдуть через `trackEvent` (`src/lib/analytics.ts`) і лише після згоди на аналітичні cookie; без згоди `dataLayer` порожній.

| Подія | Де | Параметри |
|---|---|---|
| `generate_lead` | форма заявки надіслана | `calculator`, `calculatorFields` |
| `contact_click` | телефон / email (заявка, футер) | `method`, `location` |
| `calculator_start`, `calculator_change`, `calculator_interaction`, `calculator_result_view`, `calculator_result_cta`, `calculator_cta_click` | калькулятори | поле, значення, мета |
| `product_tab_select` | вкладки накопичувачів на головній | продукт |
| `consent_update` | рішення в банері cookie | категорії |
| `article_feedback` | «Стаття була корисною?» у статті блогу | `slug`, `value`: `yes` / `no` |
| `share` | «Поділитися статтею» | `method`: `telegram` / `viber` / `facebook` / `copy` / `native`, `slug` |

Посилання «Поділитися» мають `?utm_source={telegram|viber|facebook|native}&utm_medium=share` — у GA4 видно, звідки прийшли.

`article_feedback` і `share` також пишуться у файл `storage/article-feedback.jsonl` (`ARTICLE_FEEDBACK_FILE`) — без персональних даних і без згоди на cookie. Звіт: `npm run feedback:report` (див. `docs/blog.md`).

## SEO і GEO

- Метадані кожної сторінки — `buildMetadata()` (`src/lib/seo/metadata.ts`): title, description, canonical, hreflang uk/en/x-default, Open Graph — один файл `public/og-image.png` (1200×630) для всіх сторінок, заголовок і опис — свої в кожної.
- Структуровані дані (JSON-LD) — `src/lib/seo/schema.ts`: Organization, WebSite, Service, Product, FAQPage, BreadcrumbList, HowTo, WebApplication.
- `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest` — `src/app/`.
- `/llms.txt` — коротка довідка для AI-пошуку (ChatGPT, Perplexity, Gemini), будується з `src/content/` під час збірки.
- Сторінки, на які вже є посилання, але які ще не створені, показують екран «в розробці» (404 + noindex). Список — `plannedPaths` у `src/content/routes.ts`. Коли сторінку створено, її шлях звідти прибирають.

## Де що лежить

```
src/app/              маршрути: (uk)/ — українські, en/ — англійські
src/components/       секції, UI-компоненти, layout (шапка, футер)
src/content/          усі факти й дані: продукти, рішення, FAQ, контакти, маршрути
messages/uk.json      тексти інтерфейсу українською
messages/en.json      тексти інтерфейсу англійською (ті самі ключі)
public/images/        фото (AVIF), прев'ю для соцмереж (og/)
docs/ai/              CONTEXT.md — правила й рішення, CHANGELOG.md — журнал змін
```

**Змінити текст чи факт** — у `src/content/*` або `messages/*.json`, обома мовами. Нова інформація оновлюється в усіх місцях сайту.

**Нова сторінка** виходить одразу двома мовами: маршрути в `(uk)/` і `en/`, шлях у `localizedPaths` (`src/i18n/config.ts`), запис у `src/app/sitemap.ts`.

## Правила роботи

Git-процес, стиль і правила для AI-агентів — у [`AGENTS.md`](AGENTS.md) і [`docs/ai/CONTEXT.md`](docs/ai/CONTEXT.md). Коротко: задача → гілка від `develop` → `npm run lint` і `npm run build` → merge `--no-ff` у `develop`. У `main` мерджить лише власник.
