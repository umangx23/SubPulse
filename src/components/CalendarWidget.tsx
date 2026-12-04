import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getNextBillingDate } from '../lib/billingDates';
import {
  formatMoney,
  formatMonthDay,
  getConvertedSharePrice,
  getLocalTodayIso,
} from '../lib/formatters';
import { CurrencyCode, Subscription } from '../types/subpulse';
import { Badge } from './ui/Badge';

interface CalendarWidgetProps {
  subscriptions: Subscription[];
  currency: CurrencyCode;
  onSelectSubscription: (id: string) => void;
  showMonthNavigation?: boolean;
  showDayDetail?: boolean;
  controlledSelectedDay?: string;
  onSelectDay?: (iso: string) => void;
}

export const CalendarWidget: React.FC<CalendarWidgetProps> = ({
  subscriptions,
  currency: workspaceCurrency,
  onSelectSubscription,
  showMonthNavigation = true,
  showDayDetail = true,
  controlledSelectedDay,
  onSelectDay,
}) => {
  const todayIso = useMemo(() => getLocalTodayIso(), []);
  const [todayY, todayM] = useMemo(() => todayIso.split('-').map(Number), [todayIso]);

  const [yearMonth, setYearMonth] = useState<{ year: number; month: number }>({
    year: todayY,
    month: todayM - 1,
  });
  const [internalSelectedDay, setInternalSelectedDay] = useState<string>(todayIso);
  const selectedDay = controlledSelectedDay ?? internalSelectedDay;
  const setSelectedDay = (iso: string) => {
    setInternalSelectedDay(iso);
    onSelectDay?.(iso);
  };

  const dateLocale = workspaceCurrency === 'INR' ? 'en-IN' : 'en-US';

  const monthLabel = useMemo(() => {
    const d = new Date(yearMonth.year, yearMonth.month, 1);
    return d.toLocaleDateString(dateLocale, { month: 'long', year: 'numeric' });
  }, [yearMonth, dateLocale]);

  const { leadingBlanks, daysInMonth, trailingBlanks } = useMemo(() => {
    const firstDay = new Date(yearMonth.year, yearMonth.month, 1).getDay();
    const mondayFirstOffset = (firstDay + 6) % 7;
    const totalDays = new Date(yearMonth.year, yearMonth.month + 1, 0).getDate();
    const totalCells = 42; // Fixed 6x7 grid
    const trailing = Math.max(0, totalCells - mondayFirstOffset - totalDays);
    return { leadingBlanks: mondayFirstOffset, daysInMonth: totalDays, trailingBlanks: trailing };
  }, [yearMonth]);

  const subsByDay = useMemo(() => {
    const map = new Map<string, Subscription[]>();
    for (const sub of subscriptions) {
      if (sub.status === 'cancelled') continue;

      const effectiveDate =
        sub.status === 'trial'
          ? sub.nextBillingDate
          : getNextBillingDate(sub.nextBillingDate, sub.cycle, todayIso).nextDate;

      const [sy, sm, sd] = effectiveDate.split('-').map(Number);
      const padM = String(yearMonth.month + 1).padStart(2, '0');
      let targetKey: string | null = null;

      if (sy === yearMonth.year && sm - 1 === yearMonth.month) {
        targetKey = effectiveDate;
      } else if (sub.status === 'active' && sub.cycle === 'monthly' && sd <= daysInMonth) {
        targetKey = `${yearMonth.year}-${padM}-${String(sd).padStart(2, '0')}`;
      }

      if (targetKey) {
        const list = map.get(targetKey) || [];
        list.push(sub);
        map.set(targetKey, list);
      }
    }
    return map;
  }, [subscriptions, yearMonth, daysInMonth, todayIso]);

  const selectedSubs = subsByDay.get(selectedDay) || [];

  const handlePrevMonth = () => {
    setYearMonth((prev) => {
      const m = prev.month - 1;
      return m < 0 ? { year: prev.year - 1, month: 11 } : { year: prev.year, month: m };
    });
  };

  const handleNextMonth = () => {
    setYearMonth((prev) => {
      const m = prev.month + 1;
      return m > 11 ? { year: prev.year + 1, month: 0 } : { year: prev.year, month: m };
    });
  };

  const handleJumpToday = () => {
    setYearMonth({ year: todayY, month: todayM - 1 });
    setSelectedDay(todayIso);
  };

  const padMonth = String(yearMonth.month + 1).padStart(2, '0');

  return (
    <div className="flex flex-col gap-4">
      <div
        className="rounded-[var(--radius-xl)] bg-[var(--surface-1)] border border-[var(--border)] p-5 md:p-6 flex flex-col gap-4"
        style={{ boxShadow: 'var(--shadow-sm), var(--sheen)' }}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[16px] font-semibold tracking-[-0.01em] text-[var(--text)]">
            {monthLabel}
          </h2>
          {showMonthNavigation && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleJumpToday}
                className="h-8 px-2.5 rounded-[var(--radius-sm)] text-xs font-medium text-[var(--primary)] hover:bg-[var(--primary-soft)] transition-colors"
              >
                Today
              </button>
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label="Previous month"
                className="w-9 h-9 rounded-full inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors"
              >
                <ChevronLeft size={18} strokeWidth={1.75} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                aria-label="Next month"
                className="w-9 h-9 rounded-full inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors"
              >
                <ChevronRight size={18} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {/* Weekday Header */}
        <div className="grid grid-cols-7 text-center gap-1">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, idx) => (
            <span key={idx} className="text-[11px] font-medium tracking-[0.02em] text-[var(--text-faint)] py-1">
              {d}
            </span>
          ))}
        </div>

        {/* Fixed 6x7 Grid */}
        <div className="grid grid-cols-7 gap-1 text-center">
          {Array.from({ length: leadingBlanks }).map((_, i) => (
            <span key={`blank-start-${i}`} className="h-11" aria-hidden="true" />
          ))}
          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const day = idx + 1;
            const iso = `${yearMonth.year}-${padMonth}-${String(day).padStart(2, '0')}`;
            const daySubs = subsByDay.get(iso) || [];
            const isToday = iso === todayIso;
            const isPast = iso < todayIso;
            const isSelected = iso === selectedDay;

            const dotItems: Array<{ color: string; name: string }> = [];
            for (const s of daySubs) {
              if (dotItems.length >= 3) break;
              const isOverdue =
                (s.status === 'trial' && s.nextBillingDate < todayIso) || Boolean(s.paymentFailed);
              if (isOverdue) {
                dotItems.push({ color: 'var(--danger)', name: s.name });
              } else if (s.status === 'trial') {
                dotItems.push({ color: 'var(--warning)', name: s.name });
              } else {
                dotItems.push({ color: 'var(--primary)', name: s.name });
              }
            }
            const extraCount = Math.max(0, daySubs.length - 3);

            const daySummary =
              daySubs.length > 0
                ? `${formatMonthDay(iso, todayIso, dateLocale)}: ${daySubs
                    .map((s) =>
                      s.status === 'trial'
                        ? `${s.name} trial ends`
                        : `${s.name} ${formatMoney(
                            getConvertedSharePrice(s, workspaceCurrency),
                            workspaceCurrency
                          )}`
                    )
                    .join(', ')}`
                : formatMonthDay(iso, todayIso, dateLocale);

            return (
              <div key={iso} className="h-11 flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => setSelectedDay(iso)}
                  title={daySubs.length > 0 ? daySummary : undefined}
                  aria-label={daySummary}
                  aria-pressed={isSelected}
                  className={`w-9 h-9 rounded-full flex flex-col items-center justify-center gap-0.5 text-xs font-medium tabular-nums transition-all duration-[var(--duration-fast)] focus-visible:outline-none focus-visible:shadow-[var(--ring)] ${
                    isToday
                      ? 'bg-[var(--primary)] text-[var(--primary-fg)] font-semibold'
                      : isSelected
                      ? 'bg-[var(--surface-2)] text-[var(--text)] font-semibold shadow-[var(--ring)]'
                      : isPast
                      ? 'text-[var(--text-faint)] hover:bg-[var(--surface-2)]'
                      : 'text-[var(--text)] hover:bg-[var(--surface-2)]'
                  }`}
                  style={
                    isToday
                      ? { boxShadow: '0 0 12px color-mix(in oklab, var(--primary) 45%, transparent)' }
                      : undefined
                  }
                >
                  <span className="leading-none">{day}</span>
                  {dotItems.length > 0 && (
                    <span
                      className={`flex items-center gap-0.5 h-1.5 ${
                        isPast && !isToday ? 'opacity-40' : 'opacity-100'
                      }`}
                    >
                      {dotItems.map((dot, i) => (
                        <span
                          key={i}
                          className="w-1 h-1 rounded-full"
                          style={{
                            backgroundColor: isToday ? 'var(--primary-fg)' : dot.color,
                          }}
                        />
                      ))}
                      {extraCount > 0 && (
                        <span className="text-[8px] leading-none font-semibold">+{extraCount}</span>
                      )}
                    </span>
                  )}
                </button>
              </div>
            );
          })}
          {Array.from({ length: trailingBlanks }).map((_, i) => (
            <span key={`blank-end-${i}`} className="h-11" aria-hidden="true" />
          ))}
        </div>

        {/* Mini Event Legend */}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 pt-2 border-t border-[var(--border)] text-[11px] text-[var(--text-muted)]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[var(--primary)]" aria-hidden="true" />
              <span>Renewal</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[var(--warning)]" aria-hidden="true" />
              <span>Trial ends</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[var(--danger)]" aria-hidden="true" />
              <span>Overdue / failed</span>
            </span>
          </div>
          <span className="text-[10px] text-[var(--text-faint)]">Tap day for details</span>
        </div>
      </div>

      {/* Selected-Day Panel */}
      {showDayDetail && (
        <div
          aria-live="polite"
          className="rounded-[var(--radius-xl)] bg-[var(--surface-1)] border border-[var(--border)] p-4 flex flex-col gap-2.5"
          style={{ boxShadow: 'var(--shadow-sm), var(--sheen)' }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[var(--text-muted)]">
              {selectedDay === todayIso
                ? `Today · ${formatMonthDay(selectedDay, todayIso, dateLocale)}`
                : formatMonthDay(selectedDay, todayIso, dateLocale)}
            </span>
            {selectedSubs.length > 0 && (
              <Badge tone="neutral">
                {selectedSubs.length} {selectedSubs.length === 1 ? 'event' : 'events'}
              </Badge>
            )}
          </div>

          {selectedSubs.length > 0 ? (
            <div className="flex flex-col divide-y divide-[var(--border)]">
              {selectedSubs.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => onSelectSubscription(sub.id)}
                  className="w-full text-left py-2.5 px-2 -mx-2 rounded-[var(--radius-sm)] flex items-center justify-between gap-3 hover:bg-[var(--surface-2)] transition-colors min-h-[44px]"
                >
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="text-sm font-medium text-[var(--text)] truncate">{sub.name}</span>
                    <span className="text-xs text-[var(--text-muted)] truncate">
                      {sub.paymentFailed
                        ? 'Payment failed'
                        : sub.status === 'trial'
                        ? 'Trial ends'
                        : sub.status === 'paused'
                        ? 'Paused until this date'
                        : sub.paymentMethod || 'Auto-renews'}
                    </span>
                  </div>
                  <span className="text-sm font-semibold text-[var(--text)] tabular-nums shrink-0">
                    {formatMoney(getConvertedSharePrice(sub, workspaceCurrency), workspaceCurrency)}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[var(--text-muted)] py-1">Nothing due</p>
          )}
        </div>
      )}
    </div>
  );
};
