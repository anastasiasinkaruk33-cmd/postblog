// CONTROLLER: що робити на кожну дію користувача
const mongoose = require('mongoose');
const Post = require('../models/Post');
const User = require('../models/User');
const imageType = require('../utils/imageType');

// беремо з форми тільки дозволені поля
const formData = ({ title, description }) => ({ title, description });

const imageData = (file) => {
  if (!file) return {};
  const contentType = imageType(file.buffer);
  return contentType ? { image: { data: file.buffer, contentType } } : null;
};

// список без самих байтів фото, щоб сторінка вантажилась швидко
const allPosts = (filter = {}) => Post.find(filter).select('-image.data').sort({ createdAt: -1 });

// дані для головної сторінки; ?feed=following показує лише підписки
const pageData = async (req) => {
  const me = req.session.user && (await User.findById(req.session.user.id));
  const following = me ? me.following.map(String) : [];
  const feed = me && req.query.feed === 'following' ? 'following' : 'all';
  const posts = await allPosts(feed === 'following' ? { owner: { $in: following } } : {});
  return { posts, following, feed };
};
const isOwner = (post, req) => String(post.owner) === req.session.user.id;

// список усіх постів + форма створення
exports.list = async (req, res) => {
  res.render('index', { ...(await pageData(req)), form: {}, error: null });
};

exports.create = async (req, res) => {
  const fail = async (error) =>
    res.status(400).render('index', { ...(await pageData(req)), form: req.body || {}, error });

  const image = imageData(req.file);
  if (!image) return fail('Дозволені лише фото JPG, PNG або WEBP');
  try {
    const { id, username } = req.session.user;
    await Post.create({ ...formData(req.body), ...image, author: username, owner: id });
    res.redirect('/posts');
  } catch (err) {
    if (err.name !== 'ValidationError') throw err;
    await fail('Заповніть усі поля коректно');
  }
};

// віддає фото поста
exports.image = async (req, res) => {
  const post = mongoose.isValidObjectId(req.params.id) && (await Post.findById(req.params.id));
  if (!post || !post.image?.contentType) return res.sendStatus(404);
  res.set('X-Content-Type-Options', 'nosniff').type(post.image.contentType).send(post.image.data);
};

// знаходить пост і перевіряє, що він належить користувачу
exports.loadOwnPost = async (req, res, next) => {
  const post = mongoose.isValidObjectId(req.params.id) && (await Post.findById(req.params.id));
  if (!post) return res.status(404).send('Пост не знайдено');
  if (!isOwner(post, req)) return res.status(403).send('Це не ваш пост');
  req.post = post;
  next();
};

exports.editForm = (req, res) => res.render('edit', { post: req.post, error: null });

exports.update = async (req, res) => {
  const fail = (error) => res.status(400).render('edit', { post: req.post, error });
  const image = imageData(req.file);
  if (!image) return fail('Дозволені лише фото JPG, PNG або WEBP');
  try {
    req.post.set({ ...formData(req.body), ...image });
    await req.post.save();
    res.redirect('/posts');
  } catch (err) {
    if (err.name !== 'ValidationError') throw err;
    fail('Заповніть усі поля коректно');
  }
};

exports.remove = async (req, res) => {
  await req.post.deleteOne();
  res.redirect('/posts');
};

// повертає туди ж, де був користувач
const back = (req, res, anchor) =>
  res.redirect(`/posts${req.query.feed === 'following' ? '?feed=following' : ''}#p${anchor}`);

const findPost = async (id) => mongoose.isValidObjectId(id) && Post.findById(id).select('-image.data');

// timestamps: false, щоб лайк чи коментар не вважався редагуванням поста
exports.like = async (req, res) => {
  const post = await findPost(req.params.id);
  if (!post) return res.status(404).send('Пост не знайдено');
  const me = req.session.user.id;
  const liked = post.likes.some((id) => String(id) === me);
  const change = liked ? { $pull: { likes: me } } : { $addToSet: { likes: me } };
  await Post.updateOne({ _id: post._id }, change, { timestamps: false });
  back(req, res, post._id);
};

exports.addComment = async (req, res) => {
  const post = await findPost(req.params.id);
  if (!post) return res.status(404).send('Пост не знайдено');
  const text = String(req.body.text || '').trim().slice(0, 500);
  const { id, username } = req.session.user;
  if (text) {
    await Post.updateOne({ _id: post._id }, { $push: { comments: { user: id, author: username, text } } }, { timestamps: false });
  }
  back(req, res, post._id);
};

// видалити можна тільки свій коментар
exports.removeComment = async (req, res) => {
  const post = await findPost(req.params.id);
  if (!post || !mongoose.isValidObjectId(req.params.commentId)) return res.status(404).send('Не знайдено');
  const mine = { _id: req.params.commentId, user: req.session.user.id };
  await Post.updateOne({ _id: post._id }, { $pull: { comments: mine } }, { timestamps: false });
  back(req, res, post._id);
};

// підписатися на автора поста або відписатися
exports.follow = async (req, res) => {
  const post = await findPost(req.params.id);
  if (!post || !post.owner) return res.status(404).send('Не знайдено');
  const me = await User.findById(req.session.user.id);
  const author = String(post.owner);
  if (author !== String(me._id)) {
    const followed = me.following.some((id) => String(id) === author);
    const change = followed ? { $pull: { following: author } } : { $addToSet: { following: author } };
    await User.updateOne({ _id: me._id }, change);
  }
  back(req, res, post._id);
};
