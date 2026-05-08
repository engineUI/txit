const express = require('express');
const router = express.Router();
const premiumController = require('../controllers/premiumController');
const { requireAuth } = require('../middleware/auth');

router.get('/', premiumController.getPage);
router.post('/activate', requireAuth, premiumController.activate);
router.post('/deactivate', requireAuth, premiumController.deactivate);

module.exports = router;
