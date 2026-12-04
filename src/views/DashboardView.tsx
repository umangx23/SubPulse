import React, { useMemo, useState } from 'react';
import { Calendar, CreditCard } from 'lucide-react';
import { CalendarWidget } from '../components/CalendarWidget';
import { Banner } from '../components/chrome/Banner';
import { TopBar } from '../components/chrome/TopBar';
import { RenewalRow } from '../components/dashboard/RenewalRow';
import { TopStatsRow } from '../components/dashboard/TopStatsRow';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Skeleton } from '../components/ui/Skeleton';
import { computeDashboardMetrics } from '../lib/dashboardSelectors';
import {
  downloadFile,
  getLocalTodayIso,
  pluralize,
  subscriptionsToCSV,
} from '../lib/formatters';
import {
  AppSettings,
  AppView,
  Subscription,
  SubscriptionStatus,
} from '../types/subpulse';

interface DashboardViewProps {
  subscriptions: Subscription[];
  memberCount: number;
  settings: AppSettings;
  isDark: boolean;
  isGuestMode: boolean;
  backupBannerDismissed?: boolean;
  unreadAlertsCount: number;
  isLoading: boolean;
  onToggleTheme: () => void;
  onNavigate: (view: AppView) => void;
  onOpenSignIn: () => void;
  onDismissBackupBanner: () => void;
  onLoadDemo: () => void;
  onFilterPlans: (status: SubscriptionStatus | 'all') => void;
  onSelectSubscription: (id: string) => void;
  onAddNew: () => void;
  onCancelPlan?: (id: string) => void;
  onTogglePause?: (id: string) => void;
  onConvertTrial?: (id: string) => void;
  onUpdateMonthlyCap?: (cap: number) => void;
  onShowToast: (msg: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  subscriptions,
  memberCount,
  settings,
  isDark,
  isGuestMode,
  backupBannerDismissed = false,
  unreadAlertsCount,
  isLoading,
  onToggleTheme,
  onNavigate,
  onOpenSignIn,
  onDismissBackupBanner,
  onLoadDemo,
  onFilterPlans,
  onSelectSubscription,
  onAddNew,
  onCancelPlan,
  onTogglePause,
  onConvertTrial,
  onUpdateMonthlyCap,
  onShowToast,
}) => {
  const [isYearly, setIsYearly] = useState(false);
  const [viewTab, setViewTab] = useState<'list' | 'calendar'>('list');
  const [showAllUpcoming, setShowAllUpcoming] = useState(false);
  const [calendarDay, setCalendarDay] = useState<string | undefined>(undefined);

  const todayIso = useMemo(() => getLocalTodayIso(), []);
  const dateLocale = settings.currency === 'INR' ? 'en-IN' : 'en-US';

  const metrics = useMemo(
    () => computeDashboardMetrics(subscriptions, settings, todayIso),
    [subscriptions, settings, todayIso]
  );

  const handleExportCSV = () => {
    const csv = subscriptionsToCSV(subscriptions);
    downloadFile(`subpulse-subscriptions-${todayIso}.csv`, csv, 'text/csv;charset=utf-8;');
    onShowToast(`Exported ${subscriptions.length} subscriptions to CSV`);
  };

  const handleOpenInCalendar = (isoDate: string) => {
    setCalendarDay(isoDate);
    setViewTab('calendar');
    window.requestAnimationFrame(() => {
      document.getElementById('dashboard-calendar')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  const monthHeading = useMemo(() => {
    const [y, m, d] = todayIso.split('-').map(Number);
    return new Date(y, (m || 1) - 1, d || 1).toLocaleDateString(dateLocale, {
      month: 'long',
      year: 'numeric',
    });
  }, [todayIso, dateLocale]);

  if (isLoading) {
    return (
      <div className="max-w-[1440px] w-full mx-auto px-[clamp(16px,3vw,40px)] pt-8 flex flex-col gap-6">
        <Skeleton className="h-9 w-48" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-[260px] rounded-[var(--radius-xl)] bg-[var(--surface-1)] border border-[var(--border)] p-5 flex flex-col justify-between"
            >
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-8 w-32" />
              <Skeleton className="h-3 w-36" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1">
      <TopBar
        title="Dashboard"
        subtitle={`${monthHeading} · Updated just now`}
        statusChips={
          subscriptions.length > 0
            ? [
                { label: `${metrics.activeCount} active`, tone: 'success' },
                ...(metrics.trialCount > 0
                  ? [{ label: pluralize(metrics.trialCount, 'trial'), tone: 'warning' as const }]
                  : []),
                ...(metrics.pausedCount > 0 ? [{ label: `${metrics.pausedCount} paused` }] : []),
              ]
            : undefined
        }
        isDark={isDark}
        unreadAlertsCount={unreadAlertsCount}
        onToggleTheme={onToggleTheme}
        onOpenNotifications={() => onNavigate('notifications')}
        onExport={subscriptions.length > 0 ? handleExportCSV : undefined}
      />

      <main className="max-w-[1440px] w-full mx-auto px-[clamp(16px,3vw,40px)] pb-10 flex flex-col gap-6 flex-1">
        {/* Slim Guest Mode Banner */}
        {isGuestMode && !backupBannerDismissed && (
          <Banner
            tone="info"
            title={`Guest Mode · ${pluralize(subscriptions.length, 'plan')} saved locally${
              memberCount > 0 ? ` · ${pluralize(memberCount, 'member')}` : ''
            }`}
            description="Sign in with email to sync across devices and back up to the cloud."
            actionLabel="Sign in & back up"
            onAction={onOpenSignIn}
            onDismiss={onDismissBackupBanner}
          />
        )}

        {subscriptions.length === 0 ? (
          <div className="my-auto py-8 max-w-lg mx-auto w-full">
            <EmptyState
              icon={<CreditCard size={24} strokeWidth={1.75} aria-hidden="true" />}
              title="No subscriptions yet"
              description="Add your first recurring plan or load sample data to explore renewal tracking and budget insights."
              actionLabel="Add first subscription"
              onAction={onAddNew}
              secondaryLabel="Explore sample demo"
              onSecondaryAction={onLoadDemo}
            />
          </div>
        ) : (
          <>
            {/* Horizontal In-Place Expandable Stat Row */}
            <TopStatsRow
              metrics={metrics}
              currency={settings.currency}
              monthlyBudgetCap={settings.monthlyBudgetCap}
              isYearly={isYearly}
              onToggleYearly={() => setIsYearly((v) => !v)}
              onNavigateSavings={() => onNavigate('savings')}
              onSeeAllPlans={() => onFilterPlans('active')}
              onSelectSubscription={onSelectSubscription}
              onUpdateMonthlyCap={(cap) => {
                onUpdateMonthlyCap?.(cap);
                onShowToast(`Monthly cap updated to ${cap}`);
              }}
              onMarkAsPaid={(id) => {
                const sub = subscriptions.find((s) => s.id === id);
                onShowToast(sub ? `Marked "${sub.name}" as paid` : 'Marked as paid');
              }}
              onSnoozeReminder={(id) => {
                const sub = subscriptions.find((s) => s.id === id);
                onShowToast(sub ? `Snoozed reminder for "${sub.name}"` : 'Reminder snoozed');
              }}
              onOpenInCalendar={handleOpenInCalendar}
            />

            {/* Mobile List / Calendar Toggle */}
            <div className="lg:hidden flex items-center gap-2 p-1 rounded-[var(--radius-md)] bg-[var(--surface-2)] border border-[var(--border)]">
              <button
                type="button"
                onClick={() => setViewTab('list')}
                className={`flex-1 h-9 rounded-[var(--radius-sm)] text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors ${
                  viewTab === 'list'
                    ? 'bg-[var(--surface-1)] text-[var(--text)] shadow-[var(--shadow-sm)]'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                <CreditCard size={15} strokeWidth={1.75} aria-hidden="true" />
                <span>Upcoming ({metrics.upcomingAll.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setViewTab('calendar')}
                className={`flex-1 h-9 rounded-[var(--radius-sm)] text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors ${
                  viewTab === 'calendar'
                    ? 'bg-[var(--surface-1)] text-[var(--text)] shadow-[var(--shadow-sm)]'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                <Calendar size={15} strokeWidth={1.75} aria-hidden="true" />
                <span>Calendar</span>
              </button>
            </div>

            {/* 12-Column Split: Upcoming Renewals (7 cols) + Calendar (5 cols) */}
            <section
              aria-label="Renewals and calendar"
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
            >
              {/* Left 7 cols */}
              <div
                className={`lg:col-span-7 flex-col gap-3 ${
                  viewTab === 'list' ? 'flex' : 'hidden lg:flex'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[18px] leading-[24px] font-semibold tracking-[-0.01em] text-[var(--text)]">
                    Upcoming renewals
                  </h2>
                  <button
                    type="button"
                    onClick={() => onFilterPlans('active')}
                    className="text-xs font-medium text-[var(--primary)] hover:underline"
                  >
                    View all {metrics.upcomingAll.length}
                  </button>
                </div>

                {metrics.upcomingAll.length === 0 ? (
                  <EmptyState
                    icon={<Calendar size={22} strokeWidth={1.75} aria-hidden="true" />}
                    title="No upcoming renewals"
                    description="All active plans are settled or paused."
                    actionLabel="View all plans"
                    onAction={() => onFilterPlans('all')}
                  />
                ) : (
                  <div
                    className="rounded-[var(--radius-xl)] bg-[var(--surface-1)] border border-[var(--border)] divide-y divide-[var(--border)] overflow-hidden"
                    style={{ boxShadow: 'var(--shadow-sm), var(--sheen)' }}
                  >
                    {(showAllUpcoming ? metrics.upcomingAll : metrics.upcomingAll.slice(0, 5)).map(
                      ({ sub, effectiveDate, daysUntilNext, daysSinceLast }) => (
                        <RenewalRow
                          key={sub.id}
                          subscription={sub}
                          effectiveDate={effectiveDate}
                          daysUntilNext={daysUntilNext}
                          daysSinceLast={daysSinceLast}
                          todayIso={todayIso}
                          dateLocale={dateLocale}
                          currency={settings.currency}
                          onSelect={onSelectSubscription}
                          onConvertTrial={onConvertTrial}
                          onTogglePause={onTogglePause}
                          onCancelPlan={onCancelPlan}
                        />
                      )
                    )}
                  </div>
                )}

                {metrics.upcomingAll.length > 5 && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setShowAllUpcoming((v) => !v)}
                    className="self-start"
                  >
                    {showAllUpcoming ? 'Show fewer' : `Show ${metrics.upcomingAll.length - 5} more`}
                  </Button>
                )}
              </div>

              {/* Right 5 cols: Sticky Calendar */}
              <aside
                id="dashboard-calendar"
                className={`lg:col-span-5 lg:sticky lg:top-24 ${
                  viewTab === 'calendar' ? 'block' : 'hidden lg:block'
                }`}
              >
                <CalendarWidget
                  subscriptions={subscriptions}
                  currency={settings.currency}
                  onSelectSubscription={onSelectSubscription}
                  showMonthNavigation
                  showDayDetail
                  controlledSelectedDay={calendarDay}
                  onSelectDay={setCalendarDay}
                />
              </aside>
            </section>
          </>
        )}
      </main>
    </div>
  );
};
