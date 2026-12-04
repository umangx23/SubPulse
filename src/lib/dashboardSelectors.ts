import { getNextBillingDate } from './billingDates';
import {
  daysBetween,
  getConvertedMonthlyShare,
  getConvertedSharePrice,
  toMonthlyAmount,
} from './formatters';
import { AppSettings, Subscription, SubscriptionCategory } from '../types/subpulse';

export interface UpcomingItem {
  sub: Subscription;
  effectiveDate: string;
  daysUntilNext: number;
  daysSinceLast: number | null;
}

export interface TimelineDayBucket {
  iso: string;
  label: string;
  shortDay: string;
  confirmedItems: UpcomingItem[];
  trialItems: UpcomingItem[];
  confirmedTotal: number;
}

export interface CategoryBreakdownItem {
  category: SubscriptionCategory;
  spend: number;
  cap: number;
  pctOfCap: number;
  pctOfTotal: number;
}

export interface DashboardMetrics {
  activeCount: number;
  trialCount: number;
  pausedCount: number;
  committedMonthly: number;
  trialMonthly: number;
  yearlyTotal: number;
  yearlyNormalizedMonthly: number;
  committedPct: number;
  budgetLeft: number;
  wouldExceedCap: boolean;
  pacePct: number;
  upcomingAll: UpcomingItem[];
  due7dItems: UpcomingItem[];
  due7dConfirmed: UpcomingItem[];
  due7dTrials: UpcomingItem[];
  due7dTotal: number;
  due7dTrialsTotal: number;
  trialsEndingSoon: number;
  potentialSavings: number;
  savingsCount: number;
  sparkSeries: Array<{ key: string; month: string; amount: number }>;
  deltaVsLastMonth: number;
  categoryBreakdown: CategoryBreakdownItem[];
  top3Plans: Array<{ sub: Subscription; monthlyShare: number }>;
  timeline7d: TimelineDayBucket[];
}

const CATEGORIES: SubscriptionCategory[] = [
  'Entertainment',
  'Productivity & AI',
  'Cloud & Utilities',
  'Fitness',
];

export function computeDashboardMetrics(
  subscriptions: Subscription[],
  settings: AppSettings,
  todayIso: string
): DashboardMetrics {
  const activeSubs = subscriptions.filter((s) => s.status === 'active');
  const trialSubs = subscriptions.filter((s) => s.status === 'trial');
  const pausedSubs = subscriptions.filter((s) => s.status === 'paused');

  const targetCurrency = settings.currency;
  const committedMonthly = activeSubs.reduce(
    (sum, s) => sum + getConvertedMonthlyShare(s, targetCurrency),
    0
  );
  const trialMonthly = trialSubs.reduce(
    (sum, s) => sum + getConvertedMonthlyShare(s, targetCurrency),
    0
  );
  const yearlyNormalizedMonthly = activeSubs
    .filter((s) => s.cycle === 'yearly')
    .reduce((sum, s) => sum + getConvertedMonthlyShare(s, targetCurrency), 0);
  const yearlyTotal = committedMonthly * 12;

  const lowValuePlans = subscriptions.filter(
    (s) => s.valueRating === 'low' && s.status !== 'cancelled'
  );
  const savingsPlanIds = new Set([
    ...pausedSubs.map((p) => p.id),
    ...lowValuePlans.map((p) => p.id),
  ]);
  const potentialSavings =
    pausedSubs.reduce(
      (sum, s) => sum + toMonthlyAmount(getConvertedSharePrice(s, targetCurrency), s.cycle),
      0
    ) +
    lowValuePlans.reduce((sum, s) => sum + getConvertedMonthlyShare(s, targetCurrency), 0);

  const cap = Math.max(1, settings.monthlyBudgetCap || 250);
  const committedPct = Math.min(100, Math.round((committedMonthly / cap) * 100));
  const budgetLeft = Math.max(0, cap - committedMonthly);
  const wouldExceedCap = trialMonthly > 0 && committedMonthly + trialMonthly > cap;

  // Pace indicator: days elapsed in current month vs. committed + trial projection
  const [ty, tm, td] = todayIso.split('-').map(Number);
  const daysInCurrMonth = new Date(ty, tm || 1, 0).getDate();
  const dayRatio = Math.max(0.1, (td || 1) / Math.max(1, daysInCurrMonth));
  const projectedMonthSpend = committedMonthly + trialMonthly * Math.min(1, dayRatio);
  const pacePct = Math.min(200, Math.round((projectedMonthSpend / cap) * 100));

  const upcomingAll: UpcomingItem[] = subscriptions
    .filter((s) => s.status === 'active' || s.status === 'trial')
    .map((sub) => {
      if (sub.status === 'trial' || sub.paymentFailed) {
        return {
          sub,
          effectiveDate: sub.nextBillingDate,
          daysUntilNext: daysBetween(todayIso, sub.nextBillingDate),
          daysSinceLast: null,
        };
      }
      const info = getNextBillingDate(sub.nextBillingDate, sub.cycle, todayIso);
      return {
        sub,
        effectiveDate: info.nextDate,
        daysUntilNext: info.daysUntilNext,
        daysSinceLast: info.daysSinceLast,
      };
    })
    .sort((a, b) => a.daysUntilNext - b.daysUntilNext);

  const due7dItems = upcomingAll.filter((item) => item.daysUntilNext >= 0 && item.daysUntilNext <= 7);
  const due7dConfirmed = due7dItems.filter((item) => item.sub.status === 'active');
  const due7dTrials = due7dItems.filter((item) => item.sub.status === 'trial');
  const due7dTotal = due7dConfirmed.reduce(
    (sum, item) => sum + getConvertedSharePrice(item.sub, targetCurrency),
    0
  );
  const due7dTrialsTotal = due7dTrials.reduce(
    (sum, item) => sum + getConvertedSharePrice(item.sub, targetCurrency),
    0
  );
  const trialsEndingSoon = due7dTrials.length;

  // 6-month sparkline / area series
  const sparkSeries = [5, 4, 3, 2, 1, 0].map((monthsAgo) => {
    const dt = new Date(ty, (tm || 1) - 1 - monthsAgo, 1);
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
    const month = dt.toLocaleDateString('en-US', { month: 'short' });
    const amount = activeSubs
      .filter((s) => (s.startedOn || todayIso).slice(0, 7) <= key)
      .reduce((sum, s) => sum + getConvertedMonthlyShare(s, targetCurrency), 0);
    return { key, month, amount: Number(amount.toFixed(2)) };
  });
  const deltaVsLastMonth = committedMonthly - (sparkSeries[4]?.amount ?? 0);

  // Category breakdown (active committed spend)
  const categoryBreakdown: CategoryBreakdownItem[] = CATEGORIES.map((cat) => {
    const spend = activeSubs
      .filter((s) => s.category === cat)
      .reduce((sum, s) => sum + getConvertedMonthlyShare(s, targetCurrency), 0);
    const catCap = settings.categoryCaps[cat] || cap;
    const pctOfCap = Math.min(100, Math.round((spend / Math.max(1, catCap)) * 100));
    const pctOfTotal = committedMonthly > 0 ? Math.round((spend / committedMonthly) * 100) : 0;
    return { category: cat, spend, cap: catCap, pctOfCap, pctOfTotal };
  });

  if (import.meta.env.DEV) {
    const categorySum = categoryBreakdown.reduce((sum, c) => sum + c.spend, 0);
    if (Math.abs(categorySum - committedMonthly) > 0.05) {
      console.warn(
        `[SubPulse] Category breakdown sum (${categorySum}) differs from committedMonthly (${committedMonthly})`
      );
    }
  }

  const top3Plans = activeSubs
    .map((sub) => ({ sub, monthlyShare: getConvertedMonthlyShare(sub, targetCurrency) }))
    .sort((a, b) => b.monthlyShare - a.monthlyShare)
    .slice(0, 3);

  // 7-day timeline buckets (today +0 to +6)
  const timeline7d: TimelineDayBucket[] = Array.from({ length: 7 }).map((_, offset) => {
    const dt = new Date(Date.UTC(ty, (tm || 1) - 1, (td || 1) + offset));
    const iso = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(
      dt.getUTCDate()
    ).padStart(2, '0')}`;
    const label =
      offset === 0
        ? 'Today'
        : offset === 1
        ? 'Tomorrow'
        : dt.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', timeZone: 'UTC' });
    const shortDay =
      offset === 0
        ? 'Today'
        : dt.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });

    const dayItems = due7dItems.filter((item) => item.effectiveDate === iso);
    const confirmedItems = dayItems.filter((item) => item.sub.status === 'active');
    const trialItems = dayItems.filter((item) => item.sub.status === 'trial');
    const confirmedTotal = confirmedItems.reduce(
      (sum, item) => sum + getConvertedSharePrice(item.sub, targetCurrency),
      0
    );

    return { iso, label, shortDay, confirmedItems, trialItems, confirmedTotal };
  });

  return {
    activeCount: activeSubs.length,
    trialCount: trialSubs.length,
    pausedCount: pausedSubs.length,
    committedMonthly,
    trialMonthly,
    yearlyTotal,
    yearlyNormalizedMonthly,
    committedPct,
    budgetLeft,
    wouldExceedCap,
    pacePct,
    upcomingAll,
    due7dItems,
    due7dConfirmed,
    due7dTrials,
    due7dTotal,
    due7dTrialsTotal,
    trialsEndingSoon,
    potentialSavings,
    savingsCount: savingsPlanIds.size,
    sparkSeries,
    deltaVsLastMonth,
    categoryBreakdown,
    top3Plans,
    timeline7d,
  };
}
