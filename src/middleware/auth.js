const jwt = require('jsonwebtoken');
const { User } = require('../models');

/**
 * Middleware: требует авторизации. Редиректит на /login если нет токена.
 */
const requireAuth = async (req, res, next) => {
  const token = req.cookies?.token;

  if (!token) {
    return res.redirect('/login');
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password'] },
    });

    if (!user) {
      res.clearCookie('token');
      return res.redirect('/login');
    }

    req.user = user;
    res.locals.currentUser = user;
    next();
  } catch (err) {
    res.clearCookie('token');
    return res.redirect('/login');
  }
};

/**
 * Middleware: загружает пользователя если токен есть, но не требует авторизации.
 */
const loadUser = async (req, res, next) => {
  const token = req.cookies?.token;

  if (!token) {
    res.locals.currentUser = null;
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password'] },
    });

    req.user = user || null;
    res.locals.currentUser = user || null;
  } catch {
    req.user = null;
    res.locals.currentUser = null;
  }

  next();
};

/**
 * Middleware: редиректит авторизованных пользователей на главную.
 */
const redirectIfAuth = (req, res, next) => {
  const token = req.cookies?.token;
  if (token) {
    try {
      jwt.verify(token, process.env.JWT_SECRET);
      return res.redirect('/');
    } catch {
      // токен невалидный — продолжаем
    }
  }
  next();
};

module.exports = { requireAuth, loadUser, redirectIfAuth };
