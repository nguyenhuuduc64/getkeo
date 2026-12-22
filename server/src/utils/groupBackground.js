const crypto = require('node:crypto');
const fs = require('node:fs/promises');
const path = require('node:path');
const httpError = require('./httpError');

const GROUP_BACKGROUND_PREFIX = '/uploads/group-backgrounds/';
const GROUP_BACKGROUND_DIRECTORY = path.resolve(__dirname, '../../uploads/group-backgrounds');

function detectImageExtension(buffer, mimeType) {
    if (!Buffer.isBuffer(buffer)) throw httpError(400, 'Tệp ảnh không hợp lệ.');

    if (mimeType === 'image/jpeg' && buffer.length >= 3
        && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return '.jpg';
    if (mimeType === 'image/png' && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
        return '.png';
    }
    if (mimeType === 'image/webp' && buffer.length >= 12
        && buffer.toString('ascii', 0, 4) === 'RIFF'
        && buffer.toString('ascii', 8, 12) === 'WEBP') return '.webp';
    if (mimeType === 'image/avif' && buffer.length >= 12
        && buffer.toString('ascii', 4, 8) === 'ftyp'
        && ['avif', 'avis'].includes(buffer.toString('ascii', 8, 12))) return '.avif';

    throw httpError(400, 'Định dạng ảnh không hợp lệ. Hãy dùng JPG, PNG, WebP hoặc AVIF.');
}

async function storeGroupBackground(file) {
    const extension = detectImageExtension(file.buffer, file.mimetype);
    const filename = `${crypto.randomUUID()}${extension}`;
    await fs.mkdir(GROUP_BACKGROUND_DIRECTORY, { recursive: true });
    await fs.writeFile(
        path.join(GROUP_BACKGROUND_DIRECTORY, filename),
        file.buffer,
        { flag: 'wx' },
    );
    return `${GROUP_BACKGROUND_PREFIX}${filename}`;
}

function getStoredGroupBackgroundPath(backgroundImage) {
    if (typeof backgroundImage !== 'string' || !backgroundImage.startsWith(GROUP_BACKGROUND_PREFIX)) {
        return null;
    }
    const filename = backgroundImage.slice(GROUP_BACKGROUND_PREFIX.length);
    if (!filename || path.basename(filename) !== filename) return null;
    if (!['.jpg', '.png', '.webp', '.avif'].includes(path.extname(filename).toLowerCase())) return null;
    return path.join(GROUP_BACKGROUND_DIRECTORY, filename);
}

async function removeGroupBackground(backgroundImage) {
    const filePath = getStoredGroupBackgroundPath(backgroundImage);
    if (filePath) await fs.rm(filePath, { force: true });
}

module.exports = {
    detectImageExtension,
    getStoredGroupBackgroundPath,
    removeGroupBackground,
    storeGroupBackground,
};
