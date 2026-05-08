const path = require('path');
const fs = require('fs');
const { Post, User, Like, Comment, Poll, PollOption, PollVote } = require('../models');

const AUTHOR_ATTRS = ['id', 'username', 'displayName', 'avatar', 'isVerified', 'isPremium', 'premiumColor', 'premiumStatus'];

// GET / — лента
exports.getFeed = async (req, res) => {
  try {
    const posts = await Post.findAll({
      include: [
        { model: User, as: 'author', attributes: AUTHOR_ATTRS },
        { model: Poll, as: 'poll', include: [{ model: PollOption, as: 'options' }] },
      ],
      order: [['createdAt', 'DESC']],
      limit: 50,
    });

    let likedPostIds = new Set();
    let votedPollIds = {};
    if (req.user) {
      const likes = await Like.findAll({ where: { userId: req.user.id } });
      likedPostIds = new Set(likes.map(l => l.postId));
      const votes = await PollVote.findAll({ where: { userId: req.user.id } });
      votes.forEach(v => { votedPollIds[v.pollId] = v.optionId; });
    }

    res.render('feed', { title: 'Главная — TXit', posts, likedPostIds, votedPollIds });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Ошибка загрузки ленты' });
  }
};

// POST /posts — создать пост
exports.createPost = async (req, res) => {
  try {
    const {
      content, drawing,
      pollQuestion, pollOption1, pollOption2, pollOption3, pollOption4,
    } = req.body;

    const isPremium = req.user.isPremium;
    const maxLen    = isPremium ? 500 : 280;

    const hasPoll    = pollQuestion && pollQuestion.trim() && pollOption1 && pollOption2;
    const hasContent = content && content.trim().length > 0;
    const hasFile    = !!req.file;
    const hasDrawing = drawing && drawing.startsWith('data:image/');

    // Нужно хоть что-то: текст, файл, рисунок или голосование
    if (!hasContent && !hasFile && !hasDrawing && !hasPoll) {
      return res.redirect('/');
    }

    // Проверка длины текста
    if (hasContent) {
      const textForCount = isPremium
        ? content.replace(/\p{Emoji_Presentation}|\p{Extended_Pictographic}/gu, 'x')
        : content;
      if (textForCount.length > maxLen) return res.redirect('/');
    }

    const postData = {
      content: hasContent ? content.trim() : '',
      userId: req.user.id,
    };

    if (hasFile)    postData.image   = '/uploads/' + req.file.filename;
    if (hasDrawing) postData.drawing = drawing;

    const post = await Post.create(postData);

    // Голосование (только для Premium)
    if (hasPoll && isPremium) {
      const options = [pollOption1, pollOption2, pollOption3, pollOption4]
        .filter(o => o && o.trim())
        .map(o => o.trim());

      const poll = await Poll.create({
        question: pollQuestion.trim(),
        postId:   post.id,
        userId:   req.user.id,
      });

      for (const text of options) {
        await PollOption.create({ pollId: poll.id, text });
      }

      await post.update({ pollId: poll.id });
    }

    res.redirect('/');
  } catch (err) {
    console.error('createPost error:', err);
    res.redirect('/');
  }
};

// GET /posts/:id
exports.getPost = async (req, res) => {
  try {
    const post = await Post.findByPk(req.params.id, {
      include: [
        { model: User, as: 'author', attributes: AUTHOR_ATTRS },
        { model: Poll, as: 'poll', include: [{ model: PollOption, as: 'options' }] },
        {
          model: Comment, as: 'comments',
          include: [{ model: User, as: 'author', attributes: AUTHOR_ATTRS }],
          order: [['createdAt', 'ASC']],
        },
      ],
    });

    if (!post) return res.status(404).render('error', { message: 'Пост не найден' });

    const viewedKey = `viewed_${post.id}`;
    if (!req.cookies[viewedKey]) {
      await post.increment('viewsCount');
      res.cookie(viewedKey, '1', { maxAge: 24 * 60 * 60 * 1000, httpOnly: true });
    }

    let isLiked = false;
    let votedPollIds = {};
    if (req.user) {
      const like = await Like.findOne({ where: { userId: req.user.id, postId: post.id } });
      isLiked = !!like;
      if (post.poll) {
        const vote = await PollVote.findOne({ where: { userId: req.user.id, pollId: post.poll.id } });
        if (vote) votedPollIds[post.poll.id] = vote.optionId;
      }
    }

    res.render('post', {
      title: `Пост от @${post.author.username} — TXit`,
      post, isLiked, votedPollIds,
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { message: 'Ошибка загрузки поста' });
  }
};

// POST /posts/:id/delete
exports.deletePost = async (req, res) => {
  try {
    const post = await Post.findByPk(req.params.id);
    if (!post || post.userId !== req.user.id) return res.status(403).json({ error: 'Нет доступа' });
    if (post.image) {
      const imgPath = path.join(__dirname, '../../public', post.image);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }
    await post.destroy();
    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ошибка' });
  }
};

// POST /posts/:id/like
exports.toggleLike = async (req, res) => {
  try {
    const post = await Post.findByPk(req.params.id);
    if (!post) return res.status(404).json({ error: 'Пост не найден' });
    const existing = await Like.findOne({ where: { userId: req.user.id, postId: post.id } });
    if (existing) {
      await existing.destroy();
      await post.decrement('likesCount');
      await post.reload();
      return res.json({ liked: false, likesCount: post.likesCount });
    }
    await Like.create({ userId: req.user.id, postId: post.id });
    await post.increment('likesCount');
    await post.reload();
    return res.json({ liked: true, likesCount: post.likesCount });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ошибка' });
  }
};

// POST /posts/:id/comments
exports.addComment = async (req, res) => {
  const { content } = req.body;
  if (!content || content.trim().length === 0 || content.length > 280) return res.redirect(`/posts/${req.params.id}`);
  try {
    const post = await Post.findByPk(req.params.id);
    if (!post) return res.status(404).render('error', { message: 'Пост не найден' });
    await Comment.create({ content: content.trim(), userId: req.user.id, postId: post.id });
    await post.increment('commentsCount');
    res.redirect(`/posts/${req.params.id}`);
  } catch (err) {
    console.error(err);
    res.redirect(`/posts/${req.params.id}`);
  }
};

// POST /posts/comments/:id/delete
exports.deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findByPk(req.params.id);
    if (!comment || comment.userId !== req.user.id) return res.status(403).json({ error: 'Нет доступа' });
    const postId = comment.postId;
    const post = await Post.findByPk(postId);
    await comment.destroy();
    if (post) await post.decrement('commentsCount');
    res.redirect(`/posts/${postId}`);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ошибка' });
  }
};

// POST /polls/:id/vote
exports.votePoll = async (req, res) => {
  try {
    const { optionId } = req.body;
    const poll = await Poll.findByPk(req.params.id, {
      include: [{ model: PollOption, as: 'options' }],
    });
    if (!poll) return res.status(404).json({ error: 'Голосование не найдено' });

    const existing = await PollVote.findOne({ where: { pollId: poll.id, userId: req.user.id } });
    if (existing) return res.status(400).json({ error: 'Уже проголосовал' });

    const option = poll.options.find(o => o.id === parseInt(optionId));
    if (!option) return res.status(400).json({ error: 'Вариант не найден' });

    await PollVote.create({ pollId: poll.id, optionId: option.id, userId: req.user.id });
    await option.increment('votes');
    await option.reload();

    const updatedOptions = await PollOption.findAll({ where: { pollId: poll.id } });
    const total = updatedOptions.reduce((s, o) => s + o.votes, 0);

    res.json({
      success: true,
      votedOptionId: option.id,
      options: updatedOptions.map(o => ({ id: o.id, votes: o.votes, pct: total ? Math.round(o.votes / total * 100) : 0 })),
      total,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ошибка' });
  }
};
