const { User, Post, Like, Poll, PollOption, PollVote } = require('../models');

const AUTHOR_ATTRS = ['id', 'username', 'displayName', 'avatar', 'isVerified', 'isPremium', 'premiumColor', 'premiumStatus'];

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findOne({
      where: { username: req.params.username },
      attributes: { exclude: ['password'] },
    });
    if (!user) return res.status(404).render('error', { message: 'Пользователь не найден' });

    const posts = await Post.findAll({
      where: { userId: user.id },
      include: [
        { model: User, as: 'author', attributes: AUTHOR_ATTRS },
        { model: Poll, as: 'poll', include: [{ model: PollOption, as: 'options' }] },
      ],
      order: [['createdAt', 'DESC']],
    });

    let likedPostIds = new Set();
    let votedPollIds = {};
    if (req.user) {
      const likes = await Like.findAll({ where: { userId: req.user.id } });
      likedPostIds = new Set(likes.map(l => l.postId));
      const votes = await PollVote.findAll({ where: { userId: req.user.id } });
      votes.forEach(v => { votedPollIds[v.pollId] = v.optionId; });
    }

    res.render('profile', {
      title: `@${user.username} — TXit`,
      profileUser: user,
      posts,
      likedPostIds,
      votedPollIds,
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Ошибка загрузки профиля' });
  }
};
