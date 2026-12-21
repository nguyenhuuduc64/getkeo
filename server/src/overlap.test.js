const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateCommonSlots, parseToTimestamp } = require('./overlap');

test('finds common availability across all members and merges adjacent slots', () => {
    const slots = calculateCommonSlots([
        [
            { startTime: '2026-01-01T10:00:00+07:00', endTime: '2026-01-01T11:00:00+07:00' },
            { startTime: '2026-01-01T11:00:00+07:00', endTime: '2026-01-01T12:00:00+07:00' },
        ],
        [{ startTime: '2026-01-01T10:30:00+07:00', endTime: '2026-01-01T11:30:00+07:00' }],
    ]);

    assert.deepEqual(slots, [{
        startTime: '2026-01-01T03:30:00.000Z',
        endTime: '2026-01-01T04:30:00.000Z',
    }]);
});

test('requires two members with valid time slots', () => {
    assert.deepEqual(calculateCommonSlots([
        [{ startTime: 'invalid', endTime: '2026-01-01T11:00:00+07:00' }],
        [{ startTime: '2026-01-01T10:00:00+07:00', endTime: '2026-01-01T11:00:00+07:00' }],
    ]), []);
});

test('interprets local datetime values in Vietnam time', () => {
    assert.equal(parseToTimestamp('2026-01-01T10:00:00'), Date.parse('2026-01-01T10:00:00+07:00'));
});
