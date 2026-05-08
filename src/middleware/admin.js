// Middleware: только для администраторов
const requireAdmin = (req, res, next) => {
  if (!req.user || !req.user.isAdmin) {
    return res.status(403).render('error', { title: 'Доступ запрещён — TXit', message: 'Нет доступа' });
  }
  next();
};

module.exports = { requireAdmin };
