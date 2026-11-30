# Взгляд сверху · Ведическая астрология и Индия

Сайт двух экспертов по ведической астрологии, ягьям и турам в Индию.
Позиционирование: «Мы читаем вашу карту и ведём вас по ней — от консультации до поездки в места силы».

MVP по ТЗ (`ТЗ сайт «Ведическая астрология и Индия».md`): сайт, который принимает заявки.

## Стек

- **Nuxt 4** (Vue 3) + TypeScript
- **Nuxt UI 4** + **Tailwind CSS 4** — дизайн-токены «Ночной Варанаси»
- **GSAP + ScrollTrigger** и **Lenis** — богатая анимация и плавный скролл
- **Supabase** (self-hosted на VPS) — БД и заявки
- **Telegram Bot API** — мгновенные уведомления о заявках

## Разделы

Главная · Консультации · Ягьи (список + страница) · Туры (список + страница) ·
Обучение* · Журнал* · О нас · Правовые страницы

\* Обучение и Журнал — этап 2 (заглушки-лендинги с формой), чтобы навигация не вела в 404.

## Дизайн-система (ТЗ §5)

Токены в `app/assets/css/main.css`: `deep #151934`, `deeper #10132A`, `surface #2B3160`,
`line #4A5080`, `accent (шафран) #E3A857`, `ink/ivory #F4EDE1`, `muted2 #BDB4A4`.
Шрифты: Cormorant Garamond (заголовки) + Manrope (текст), Google Fonts с `display=swap`.
Фирменные элементы: арочные рамки (`ArchFrame`), кольцо накшатр (`NakshatraRing`),
силуэт храмов у реки (`TempleSilhouette`), звёздное небо (`StarField`).

## Анимация

- `app/plugins/animation.client.ts` — Lenis + синхронизация с ScrollTrigger, плавный скролл к якорям.
- `app/plugins/reveal.ts` — директива `v-reveal` (раскрытие по скроллу, каскад `{ stagger }`), SSR-safe.
- Hero на Главной — GSAP-таймлайн (арки, заголовок, параллакс кольца и силуэта).
- Всё уважает `prefers-reduced-motion`.

## Запуск

```bash
npm install
cp .env.example .env   # заполнить SUPABASE_* / TELEGRAM_*
npm run dev            # http://localhost:3000
npm run lint           # ESLint (чисто)
```

## Окружение (`.env`)

| Переменная | Назначение |
|---|---|
| `SUPABASE_URL` | URL Supabase API (self-hosted, порт 8000) |
| `SUPABASE_KEY` | anon key (клиент) |
| `SUPABASE_SERVICE_KEY` | service_role — только сервер, для записи заявок в обход RLS |
| `TELEGRAM_BOT_TOKEN` | токен бота для уведомлений |
| `TELEGRAM_CHAT_IDS` | id чатов организаторов (через запятую) |
| `TELEGRAM_CONTACT` | ссылка на личку для кнопки «Написать в Telegram» |
| `INSTAGRAM_URL` | ссылка на Instagram |
| `YANDEX_METRIKA_ID` | id счётчика Метрики (цели `lead_*` на формы) |
| `OPERATOR_NAME`, `OPERATOR_INN`, `OPERATOR_OGRN`, `OPERATOR_ADDRESS`, `OPERATOR_EMAIL` | реквизиты исполнителя в подвале и документах (по умолчанию — ИП Карпенкова Т. С.; адрес — только регион, без улицы и дома) |
| `PAY_LINK_YAGYA`, `PAY_LINK_CONSULT`, `PAY_LINK_TOUR` | платёжные ссылки ЮKassa без суммы для кнопок «Оплатить» на /yagyi, главной и /tury; пусто — кнопка скрыта |

## База данных

Схема — `supabase/migrations/0001_init.sql` (services, yagyas, tours, tour_days,
courses, articles, reviews, leads) с политиками RLS: контент читается всеми,
заявки может вставлять `anon`, читает их только сервер (service_role).

**Чтобы заявки начали сохраняться:** применить миграцию к Supabase на VPS
(SQL Editor в Studio или `psql`), затем задать `TELEGRAM_BOT_TOKEN` и `TELEGRAM_CHAT_IDS`.
Пока таблицы/токена нет, форма всё равно показывает экран «Спасибо» в dev, а сервер
пишет в лог, что заявка не сохранена.

## Заявки → Telegram

`server/api/lead.post.ts`: валидация → запись в `leads` → уведомление в Telegram.
Формы: консультация, участие в ягье, бронь тура, курс, лист ожидания. У каждой —
согласие на обработку данных и экран «Спасибо».

## Контент

Ягьи, практики, туры, отзывы и ссылки оплаты хранятся в Supabase и правятся в админке
(`/admin`). Сайт получает их через `server/api/content.get.ts` один раз при SSR
(плагин `app/plugins/content.ts`). Если БД не настроена, недоступна или таблица пуста,
показываются встроенные данные из `shared/catalog.ts` — сайт не ломается.

## Админка (`/admin`)

Разделы: обзор, ягьи, практики, туры (обложка, галерея, программа), отзывы (модерация
присланных с сайта), заявки (статус «обработана»), настройки (ссылки ЮKassa, Telegram,
Instagram). Работает только в браузере (`ssr: false`), закрыта от поисковиков.
Записи идут из браузера под сессией эксперта; права проверяет RLS через `yagya.is_admin()`.

**Запуск (один раз):**
1. Применить `supabase/migrations/0004_admin.sql` (после 0001–0003) в SQL Editor Studio.
   Она создаёт таблицы `admins` и `settings`, добавляет колонки каталога, политики RLS и
   публичный Storage-бакет `yagya-media` для картинок.
2. Studio → Authentication → Add user: создать пользователя для каждого эксперта
   (email + пароль, «Auto confirm user»).
3. Дать им доступ:
   ```sql
   insert into yagya.admins (user_id, email)
   select id, email from auth.users where email in ('эксперт1@почта', 'эксперт2@почта');
   ```
4. Войти на `/admin/login` и на «Обзоре» нажать «Перенести контент сайта в базу» —
   текущие ягьи, практики, туры и отзывы скопируются в БД (непустые разделы не трогаются).
5. В «Настройках» вставить ссылки ЮKassa. Значения `PAY_LINK_*` из `.env` остаются
   запасным вариантом, пока поле в админке пустое.

Для self-hosted Supabase: в `.env` Supabase-сервера `SITE_URL`/`API_EXTERNAL_URL` должны
указывать на публичный адрес, иначе ссылки на картинки из Storage будут вести на localhost.

## SEO

`title`/`description`/OG на каждой странице, микроразметка `Event` (ягьи, туры),
`server/routes/sitemap.xml.ts`, `public/robots.txt`.

> ⚠️ Перед публикацией: закрыть порт Postgres 5432 файрволом, поднять HTTPS для
> Supabase API, заполнить реальный контент и правовые страницы.
