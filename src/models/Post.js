const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Post = sequelize.define('Post', {
  id:            { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  content:       { type: DataTypes.TEXT,    allowNull: false },   // TEXT для длинных постов
  userId:        { type: DataTypes.INTEGER, allowNull: false },
  likesCount:    { type: DataTypes.INTEGER, defaultValue: 0 },
  commentsCount: { type: DataTypes.INTEGER, defaultValue: 0 },
  viewsCount:    { type: DataTypes.INTEGER, defaultValue: 0 },
  image:         { type: DataTypes.STRING,  defaultValue: null }, // прикреплённое фото
  drawing:       { type: DataTypes.TEXT('long'), defaultValue: null }, // base64 рисунок
  pollId:        { type: DataTypes.INTEGER, defaultValue: null }, // ссылка на голосование
}, {
  tableName: 'posts',
  timestamps: true,
});

module.exports = Post;
