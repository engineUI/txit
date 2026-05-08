const { User } = require('../models');

// GET /premium
exports.getPage = (req, res) => {
  res.render('premium', { title: 'TXit Premium' });
};

// POST /premium/activate — бесплатная активация для теста
exports.activate = async (req, res) => {
  try {
    const { color, status } = req.body;
    const validColors = ['#1d9bf0','#7856ff','#ff7a00','#f91880','#00ba7c','#ffd400'];
    const chosenColor = validColors.includes(color) ? color : '#1d9bf0';
    const chosenStatus = (status || '').trim().slice(0, 50);

    await req.user.update({
      isPremium: true,
      premiumColor: chosenColor,
      premiumStatus: chosenStatus || null,
    });

    res.redirect('/profile/' + req.user.username);
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Ошибка активации' });
  }
};

// POST /premium/deactivate
exports.deactivate = async (req, res) => {
  try {
    const path = require('path');
    const fs   = require('fs');

    // Удаляем баннер при отключении Premium
    if (req.user.banner && req.user.banner.startsWith('/uploads/')) {
      const bannerPath = path.join(__dirname, '../../public', req.user.banner);
      if (fs.existsSync(bannerPath)) fs.unlinkSync(bannerPath);
    }

    await req.user.update({
      isPremium: false,
      premiumColor: null,
      premiumStatus: null,
      banner: null,
    });
    res.redirect('/profile/' + req.user.username);
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Ошибка' });
  }
};
