# Євген Інфо Медіа — News Website MVP

Готовий MVP новинного сайту для онлайн-видання: українська та англійська версії, адмін-панель, створення новин з фото/відео та rich text, форма “Повідомити новину”, керування користувачами та заготовки автопостингу в Telegram, Facebook і Instagram.

## Стек

- Frontend: Next.js App Router, React, TypeScript
- Backend: NestJS, JWT, Passport, Prisma
- Database: PostgreSQL
- Monorepo: npm workspaces
- Docker: окремі Dockerfile для API та Web + root `docker-compose.yml`

## Що реалізовано

- Публічна українська версія сайту: `/`
- Публічна англійська версія сайту: `/en`
- Перемикач UA/EN у навігації
- Логотип клієнта у header та hero-блоці
- Жовто-блакитний дизайн у стилі прапора України
- Публічна стрічка новин
- Окрема сторінка новини українською: `/news/[slug]`
- Окрема сторінка новини англійською: `/en/news/[slug]`
- Кнопки поширення: Facebook, Telegram, LinkedIn, копіювання лінка
- Реєстрація та логін користувача
- JWT-авторизація
- Ролі `USER` та `ADMIN`
- Профіль користувача
- Лінк запрошення нового користувача з профілю
- Адмін-панель
- CRUD для новин
- Українські та англійські поля для новини
- Rich text editor для тексту новини: bold, italic, underline, headings, list, font size
- Додавання зображення або відео через URL або завантаження файлу
- Публікація новини у Telegram-канал
- Публікація новини у Facebook Page Feed
- Публікація в Instagram Business через Meta Graph API
- Форма “Повідомити новину”
- Адмін-перегляд повідомлених новин
- Статуси обробки повідомлень: `PENDING`, `IN_PROGRESS`, `PROCESSED`, `REJECTED`
- Нотатка адміністратора по повідомленій новині
- Керування користувачами в адмінці
- Створення нового `USER` або `ADMIN` з адмінки
- Dockerfile для `apps/api`
- Dockerfile для `apps/web`
- Docker Compose для PostgreSQL + API + Web
- Prisma seed з адмін-користувачем і тестовими новинами

## Вимоги для локального запуску без Docker

- Node.js 20.9+
- npm 10+
- Docker Desktop або локальний PostgreSQL

## Локальний запуск у dev-режимі

### 1. Встановити залежності

```bash
npm ci --no-audit --no-fund
```

### 2. Підняти PostgreSQL

```bash
npm run db:up
```

### 3. Перевірити env-файли

У проекті вже є dev-файли:

- `apps/api/.env`
- `apps/web/.env.local`

За потреби можна відновити їх із прикладів:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.local.example apps/web/.env.local
```

### 4. Згенерувати Prisma Client і застосувати міграції

```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

### 5. Запустити API та сайт

```bash
npm run dev
```

Після запуску:

- Frontend: http://localhost:3000
- English version: http://localhost:3000/en
- API: http://localhost:4000
- Healthcheck API: http://localhost:4000/health

## Docker запуск повного проекту

У корені проекту:

```bash
docker compose up --build -d
```

Або через npm script:

```bash
npm run docker:up
```

Після запуску:

- Web: http://localhost:3000
- API: http://localhost:4000
- PostgreSQL: localhost:5433

Зупинити:

```bash
npm run docker:down
```

## Доступ до адмінки

Після seed створюється адмін:

```txt
email: admin@example.com
password: admin12345
```

Перед реальним запуском обов’язково змініть `ADMIN_EMAIL`, `ADMIN_PASSWORD` і `JWT_SECRET`.

## Основні frontend URL

- `/` — головна українська сторінка
- `/en` — головна англійська сторінка
- `/news/[slug]` — українська сторінка новини
- `/en/news/[slug]` — англійська сторінка новини
- `/report` — повідомити новину українською
- `/en/report` — report news англійською
- `/login` — логін
- `/register` — реєстрація
- `/profile` — профіль користувача + лінк запрошення
- `/admin` — адмінка
- `/admin/news` — керування новинами
- `/admin/news/new` — створення новини
- `/admin/reports` — повідомлені новини зі статусами
- `/admin/users` — керування користувачами

## Основні API URL

- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`
- `PATCH /users/me`
- `GET /news`
- `GET /news/:slug`
- `POST /reports`
- `GET /admin/news`
- `POST /admin/news`
- `GET /admin/news/:id`
- `PATCH /admin/news/:id`
- `DELETE /admin/news/:id`
- `POST /admin/news/:id/publish`
- `POST /admin/news/:id/post-telegram`
- `POST /admin/news/:id/post-facebook`
- `POST /admin/news/:id/post-instagram`
- `POST /admin/media`
- `GET /admin/reports`
- `PATCH /admin/reports/:id`
- `GET /admin/users`
- `POST /admin/users`
- `PATCH /admin/users/:id`

## Telegram автопостинг

У `apps/api/.env` заповніть:

```env
TELEGRAM_BOT_TOKEN="123456:bot-token"
TELEGRAM_CHANNEL_ID="@your_channel"
```

Бот має бути адміністратором Telegram-каналу.

## Facebook автопостинг

У `apps/api/.env` заповніть:

```env
FACEBOOK_PAGE_ID="your_page_id"
FACEBOOK_PAGE_ACCESS_TOKEN="page_access_token"
META_GRAPH_VERSION="v25.0"
```

Потрібен Page Access Token з правами для публікації на Facebook-сторінку.

## Instagram автопостинг

У `apps/api/.env` заповніть:

```env
INSTAGRAM_BUSINESS_ACCOUNT_ID="instagram_business_account_id"
INSTAGRAM_ACCESS_TOKEN="instagram_or_page_access_token"
META_GRAPH_VERSION="v25.0"
```

Важливо: Instagram Graph API приймає тільки публічно доступні URL зображень/відео. Якщо сайт працює на localhost, Instagram не зможе забрати локальний файл. Для production потрібно, щоб `API_PUBLIC_URL` і `FRONTEND_URL` були HTTPS-доменами.

## Медіафайли

Адмін може додати зображення або відео до новини двома способами:

1. Вставити URL у поле `URL зображення` або `URL відео / YouTube / MP4`.
2. Завантажити файл через input у формі новини.

Завантажені файли зберігаються в API у директорії `uploads`. У Docker Compose для них створено volume `api_uploads`.

## Production-нотатки

Для реального запуску потрібно:

1. Замінити `JWT_SECRET` на довгий випадковий секрет.
2. Змінити email/password адміністратора.
3. Налаштувати домен і `FRONTEND_URL`.
4. Налаштувати `API_PUBLIC_URL` на публічний HTTPS API-домен.
5. Налаштувати `CORS_ORIGIN` під домен фронтенду.
6. Додати Telegram/Facebook/Instagram ключі після створення сторінок і каналів.
7. Для стабільної роботи з великими медіафайлами краще підключити S3/Cloudflare R2 або інший object storage.
8. Для форми “Повідомити новину” на production бажано додати CAPTCHA/anti-spam.
9. Rich text зараз зберігається як HTML від адміністратора. Не відкривайте доступ до редактора неперевіреним користувачам.

## Нотатка

Це MVP без повноцінної редакційної системи рівня великого медіа. У проєкті немає складного workflow погодження редактором, Google News/AMP, рекламного кабінету, коментарів, платної підписки або автоматичного перекладу. Але він закриває базовий обсяг, який потрібен для старту новинного сайту клієнта.
