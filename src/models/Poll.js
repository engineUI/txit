const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Poll = sequelize.define('Poll', {
  id:       { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  question: { type: DataTypes.STRING(280), allowNull: false },
  postId:   { type: DataTypes.INTEGER, allowNull: false },
  userId:   { type: DataTypes.INTEGER, allowNull: false },
  endsAt:   { type: DataTypes.DATE, defaultValue: null },
}, { tableName: 'polls', timestamps: true });

const PollOption = sequelize.define('PollOption', {
  id:     { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  pollId: { type: DataTypes.INTEGER, allowNull: false },
  text:   { type: DataTypes.STRING(100), allowNull: false },
  votes:  { type: DataTypes.INTEGER, defaultValue: 0 },
}, { tableName: 'poll_options', timestamps: false });

const PollVote = sequelize.define('PollVote', {
  id:       { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  pollId:   { type: DataTypes.INTEGER, allowNull: false },
  optionId: { type: DataTypes.INTEGER, allowNull: false },
  userId:   { type: DataTypes.INTEGER, allowNull: false },
}, {
  tableName: 'poll_votes',
  timestamps: true,
  indexes: [{ unique: true, fields: ['pollId', 'userId'] }],
});

Poll.hasMany(PollOption, { foreignKey: 'pollId', as: 'options', onDelete: 'CASCADE' });
PollOption.belongsTo(Poll, { foreignKey: 'pollId' });

Poll.hasMany(PollVote, { foreignKey: 'pollId', as: 'votes', onDelete: 'CASCADE' });
PollVote.belongsTo(Poll, { foreignKey: 'pollId' });
PollVote.belongsTo(PollOption, { foreignKey: 'optionId' });

module.exports = { Poll, PollOption, PollVote };
