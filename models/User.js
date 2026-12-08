// MODEL: користувач (пароль зберігаємо тільки як хеш)
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true, minlength: 3, maxlength: 30 },
    passwordHash: { type: String, required: true },
    avatar: { data: Buffer, contentType: String },
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], // на кого підписаний
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
