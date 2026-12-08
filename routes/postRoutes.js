// які адреси за що відповідають
const router = require('express').Router();
const posts = require('../controllers/postController');
const requireLogin = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', posts.list);
router.get('/:id/image', posts.image);
router.post('/', requireLogin, upload, posts.create);
router.get('/:id/edit', requireLogin, posts.loadOwnPost, posts.editForm);
router.post('/:id', requireLogin, posts.loadOwnPost, upload, posts.update);
router.post('/:id/delete', requireLogin, posts.loadOwnPost, posts.remove);
router.post('/:id/like', requireLogin, posts.like);
router.post('/:id/follow', requireLogin, posts.follow);
router.post('/:id/comments', requireLogin, posts.addComment);
router.post('/:id/comments/:commentId/delete', requireLogin, posts.removeComment);

module.exports = router;
