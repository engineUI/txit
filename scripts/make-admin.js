/**
 * Делает пользователя администратором
 * Использование: node scripts/make-admin.js <username>
 */
require('dotenv').config();
const { sequelize, User } = require('../src/models');

const username = process.argv[2];

if (!username) {
  console.error('Укажи username: node scripts/make-admin.js <username>');
  process.exit(1);
}

(async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync();

    const user = await User.findOne({ where: { username } });
    if (!user) {
      console.error(`Пользователь "${username}" не найден`);
      process.exit(1);
    }

    await user.update({ isAdmin: true });
    console.log(`✅ @${username} теперь администратор`);
    process.exit(0);
  } catch (err) {
    console.error('Ошибка:', err.message);
    process.exit(1);
  }
})();
