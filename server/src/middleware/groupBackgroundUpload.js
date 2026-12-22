const multer = require('multer');
const httpError = require('../utils/httpError');

const allowedImageTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

const uploadGroupBackground = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024, files: 1 },
    fileFilter(_req, file, callback) {
        if (!allowedImageTypes.has(file.mimetype)) {
            callback(httpError(400, 'Định dạng ảnh không hợp lệ. Hãy dùng JPG, PNG, WebP hoặc AVIF.'));
            return;
        }
        callback(null, true);
    },
}).single('background');

function handleUploadError(error, _req, _res, next) {
    if (error instanceof multer.MulterError) {
        const message = error.code === 'LIMIT_FILE_SIZE'
            ? 'Ảnh nền không được vượt quá 5 MB.'
            : 'Yêu cầu tải ảnh nền không hợp lệ.';
        next(httpError(400, message));
        return;
    }
    next(error);
}

module.exports = { handleUploadError, uploadGroupBackground };
