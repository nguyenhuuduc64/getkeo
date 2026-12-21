function parseToTimestamp(value) {
    if (typeof value !== 'string' || !value.trim()) return NaN;
    let normalized = value.trim();
    const hasTimezone = /Z$/i.test(normalized) || /[+-]\d{2}(:?\d{2})?$/.test(normalized);
    if (!hasTimezone) normalized += '+07:00';
    return new Date(normalized).getTime();
}

function mergeIntervals(intervals) {
    intervals.sort((left, right) => left.start - right.start);
    const merged = [];
    for (const interval of intervals) {
        const previous = merged[merged.length - 1];
        if (previous && interval.start <= previous.end) {
            previous.end = Math.max(previous.end, interval.end);
        } else {
            merged.push({ ...interval });
        }
    }
    return merged;
}

function calculateCommonSlots(memberSlots) {
    const intervalsByMember = memberSlots
        .map((slots) => mergeIntervals((Array.isArray(slots) ? slots : [])
            .map((slot) => ({
                start: parseToTimestamp(slot.startTime),
                end: parseToTimestamp(slot.endTime),
            }))
            .filter(({ start, end }) => Number.isFinite(start) && Number.isFinite(end) && start < end)))
        .filter((intervals) => intervals.length > 0);

    if (intervalsByMember.length < 2) return [];

    let common = intervalsByMember[0];
    for (const intervals of intervalsByMember.slice(1)) {
        const result = [];
        let i = 0;
        let j = 0;
        while (i < common.length && j < intervals.length) {
            const start = Math.max(common[i].start, intervals[j].start);
            const end = Math.min(common[i].end, intervals[j].end);
            if (start < end) result.push({ start, end });
            if (common[i].end < intervals[j].end) i++;
            else if (intervals[j].end < common[i].end) j++;
            else {
                i++;
                j++;
            }
        }
        common = result;
        if (!common.length) break;
    }

    return common.map(({ start, end }) => ({
        startTime: new Date(start).toISOString(),
        endTime: new Date(end).toISOString(),
    }));
}

module.exports = { calculateCommonSlots, parseToTimestamp };
