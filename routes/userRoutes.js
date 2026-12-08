const router = require('express').Router();
const users = require('../controllers/userController');
const requireLogin = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/avatar', requireLogin, upload, users.setAvatar);
router.get('/:id', users.profile);
router.get('/:id/avatar', users.avatar);
router.post('/:id/follow', requireLogin, users.follow);

module.exports = router;
