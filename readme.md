# Post Blog

Веб-застосунок-блог: користувачі реєструються, публікують пости з фото, коментують, ставлять лайки та підписуються на авторів.

**Сайт:** https://postblog-ate5.onrender.com

## Можливості
- Перегляд списку всіх постів
- Створення, редагування та видалення постів (редагувати й видаляти може лише автор)
- Реєстрація, вхід і вихід
- Фото до постів та аватарки (JPG, PNG, WEBP, до 2 МБ)
- Лайки та коментарі (коментарі у спливаючому вікні, без перезавантаження сторінки)
- Підписки на авторів, стрічка «Мої підписки», списки підписників у профілі

## Технології
| Що | Для чого |
|---|---|
| Node.js, Express | сервер і маршрути |
| MongoDB, Mongoose | зберігання даних |
| EJS | HTML-шаблони |
| express-session, connect-mongo | сесії входу |
| bcryptjs | хешування паролів |
| multer | завантаження фото |
| express-rate-limit | захист від підбору пароля |
| dotenv | читання налаштувань з `.env` |

## Архітектура MVC
- **Model** (`models/`) описує дані та працює з базою
- **View** (`views/`) формує сторінки
- **Controller** (`controllers/`) обробляє запити та зв'язує модель з представленням

```
post-blog/
├── app.js          точка входу, налаштування сервера
├── config/         підключення до бази
├── models/         Post, User
├── views/          сторінки та спільні частини (partials)
├── controllers/    пости, користувачі, вхід
├── routes/         адреси застосунку
├── middleware/     перевірка входу, завантаження файлів
├── utils/          перевірка типу фото
└── public/         стилі, клієнтський JS, стандартна аватарка
```

## Дані
**Post:** title (заголовок), description (опис), author (автор), owner, image, likes, comments, дати створення та зміни.

**User:** username, passwordHash, avatar, following.

## Запуск на комп'ютері
### 1. Що потрібно
- Node.js 20 або новіший
- MongoDB: локальний або безкоштовний кластер MongoDB Atlas

### 2. Завантаження
```bash
git clone https://github.com/ВАШ_ЛОГІН/post-blog.git
cd post-blog
npm install
```

### 3. Налаштування
Створіть у корені проєкту файл `.env` (приклад є в `.env.example`):

```
MONGODB_URI=mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/postblog
SESSION_SECRET=довгий_випадковий_рядок
```

| Змінна | Опис |
|---|---|
| `MONGODB_URI` | рядок підключення до бази |
| `SESSION_SECRET` | ключ для підпису cookie сесії |
| `PORT` | порт, необов'язково (типово 3000) |

Згенерувати секрет:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Для Atlas також додайте свою IP-адресу в **Network Access**.

### 4. Старт
```bash
npm start
```
Відкрийте http://localhost:3000

## Адреси
| Метод | Адреса | Дія |
|---|---|---|
| GET | `/posts` | список постів (`?feed=following` — підписки) |
| POST | `/posts` | створити пост |
| GET | `/posts/:id/edit` | форма редагування |
| POST | `/posts/:id` | зберегти зміни |
| POST | `/posts/:id/delete` | видалити пост |
| GET | `/posts/:id/image` | фото поста |
| POST | `/posts/:id/like` | поставити або прибрати лайк |
| POST | `/posts/:id/follow` | підписатися на автора поста або відписатися |
| POST | `/posts/:id/comments` | додати коментар |
| POST | `/posts/:id/comments/:commentId/delete` | видалити свій коментар |
| GET, POST | `/register` | реєстрація |
| GET, POST | `/login` | вхід |
| POST | `/logout` | вихід |
| GET | `/users/:id` | профіль |
| GET | `/users/:id/avatar` | аватарка |
| POST | `/users/avatar` | змінити свою аватарку |
| POST | `/users/:id/follow` | підписатися з профілю або відписатися |

## Розгортання на Render
1. Створіть **New → Web Service** і підключіть репозиторій.
2. Build Command: `npm install`, Start Command: `npm start`.
3. Додайте в **Environment** змінні `MONGODB_URI` та `SESSION_SECRET`.
4. У MongoDB Atlas дозвольте підключення з Render (**Network Access**).

## Можливі помилки
| Помилка | Рішення |
|---|---|
| `running scripts is disabled` (PowerShell) | використовуйте `npm.cmd` замість `npm` |
| `Cannot find module` | виконайте `npm install` |
| `Не задано змінну SESSION_SECRET` | додайте її в `.env` |
| `Не вдалося підключитися до MongoDB` | перевірте `MONGODB_URI`, пароль і Network Access |
