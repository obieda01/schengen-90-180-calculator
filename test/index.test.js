import assert from 'node:assert/strict';
import test from 'node:test';
import { checkSchengenWindow, findNextCompliantEntry } from '../src/index.js';

test('calculates rolling 90/180 window inclusively without timezone drift', () => {
  const stays = [
    { entry: '2026-06-01', exit: '2026-06-30' }, // 30 days
    { entry: '2026-09-01', exit: '2026-10-15' }, // 45 days
  ];
  const res = checkSchengenWindow(stays, '2026-10-15');
  assert.equal(res.daysUsed, 75);
  assert.equal(res.daysRemaining, 15);
  assert.equal(res.overstayDays, 0);
  assert.equal(res.compliant, true);
});

test('flags overstay past 90 days in rolling 180-day window', () => {
  const stays = [{ entry: '2026-07-01', exit: '2026-10-03' }]; // 95 days inclusive
  const res = checkSchengenWindow(stays, '2026-10-03');
  assert.equal(res.daysUsed, 95);
  assert.equal(res.overstayDays, 5);
  assert.equal(res.compliant, false);
});

test('deduplicates overlapping stay entries and finds next compliant entry', () => {
  const stays = [
    { entry: '2026-01-01', exit: '2026-03-31' }, // 90 days (non-leap 2026)
    { entry: '2026-03-20', exit: '2026-03-31' }, // overlap
  ];
  const res = checkSchengenWindow(stays, '2026-03-31');
  assert.equal(res.daysUsed, 90);
  assert.equal(res.compliant, true);

  const next = findNextCompliantEntry(stays, 10, '2026-04-01');
  assert.equal(next, '2026-06-30');
});
