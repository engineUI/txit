const express = require('express');
const router  = express.Router();
const path    = require('path');
const fs      = require('fs');
const profileController = require('../controllers/profileController');
const { requireAuth }   = require('../middleware/auth');
const upload            = require('../middleware/upload');

router.get('/:username', profileController.getProfile);

// POST /profile/avatar — загрузка аватара (base64 после кропа)
router.post('/avatar', requireAuth, express.json({ limit: '8mb' }), async (req, res) => {
  try {
    const { dataUrl } = req.body;
    if (!dataUrl || !dataUrl.startsWith('data:image/')) {
      return res.status(400).json({ error: 'Неверный формат' });
    }

    // Сохраняем base64 как файл
    const base64 = dataUrl.replace(/^data:image\/\w+;base64,/, '');
    const ext    = dataUrl.match(/data:image\/(\w+)/)?.[1] || 'png';
    const fname  = 'avatar_' + req.user.id + '_' + Date.now() + '.' + ext;
    const fpath  = path.join(__dirname, '../../public/uploads', fname);

    // Удаляем старый аватар если есть
    if (req.user.avatar && req.user.avatar.startsWith('/uploads/')) {
      const old = path.join(__dirname, '../../public', req.user.avatar);
      if (fs.existsSync(old)) fs.unlinkSync(old);
    }

    fs.writeFileSync(fpath, Buffer.from(base64, 'base64'));
    await req.user.update({ avatar: '/uploads/' + fname });
    res.json({ ok: true, avatar: '/uploads/' + fname });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Ошибка сохранения' });
  }
});

// POST /profile/banner — загрузка баннера (base64 после кропа, только Premium)
router.post('/banner', requireAuth, express.json({ limit: '12mb' }), async (req, res) => {
  try {
    if (!req.user.isPremium) return res.status(403).json({ error: 'Только для Premium' });

    const { dataUrl } = req.body;
    if (!dataUrl || !dataUrl.startsWith('data:image/')) {
      return res.status(400).json({ error: 'Неверный формат' });
    }

    const base64 = dataUrl.replace(/^data:image\/\w+;base64,/, '');
    const ext    = dataUrl.match(/data:image\/(\w+)/)?.[1] || 'png';
    const fname  = 'banner_' + req.user.id + '_' + Date.now() + '.' + ext;
    const fpath  = path.join(__dirname, '../../public/uploads', fname);

    if (req.user.banner && req.user.banner.startsWith('/uploads/')) {
      const old = path.join(__dirname, '../../public', req.user.banner);
      if (fs.existsSync(old)) fs.unlinkSync(old);
    }

    fs.writeFileSync(fpath, Buffer.from(base64, 'base64'));
    await req.user.update({ banner: '/uploads/' + fname });
    res.json({ ok: true, banner: '/uploads/' + fname });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Ошибка сохранения' });
  }
});

module.exports = router;
