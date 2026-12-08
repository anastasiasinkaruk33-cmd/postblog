const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const auth = require('../controllers/authController');

// захист від підбору пароля
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, message: 'Забагато спроб, зачекайте 15 хвилин' });

router.get('/register', auth.registerForm);
router.post('/register', limiter, auth.register);
router.get('/login', auth.loginForm);
router.post('/login', limiter, auth.login);
router.post('/logout', auth.logout);

module.exports = router;
