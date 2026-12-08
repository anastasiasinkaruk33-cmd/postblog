// CONTROLLER: профіль, аватарка, підписники
const mongoose = require('mongoose');
const User = require('../models/User');
const imageType = require('../utils/imageType');

const findUser = async (id) => mongoose.isValidObjectId(id) && User.findById(id);

exports.profile = async (req, res) => {
  const profile = await findUser(req.params.id);
  if (!profile) return res.status(404).send('Користувача не знайдено');
  // беремо тільки імена, щоб не тягнути хеші паролів і фото
  const followers = await User.find({ following: profile._id }).select('username');
  const following = await User.find({ _id: { $in: profile.following } }).select('username');
  res.render('profile', { profile, followers, following });
};

exports.avatar = async (req, res) => {
  const found = await findUser(req.params.id);
  if (!found || !found.avatar?.contentType) return res.redirect('/default-avatar.svg');
  res.set('X-Content-Type-Options', 'nosniff').type(found.avatar.contentType).send(found.avatar.data);
};

exports.setAvatar = async (req, res) => {
  const contentType = req.file && imageType(req.file.buffer);
  if (!contentType) return res.status(400).send('Виберіть фото JPG, PNG або WEBP. Поверніться назад.');
  await User.updateOne({ _id: req.session.user.id }, { avatar: { data: req.file.buffer, contentType } });
  res.redirect(`/users/${req.session.user.id}`);
};

exports.follow = async (req, res) => {
  const target = await findUser(req.params.id);
  if (!target) return res.status(404).send('Користувача не знайдено');
  const me = await User.findById(req.session.user.id);
  if (String(me._id) !== String(target._id)) {
    const followed = me.following.some((id) => String(id) === String(target._id));
    const change = followed ? { $pull: { following: target._id } } : { $addToSet: { following: target._id } };
    await User.updateOne({ _id: me._id }, change);
  }
  res.redirect(`/users/${target._id}`);
};
