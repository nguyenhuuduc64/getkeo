const test = require('node:test');
const assert = require('node:assert/strict');
const { detectImageExtension } = require('./groupBackground');

test('detects supported group background image formats from their signatures', () => {
    const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0x00]);
    const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
    const webp = Buffer.alloc(12);
    webp.write('RIFF', 0);
    webp.write('WEBP', 8);
    const avif = Buffer.alloc(12);
    avif.write('ftypavif', 4);

    assert.equal(detectImageExtension(jpeg, 'image/jpeg'), '.jpg');
    assert.equal(detectImageExtension(png, 'image/png'), '.png');
    assert.equal(detectImageExtension(webp, 'image/webp'), '.webp');
    assert.equal(detectImageExtension(avif, 'image/avif'), '.avif');
});

test('rejects unsupported or mismatched image content', () => {
    assert.throws(
        () => detectImageExtension(Buffer.from('<svg></svg>'), 'image/svg+xml'),
        { status: 400 },
    );
    assert.throws(
        () => detectImageExtension(Buffer.from('not a jpeg'), 'image/jpeg'),
        { status: 400 },
    );
});
