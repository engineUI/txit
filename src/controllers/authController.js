const jwt = require('jsonwebtoken');
const { User } = require('../models');

const signToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });

const setCookieToken = (res, token) => {
  res.cookie('token', token, {
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 дней
    sameSite: 'lax',
  });
};

// GET /register
exports.getRegister = (req, res) => {
  res.render('auth/register', { title: 'Регистрация — TXit', error: null });
};

// POST /register
exports.postRegister = async (req, res) => {
  const { username, displayName, email, password, confirmPassword } = req.body;

  if (password !== confirmPassword) {
    return res.render('auth/register', {
      title: 'Регистрация — TXit',
      error: 'Пароли не совпадают',
      values: { username, displayName, email },
    });
  }

  if (password.length < 6) {
    return res.render('auth/register', {
      title: 'Регистрация — TXit',
      error: 'Пароль должен быть не менее 6 символов',
      values: { username, displayName, email },
    });
  }

  try {
    const existingUser = await User.findOne({
      where: { username },
    });

    if (existingUser) {
      return res.render('auth/register', {
        title: 'Регистрация — TXit',
        error: 'Пользователь с таким именем уже существует',
        values: { username, displayName, email },
      });
    }

    const existingEmail = await User.findOne({ where: { email } });
    if (existingEmail) {
      return res.render('auth/register', {
        title: 'Регистрация — TXit',
        error: 'Email уже используется',
        values: { username, displayName, email },
      });
    }

    const user = await User.create({ username, displayName, email, password });
    const token = signToken(user.id);
    setCookieToken(res, token);

    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.render('auth/register', {
      title: 'Регистрация — TXit',
      error: 'Ошибка сервера. Попробуйте снова.',
      values: { username, displayName, email },
    });
  }
};

// GET /login
exports.getLogin = (req, res) => {
  res.render('auth/login', { title: 'Вход — TXit', error: null });
};

// POST /login
exports.postLogin = async (req, res) => {
  const { username, password } = req.body;

  try {
    const user = await User.findOne({ where: { username } });

    if (!user || !(await user.validatePassword(password))) {
      return res.render('auth/login', {
        title: 'Вход — TXit',
        error: 'Неверное имя пользователя или пароль',
        values: { username },
      });
    }

    const token = signToken(user.id);
    setCookieToken(res, token);
    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.render('auth/login', {
      title: 'Вход — TXit',
      error: 'Ошибка сервера. Попробуйте снова.',
      values: { username },
    });
  }
};

// POST /logout
exports.logout = (req, res) => {
  res.clearCookie('token');
  res.redirect('/login');
};
