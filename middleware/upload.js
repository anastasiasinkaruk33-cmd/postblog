const multer = require('multer');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 2 * 1024 * 1024 } }).single('image');

module.exports = (req, res, next) =>
  upload(req, res, (err) =>
    err ? res.status(400).send('Не вдалося завантажити фото (максимум 2 МБ). Поверніться назад.') : next()
  );
