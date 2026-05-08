require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const path = require('path');
const { sequelize } = require('./src/models');
const { loadUser } = require('./src/middleware/auth');
const { emojiImg, renderEmojis, formatCount } = require('./src/helpers/emoji');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'src/views'));

app.use(express.urlencoded({ extended: true, limit: '20mb' }));
app.use(express.json({ limit: '20mb' }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use(loadUser);

app.use((req, res, next) => {
  res.locals.emojiImg = emojiImg;
  res.locals.renderEmojis = renderEmojis;
  res.locals.formatCount = formatCount;
  next();
});

const authRoutes    = require('./src/routes/auth');
const postRoutes    = require('./src/routes/posts');
const profileRoutes = require('./src/routes/profile');
const adminRoutes   = require('./src/routes/admin');
const premiumRoutes = require('./src/routes/premium');
const pollRoutes    = require('./src/routes/polls');
const settingsRoutes = require('./src/routes/settings');
const postController = require('./src/controllers/postController');

app.use('/', authRoutes);
app.use('/posts', postRoutes);
app.use('/profile', profileRoutes);
app.use('/admin', adminRoutes);
app.use('/premium', premiumRoutes);
app.use('/polls', pollRoutes);
app.use('/settings', settingsRoutes);
app.get('/', postController.getFeed);

app.use((req, res) => res.status(404).render('error', { title: '404 — TXit', message: 'Страница не найдена' }));
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render('error', { title: 'Ошибка — TXit', message: 'Внутренняя ошибка сервера' });
});

const start = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Подключение к БД установлено');

    await sequelize.sync({ force: false });
    console.log('✅ Таблицы синхронизированы');

    const qi = sequelize.getQueryInterface();
    const { DataTypes } = require('sequelize');

    const addCol = async (table, col, def) => {
      try { await qi.addColumn(table, col, def); console.log(`  + ${table}.${col}`); }
      catch (e) { if (!e.message.includes('Duplicate column')) throw e; }
    };

    await addCol('users', 'isVerified',    { type: DataTypes.BOOLEAN, defaultValue: false });
    await addCol('users', 'isAdmin',       { type: DataTypes.BOOLEAN, defaultValue: false });
    await addCol('users', 'followersCount',{ type: DataTypes.INTEGER, defaultValue: 0 });
    await addCol('users', 'banner',        { type: DataTypes.STRING,  defaultValue: null });
    await addCol('users', 'isPremium',     { type: DataTypes.BOOLEAN, defaultValue: false });
    await addCol('users', 'premiumColor',  { type: DataTypes.STRING(20), defaultValue: null });
    await addCol('users', 'premiumStatus', { type: DataTypes.STRING(50), defaultValue: null });
    await addCol('posts', 'viewsCount',    { type: DataTypes.INTEGER, defaultValue: 0 });
    await addCol('posts', 'image',         { type: DataTypes.STRING,  defaultValue: null });
    await addCol('posts', 'drawing',       { type: DataTypes.TEXT('long'), defaultValue: null });
    await addCol('posts', 'pollId',        { type: DataTypes.INTEGER, defaultValue: null });    app.listen(PORT, () => console.log(`🚀 TXit запущен на http://localhost:${PORT}`));
  } catch (err) {
    console.error('❌ Ошибка запуска:', err);
    process.exit(1);
  }
};

start();
