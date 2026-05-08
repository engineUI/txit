const { User, Post } = require('../models');

// GET /admin
exports.getPanel = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] },
      order: [['createdAt', 'DESC']],
    });
    res.render('admin/panel', { title: 'Админ панель — TXit', users });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Ошибка загрузки панели' });
  }
};

// POST /admin/users/:id/verify — выдать/убрать галочку
exports.toggleVerify = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'Пользователь не найден' });
    await user.update({ isVerified: !user.isVerified });
    res.json({ isVerified: user.isVerified });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ошибка' });
  }
};

// POST /admin/users/:id/followers — установить количество подписчиков
exports.setFollowers = async (req, res) => {
  try {
    const { count } = req.body;
    const num = parseInt(count);
    if (isNaN(num) || num < 0) return res.status(400).json({ error: 'Неверное значение' });
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'Пользователь не найден' });
    await user.update({ followersCount: num });
    res.json({ followersCount: user.followersCount });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ошибка' });
  }
};

// POST /admin/posts/:id/views — установить просмотры поста
exports.setViews = async (req, res) => {
  try {
    const { count } = req.body;
    const num = parseInt(count);
    if (isNaN(num) || num < 0) return res.status(400).json({ error: 'Неверное значение' });
    const post = await Post.findByPk(req.params.id);
    if (!post) return res.status(404).json({ error: 'Пост не найден' });
    await post.update({ viewsCount: num });
    res.json({ viewsCount: post.viewsCount });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ошибка' });
  }
};

// POST /admin/posts/:id/likes — установить лайки поста
exports.setLikes = async (req, res) => {
  try {
    const { count } = req.body;
    const num = parseInt(count);
    if (isNaN(num) || num < 0) return res.status(400).json({ error: 'Неверное значение' });
    const post = await Post.findByPk(req.params.id);
    if (!post) return res.status(404).json({ error: 'Пост не найден' });
    await post.update({ likesCount: num });
    res.json({ likesCount: post.likesCount });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ошибка' });
  }
};

// GET /admin/posts — список постов для управления
exports.getPosts = async (req, res) => {
  try {
    const posts = await Post.findAll({
      include: [{ model: User, as: 'author', attributes: ['id', 'username', 'displayName', 'isVerified'] }],
      order: [['createdAt', 'DESC']],
      limit: 100,
    });
    res.render('admin/posts', { title: 'Посты — Админ — TXit', posts });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Ошибка' });
  }
};

// POST /admin/users/:id/premium — выдать/убрать Premium
exports.togglePremium = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'Пользователь не найден' });
    await user.update({ isPremium: !user.isPremium });
    res.json({ isPremium: user.isPremium });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ошибка' });
  }
};
