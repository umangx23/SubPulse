import type { BillingCycle } from '../types/subpulse';

export interface NextBillingInfo {
  nextDate: string;
  lastDate: string | null;
  daysUntilNext: number;
  daysSinceLast: number | null;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function getLocalTodayFromDate(date: Date = new Date()): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function daysBetweenIso(startIso: string, endIso: string): number {
  const [sy, sm, sd] = startIso.split('-').map(Number);
  const [ey, em, ed] = endIso.split('-').map(Number);
  const start = Date.UTC(sy, (sm || 1) - 1, sd || 1);
  const end = Date.UTC(ey, (em || 1) - 1, ed || 1);
  return Math.round((end - start) / 86400000);
}

function daysInMonth(year: number, month1Based: number): number {
  return new Date(year, month1Based, 0).getDate();
}

function addMonthsClamped(
  anchorYear: number,
  anchorMonth1Based: number,
  anchorDay: number,
  monthsToAdd: number
): string {
  const totalMonths = anchorYear * 12 + (anchorMonth1Based - 1) + monthsToAdd;
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = (totalMonths % 12) + 1;
  const maxDay = daysInMonth(targetYear, targetMonth);
  const clampedDay = Math.min(anchorDay, maxDay);
  return `${targetYear}-${pad2(targetMonth)}-${pad2(clampedDay)}`;
}

function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, (d || 1) + days));
  return `${dt.getUTCFullYear()}-${pad2(dt.getUTCMonth() + 1)}-${pad2(dt.getUTCDate())}`;
}

/**
 * Rolls a recurring subscription's anchorDate forward by its billing cycle
 * until nextDate >= today (in the user's local calendar date).
 * Preserves the original anchor day across shorter months and leap years.
 */
export function getNextBillingDate(
  anchorDate: string,
  cycle: BillingCycle,
  today: string = getLocalTodayFromDate()
): NextBillingInfo {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(anchorDate)) {
    return {
      nextDate: today,
      lastDate: null,
      daysUntilNext: 0,
      daysSinceLast: null,
    };
  }

  // Anchor already in the future or today
  if (anchorDate >= today) {
    return {
      nextDate: anchorDate,
      lastDate: null,
      daysUntilNext: daysBetweenIso(today, anchorDate),
      daysSinceLast: null,
    };
  }

  const [ay, am, ad] = anchorDate.split('-').map(Number);
  let lastDate: string | null = anchorDate;
  let nextDate = anchorDate;
  let step = 0;

  while (nextDate < today && step < 2000) {
    lastDate = nextDate;
    step += 1;
    if (cycle === 'weekly') {
      nextDate = addDaysIso(anchorDate, step * 7);
    } else if (cycle === 'monthly') {
      nextDate = addMonthsClamped(ay, am, ad, step);
    } else if (cycle === 'quarterly') {
      nextDate = addMonthsClamped(ay, am, ad, step * 3);
    } else {
      nextDate = addMonthsClamped(ay, am, ad, step * 12);
    }
  }

  return {
    nextDate,
    lastDate,
    daysUntilNext: daysBetweenIso(today, nextDate),
    daysSinceLast: lastDate ? daysBetweenIso(lastDate, today) : null,
  };
}
