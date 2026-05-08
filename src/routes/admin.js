const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { requireAuth } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/admin');

router.use(requireAuth, requireAdmin);

router.get('/',                          adminController.getPanel);
router.get('/posts',                     adminController.getPosts);
router.post('/users/:id/verify',         adminController.toggleVerify);
router.post('/users/:id/followers',      adminController.setFollowers);
router.post('/users/:id/premium',        adminController.togglePremium);
router.post('/posts/:id/views',          adminController.setViews);
router.post('/posts/:id/likes',          adminController.setLikes);

module.exports = router;
