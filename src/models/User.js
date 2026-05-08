const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  id:           { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  username:     { type: DataTypes.STRING(50),  allowNull: false, unique: true,
                  validate: { len: [3,50], is: /^[a-zA-Z0-9_]+$/ } },
  displayName:  { type: DataTypes.STRING(100), allowNull: false },
  email:        { type: DataTypes.STRING,      allowNull: false, unique: true,
                  validate: { isEmail: true } },
  password:     { type: DataTypes.STRING,      allowNull: false },
  bio:          { type: DataTypes.STRING(160), defaultValue: '' },
  avatar:       { type: DataTypes.STRING,      defaultValue: null },
  banner:       { type: DataTypes.STRING,      defaultValue: null },   // баннер профиля

  // Верификация и роли
  isVerified:   { type: DataTypes.BOOLEAN, defaultValue: false },
  isAdmin:      { type: DataTypes.BOOLEAN, defaultValue: false },
  followersCount: { type: DataTypes.INTEGER, defaultValue: 0 },

  // Premium
  isPremium:    { type: DataTypes.BOOLEAN, defaultValue: false },
  premiumColor: { type: DataTypes.STRING(20), defaultValue: null },   // цвет ника (#hex)
  premiumStatus:{ type: DataTypes.STRING(50), defaultValue: null },   // статус возле ника
}, {
  tableName: 'users',
  timestamps: true,
  hooks: {
    beforeCreate: async (u) => { u.password = await bcrypt.hash(u.password, 12); },
    beforeUpdate: async (u) => {
      if (u.changed('password')) u.password = await bcrypt.hash(u.password, 12);
    },
  },
});

User.prototype.validatePassword = function (pw) {
  return bcrypt.compare(pw, this.password);
};

module.exports = User;
