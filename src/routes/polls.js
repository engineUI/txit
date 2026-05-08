const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const { requireAuth } = require('../middleware/auth');

router.post('/:id/vote', requireAuth, postController.votePoll);

module.exports = router;
