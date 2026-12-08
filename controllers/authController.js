// CONTROLLER: реєстрація, вхід, вихід
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const show = (res, mode, error = null, status = 200) => res.status(status).render('auth', { mode, error });

const signIn = (req, res, next, user) =>
  req.session.regenerate((err) => {
    if (err) return next(err);
    req.session.user = { id: String(user._id), username: user.username };
    res.redirect('/posts');
  });

exports.registerForm = (req, res) => show(res, 'register');
exports.loginForm = (req, res) => show(res, 'login');

exports.register = async (req, res, next) => {
  const username = String(req.body.username || '').trim();
  const password = String(req.body.password || '');
  if (username.length < 3 || username.length > 30 || password.length < 8) {
    return show(res, 'register', 'Логін: 3–30 символів, пароль: від 8 символів', 400);
  }
  try {
    const user = await User.create({ username, passwordHash: await bcrypt.hash(password, 10) });
    signIn(req, res, next, user);
  } catch (err) {
    if (err.code !== 11000) throw err; // 11000 = такий логін уже є
    show(res, 'register', 'Такий логін уже зайнятий', 400);
  }
};

exports.login = async (req, res, next) => {
  const user = await User.findOne({ username: String(req.body.username || '').trim() });
  const ok = user && (await bcrypt.compare(String(req.body.password || ''), user.passwordHash));
  if (!ok) return show(res, 'login', 'Неправильний логін або пароль', 401);
  signIn(req, res, next, user);
};

exports.logout = (req, res) => req.session.destroy(() => res.redirect('/posts'));
