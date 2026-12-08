require('dotenv').config();
const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const session = require('express-session');
const { MongoStore } = require('connect-mongo');
const connectDB = require('./config/db');
const postRoutes = require('./routes/postRoutes');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: false })); // читає дані з форм
app.use(express.static(path.join(__dirname, 'public'))); // CSS

if (!process.env.SESSION_SECRET) {
  console.error('Не задано змінну SESSION_SECRET');
  process.exit(1);
}
app.set('trust proxy', 1); // потрібно на Render
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    // сесії зберігаються в MongoDB, тому вхід не зникає після перезапуску
    store: MongoStore.create({ clientPromise: mongoose.connection.asPromise().then((c) => c.getClient()) }),
    cookie: { httpOnly: true, sameSite: 'lax', secure: 'auto', maxAge: 7 * 24 * 60 * 60 * 1000 },
  })
);
app.use((req, res, next) => {
  res.locals.user = req.session.user || null; // доступно в усіх шаблонах
  next();
});

app.use('/', authRoutes);
app.get('/', (req, res) => res.redirect('/posts'));
app.use('/posts', postRoutes);
app.use('/users', userRoutes);

app.use((req, res) => res.status(404).send('Сторінку не знайдено'));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send('Помилка сервера');
});

const PORT = process.env.PORT || 3000;

connectDB()
  .then(() => app.listen(PORT, () => console.log(`http://localhost:${PORT}`)))
  .catch((err) => {
    console.error('Не вдалося підключитися до MongoDB:', err.message);
    process.exit(1);
  });
