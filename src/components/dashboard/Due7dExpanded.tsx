import React, { useState } from 'react';
import { BellOff, Calendar, Check } from 'lucide-react';
import { DashboardMetrics } from '../../lib/dashboardSelectors';
import { formatMoney, getUserSharePrice } from '../../lib/formatters';
import { CurrencyCode } from '../../types/subpulse';
import { monogramGradient } from './RenewalRow';

interface Due7dExpandedProps {
  metrics: DashboardMetrics;
  currency: CurrencyCode;
  onSelectSubscription: (id: string) => void;
  onMarkAsPaid?: (id: string) => void;
  onSnoozeReminder?: (id: string) => void;
  onOpenInCalendar?: (isoDate: string) => void;
}

export const Due7dExpanded: React.FC<Due7dExpandedProps> = ({
  metrics,
  currency,
  onSelectSubscription,
  onMarkAsPaid,
  onSnoozeReminder,
  onOpenInCalendar,
}) => {
  const [selectedIso, setSelectedIso] = useState<string | null>(null);

  if (metrics.due7dItems.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center gap-1.5 py-4">
        <Calendar size={20} strokeWidth={1.75} className="text-[var(--text-muted)]" aria-hidden="true" />
        <p className="text-sm font-medium text-[var(--text)]">Nothing due in the next 7 days</p>
        <p className="text-xs text-[var(--text-muted)]">All upcoming renewals are more than a week away.</p>
      </div>
    );
  }

  const visibleConfirmed = selectedIso
    ? metrics.due7dConfirmed.filter((i) => i.effectiveDate === selectedIso)
    : metrics.due7dConfirmed;
  const visibleTrials = selectedIso
    ? metrics.due7dTrials.filter((i) => i.effectiveDate === selectedIso)
    : metrics.due7dTrials;

  return (
    <div className="flex flex-col gap-3 h-full text-xs">
      {/* 7-Day Horizontal Timeline Strip */}
      <div className="grid grid-cols-7 gap-1.5">
        {metrics.timeline7d.map((day) => {
          const isSelected = selectedIso === day.iso;
          const allCount = day.confirmedItems.length + day.trialItems.length;
          return (
            <button
              key={day.iso}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedIso(isSelected ? null : day.iso);
              }}
              className={`rounded-[var(--radius-sm)] px-1.5 py-1.5 border flex flex-col items-center gap-1 transition-colors ${
                isSelected
                  ? 'border-[var(--primary)] bg-[var(--primary-soft)]'
                  : 'border-[var(--border)] bg-[var(--surface-2)] hover:border-[var(--border-strong)]'
              }`}
            >
              <span className="text-[10px] font-medium text-[var(--text-muted)]">{day.shortDay}</span>
              <span className="text-[11px] font-semibold text-[var(--text)] tabular-nums">
                {day.confirmedTotal > 0 ? formatMoney(day.confirmedTotal, currency) : allCount > 0 ? 'Trial' : '—'}
              </span>
            </button>
          );
        })}
      </div>

      {/* Scrollable Day-Grouped List */}
      <div className="flex-1 overflow-y-auto flex flex-col gap-2 pr-1">
        {visibleConfirmed.map(({ sub, effectiveDate }) => (
          <div
            key={sub.id}
            className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[var(--radius-sm)] bg-[var(--surface-2)] border border-[var(--border)]"
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectSubscription(sub.id);
              }}
              className="flex items-center gap-2 min-w-0 text-left flex-1"
            >
              <span
                className="w-6 h-6 rounded-[6px] flex items-center justify-center text-[10px] font-semibold shrink-0"
                style={{ background: monogramGradient(sub.name) }}
              >
                {sub.initials}
              </span>
              <div className="flex flex-col min-w-0">
                <span className="font-medium text-[var(--text)] truncate">{sub.name}</span>
                <span className="text-[10px] text-[var(--text-muted)] truncate">
                  {effectiveDate} · {sub.paymentMethod || 'Auto-renews'}
                </span>
              </div>
            </button>

            <div className="flex items-center gap-1.5 shrink-0">
              <span className="font-semibold text-[var(--text)] tabular-nums mr-1">
                {formatMoney(getUserSharePrice(sub), sub.currency)}
              </span>
              {onMarkAsPaid && (
                <button
                  type="button"
                  title="Mark as paid"
                  aria-label={`Mark ${sub.name} as paid`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onMarkAsPaid(sub.id);
                  }}
                  className="w-7 h-7 rounded-[var(--radius-sm)] inline-flex items-center justify-center bg-[var(--surface-3)] hover:text-[var(--success)]"
                >
                  <Check size={13} strokeWidth={1.75} />
                </button>
              )}
              {onSnoozeReminder && (
                <button
                  type="button"
                  title="Snooze reminder"
                  aria-label={`Snooze ${sub.name} reminder`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSnoozeReminder(sub.id);
                  }}
                  className="w-7 h-7 rounded-[var(--radius-sm)] inline-flex items-center justify-center bg-[var(--surface-3)] hover:text-[var(--warning)]"
                >
                  <BellOff size={13} strokeWidth={1.75} />
                </button>
              )}
              {onOpenInCalendar && (
                <button
                  type="button"
                  title="Open in calendar"
                  aria-label={`Open ${sub.name} in calendar`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenInCalendar(effectiveDate);
                  }}
                  className="w-7 h-7 rounded-[var(--radius-sm)] inline-flex items-center justify-center bg-[var(--surface-3)] hover:text-[var(--primary)]"
                >
                  <Calendar size={13} strokeWidth={1.75} />
                </button>
              )}
            </div>
          </div>
        ))}

        {visibleTrials.length > 0 && (
          <div className="flex flex-col gap-1 pt-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--warning)]">
              If trial converts (excluded from confirmed total)
            </span>
            {visibleTrials.map(({ sub, effectiveDate }) => (
              <button
                key={sub.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectSubscription(sub.id);
                }}
                className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--warning-soft)]/40 text-left"
              >
                <span className="font-medium text-[var(--text)] truncate">
                  {sub.name} · {effectiveDate}
                </span>
                <span className="font-semibold text-[var(--text)] tabular-nums shrink-0">
                  {formatMoney(getUserSharePrice(sub), sub.currency)}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
