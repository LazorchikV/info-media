# News MVP — Next.js + NestJS

Готовий MVP новинного сайту: публічна стрічка новин, сторінка новини, адмінка, профіль користувача, створення/редагування новин, форма “Повідомити новину”, кнопки поширення, заготовки автопостингу в Telegram та Facebook.

## Стек

- Frontend: Next.js App Router, React, TypeScript
- Backend: NestJS, JWT, Passport, Prisma
- Database: PostgreSQL
- Monorepo: npm workspaces

## Що вже є

- Реєстрація та логін користувача
- JWT-авторизація
- Ролі `USER` та `ADMIN`
- Профіль користувача
- Адмін-панель
- CRUD для новин
- Статуси новин: `DRAFT` / `PUBLISHED`
- Публічна головна сторінка з опублікованими новинами
- Окрема сторінка новини
- Кнопки “Поділитися”: Facebook, Telegram, копіювання посилання
- Форма “Повідомити новину”
- Адмін-перегляд повідомлених новин
- Автопостинг новини у Telegram-канал
- Заготовка автопостингу у Facebook Page Feed через Meta Graph API
- Docker Compose для PostgreSQL
- Prisma seed з адмін-користувачем

## Вимоги

- Node.js 20.9+
- npm 10+
- Docker Desktop або локальний PostgreSQL

## Швидкий запуск

### 1. Встановити залежності

```bash
npm ci --no-audit --no-fund
```

Якщо хочеш повністю відтворити версії з `package-lock.json`, можна використати `npm ci`.

### 2. Підняти PostgreSQL

```bash
npm run db:up
```

### 3. Створити env-файли

Скопіюй root env для API:

```bash
cp .env.example apps/api/.env
```

Створи env для Next.js:

```bash
cp apps/web/.env.local.example apps/web/.env.local
```

### 4. Згенерувати Prisma Client і застосувати схему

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
- API: http://localhost:4000
- Healthcheck API: http://localhost:4000/health

## Доступ до адмінки

Після seed створюється адмін:

```txt
email: admin@example.com
password: admin12345
```

Зміни ці дані в `apps/api/.env` перед реальним деплоєм.

## Основні URL

### Frontend

- `/` — головна сторінка
- `/news/[slug]` — сторінка новини
- `/report` — повідомити новину
- `/login` — логін
- `/register` — реєстрація
- `/profile` — профіль користувача
- `/admin` — адмінка
- `/admin/news` — керування новинами
- `/admin/news/new` — створення новини
- `/admin/reports` — повідомлені новини

### Backend API

- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`
- `GET /news`
- `GET /news/:slug`
- `POST /reports`
- `GET /admin/news`
- `POST /admin/news`
- `PATCH /admin/news/:id`
- `DELETE /admin/news/:id`
- `POST /admin/news/:id/publish`
- `POST /admin/news/:id/post-telegram`
- `POST /admin/news/:id/post-facebook`
- `GET /admin/reports`

## Telegram автопостинг

У `apps/api/.env` заповни:

```env
TELEGRAM_BOT_TOKEN="123456:bot-token"
TELEGRAM_CHANNEL_ID="@your_channel"
```

Бот має бути адміністратором каналу.

## Facebook автопостинг

У `apps/api/.env` заповни:

```env
FACEBOOK_PAGE_ID="your_page_id"
FACEBOOK_PAGE_ACCESS_TOKEN="page_access_token"
META_GRAPH_VERSION="v25.0"
```

Потрібен Page Access Token з правами, достатніми для публікації на сторінку. Якщо ключі не задані, кнопка в адмінці покаже помилку, але сайт працюватиме.

## Нотатка про Prisma

Під час `npm run prisma:generate` Prisma може завантажувати engine-бінарники. Для цього потрібен нормальний доступ до інтернету. Якщо команда падає через мережу або DNS, повтори її після відновлення з’єднання.

## Production-нотатки

Для реального запуску потрібно:

1. Замінити `JWT_SECRET` на довгий випадковий секрет.
2. Змінити email/password адміністратора.
3. Налаштувати домен і `FRONTEND_URL`.
4. Налаштувати `CORS_ORIGIN` під домен фронтенду.
5. Перевести PostgreSQL з локального Docker на production-базу.
6. Додати storage для зображень, якщо потрібне завантаження файлів, а не URL.
7. Підключити email/anti-spam для форми “Повідомити новину”.

## Важливо

Це MVP без складного технічного завдання. Він закриває базову бізнес-логіку, але не містить повноцінного Google News workflow, AMP, реклами, редакційного погодження, медіабібліотеки, модерації коментарів або платної підписки.


## Windows/npm install note

Якщо `npm install` або `npm ci` довго висить без логів, зупини команду через `Ctrl+C`, перевір версії `node -v` та `npm -v`, потім виконай:

```powershell
npm config set registry https://registry.npmjs.org/
npm cache verify
Remove-Item -Recurse -Force .\node_modules, .\apps\api\node_modules, .\apps\web\node_modules -ErrorAction SilentlyContinue
npm ci --no-audit --no-fund --foreground-scripts --verbose
```

Потрібен Node.js `>=20.9.0` і npm `>=10.0.0`.
