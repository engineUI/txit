const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const { requireAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/', requireAuth, upload.single('image'), postController.createPost);
router.get('/:id', postController.getPost);
router.post('/:id/delete', requireAuth, postController.deletePost);
router.post('/:id/like', requireAuth, postController.toggleLike);
router.post('/:id/comments', requireAuth, postController.addComment);
router.post('/comments/:id/delete', requireAuth, postController.deleteComment);

module.exports = router;
