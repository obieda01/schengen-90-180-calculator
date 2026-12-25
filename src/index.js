/**
 * Zero-dependency deterministic EU Visa Code (Regulation EC 810/2009 & Schengen Borders Code 2016/399)
 * rolling 90/180-day stay calculator. Uses UTC midnight epochs to avoid DST/timezone off-by-one bugs.
 */

const DAY_MS = 86_400_000;

function toUtcDay(dateStr) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr || '').trim());
  if (!m) throw new Error(`Invalid ISO date (expected YYYY-MM-DD): ${dateStr}`);
  const ms = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Math.floor(ms / DAY_MS);
}

function fromUtcDay(dayNum) {
  return new Date(dayNum * DAY_MS).toISOString().slice(0, 10);
}

/**
 * Expands stays ({ entry: 'YYYY-MM-DD', exit: 'YYYY-MM-DD' }) into a deduplicated Set of UTC day integers.
 * Both entry and exit days count as days present in the Schengen Area.
 */
export function expandStaysToDays(stays) {
  const days = new Set();
  for (const s of stays) {
    const start = toUtcDay(s.entry);
    const end = toUtcDay(s.exit);
    if (end < start) {
      throw new Error(`Stay exit (${s.exit}) is before entry (${s.entry}).`);
    }
    for (let d = start; d <= end; d += 1) {
      days.add(d);
    }
  }
  return days;
}

/**
 * Evaluates the rolling 180-day window ending on `checkDate` (inclusive: checkDate - 179 .. checkDate).
 * @param {Array<{ entry: string, exit: string }>} stays
 * @param {string} checkDate YYYY-MM-DD
 */
export function checkSchengenWindow(stays, checkDate) {
  const occupied = expandStaysToDays(stays);
  const targetDay = toUtcDay(checkDate);
  const windowStart = targetDay - 179;

  let daysUsed = 0;
  for (let d = windowStart; d <= targetDay; d += 1) {
    if (occupied.has(d)) daysUsed += 1;
  }

  const daysRemaining = Math.max(0, 90 - daysUsed);
  const overstayDays = Math.max(0, daysUsed - 90);

  return {
    checkDate: fromUtcDay(targetDay),
    windowStart: fromUtcDay(windowStart),
    windowEnd: fromUtcDay(targetDay),
    daysUsed,
    daysRemaining,
    overstayDays,
    compliant: overstayDays === 0,
  };
}

/**
 * Finds the earliest entry date on or after `searchStart` where a trip of `tripLengthDays` stays <= 90/180 every day.
 */
export function findNextCompliantEntry(stays, tripLengthDays, searchStart) {
  if (!Number.isInteger(tripLengthDays) || tripLengthDays < 1 || tripLengthDays > 90) {
    throw new Error('tripLengthDays must be an integer between 1 and 90.');
  }
  const baseDays = expandStaysToDays(stays);
  const start = toUtcDay(searchStart);
  for (let candidate = start; candidate <= start + 365; candidate += 1) {
    let ok = true;
    for (let offset = 0; offset < tripLengthDays; offset += 1) {
      const checkDay = candidate + offset;
      let used = 0;
      for (let d = checkDay - 179; d <= checkDay; d += 1) {
        if (baseDays.has(d) || (d >= candidate && d <= checkDay)) used += 1;
      }
      if (used > 90) {
        ok = false;
        break;
      }
    }
    if (ok) return fromUtcDay(candidate);
  }
  return null;
}
