const mongoose = require('mongoose');

module.exports = () => {
  if (!process.env.MONGODB_URI) {
    return Promise.reject(new Error('не задано змінну MONGODB_URI'));
  }
  return mongoose.connect(process.env.MONGODB_URI);
};
