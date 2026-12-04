import assert from 'node:assert/strict';
import test from 'node:test';
import { getLocalTodayFromDate, getNextBillingDate } from './billingDates.ts';

test('month-end anchor (31st) clamps to Feb 28/29 and restores 31st in March', () => {
  // Anchor Jan 31, today Feb 15 -> next is Feb 28 (non-leap 2026)
  const febRes = getNextBillingDate('2026-01-31', 'monthly', '2026-02-15');
  assert.equal(febRes.nextDate, '2026-02-28');
  assert.equal(febRes.lastDate, '2026-01-31');

  // Anchor Jan 31, today Mar 05 -> rolls past Feb 28 to Mar 31 (does not drift to 28th)
  const marRes = getNextBillingDate('2026-01-31', 'monthly', '2026-03-05');
  assert.equal(marRes.nextDate, '2026-03-31');
  assert.equal(marRes.lastDate, '2026-02-28');
});

test('February in leap year vs non-leap year', () => {
  // Leap year 2024: Jan 31 -> Feb 29
  const leapRes = getNextBillingDate('2024-01-31', 'monthly', '2024-02-10');
  assert.equal(leapRes.nextDate, '2024-02-29');

  // Non-leap year 2025: Jan 31 -> Feb 28
  const nonLeapRes = getNextBillingDate('2025-01-31', 'monthly', '2025-02-10');
  assert.equal(nonLeapRes.nextDate, '2025-02-28');
});

test('yearly plans roll forward cleanly including leap-day anchors', () => {
  const res2025 = getNextBillingDate('2024-02-29', 'yearly', '2025-01-10');
  assert.equal(res2025.nextDate, '2025-02-28');

  // By 2028 (next leap year), anchor day 29 is restored
  const res2028 = getNextBillingDate('2024-02-29', 'yearly', '2027-06-01');
  assert.equal(res2028.nextDate, '2028-02-29');
});

test('timezone boundary (23:30 local time) uses local calendar date', () => {
  const lateLocal = new Date(2026, 11, 4, 23, 30, 0); // Dec 4, 2026 23:30 local
  const localIso = getLocalTodayFromDate(lateLocal);
  assert.equal(localIso, '2026-12-04');

  const res = getNextBillingDate('2026-11-04', 'monthly', localIso);
  assert.equal(res.nextDate, '2026-12-04');
  assert.equal(res.daysUntilNext, 0);
});

test('anchor in the future returns anchor unchanged with null lastDate', () => {
  const res = getNextBillingDate('2027-01-15', 'monthly', '2026-12-04');
  assert.equal(res.nextDate, '2027-01-15');
  assert.equal(res.lastDate, null);
  assert.equal(res.daysSinceLast, null);
  assert.equal(res.daysUntilNext, 42);
});
