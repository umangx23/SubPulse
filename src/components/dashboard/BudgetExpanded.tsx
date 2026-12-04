import React, { useState } from 'react';
import { Pencil } from 'lucide-react';
import { DashboardMetrics } from '../../lib/dashboardSelectors';
import { formatMoney } from '../../lib/formatters';
import { CurrencyCode } from '../../types/subpulse';
import { BudgetBar } from './BudgetBar';

interface BudgetExpandedProps {
  metrics: DashboardMetrics;
  cap: number;
  currency: CurrencyCode;
  onUpdateMonthlyCap?: (cap: number) => void;
}

export const BudgetExpanded: React.FC<BudgetExpandedProps> = ({
  metrics,
  cap,
  currency,
  onUpdateMonthlyCap,
}) => {
  const [editingCap, setEditingCap] = useState(false);
  const [capDraft, setCapDraft] = useState(String(cap));

  const trialsPlusCommitted = metrics.committedMonthly + metrics.trialMonthly;
  const trialProjectedPct = Math.round((trialsPlusCommitted / Math.max(1, cap)) * 100);

  const handleSaveCap = () => {
    const parsed = parseFloat(capDraft);
    if (!Number.isFinite(parsed) || parsed < 20) {
      setCapDraft(String(cap));
      setEditingCap(false);
      return;
    }
    onUpdateMonthlyCap?.(parsed);
    setEditingCap(false);
  };

  return (
    <div className="flex flex-col gap-3 h-full justify-between text-xs">
      {/* Header + Inline Cap Editor */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-medium text-[var(--text-muted)]">
          Monthly cap:{' '}
          {editingCap ? (
            <input
              type="number"
              min={20}
              step="10"
              autoFocus
              value={capDraft}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => setCapDraft(e.target.value)}
              onBlur={handleSaveCap}
              onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key === 'Enter') handleSaveCap();
                if (e.key === 'Escape') {
                  setCapDraft(String(cap));
                  setEditingCap(false);
                }
              }}
              aria-label="Edit monthly budget cap"
              className="w-24 h-7 px-2 rounded-[var(--radius-sm)] bg-[var(--surface-3)] border border-[var(--primary)] text-[var(--text)] tabular-nums focus:outline-none"
            />
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setCapDraft(String(cap));
                setEditingCap(true);
              }}
              className="inline-flex items-center gap-1 font-semibold text-[var(--text)] hover:text-[var(--primary)] underline decoration-dotted"
            >
              <span>{formatMoney(cap, currency)}</span>
              <Pencil size={11} strokeWidth={1.75} aria-hidden="true" />
            </button>
          )}
        </span>

        <span
          className="px-2 py-0.5 rounded-full text-[11px] font-medium tabular-nums"
          style={{
            backgroundColor: metrics.pacePct > 100 ? 'var(--danger-soft)' : 'var(--info-soft)',
            color: metrics.pacePct > 100 ? 'var(--danger)' : 'var(--info)',
          }}
        >
          On track to use {metrics.pacePct}% by month end
        </span>
      </div>

      {/* Full-width 12px BudgetBar */}
      <BudgetBar
        committed={metrics.committedMonthly}
        trialsIfConverted={metrics.trialMonthly}
        cap={cap}
        currency={currency}
      />

      {/* Category Share Mini Progress Rows */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-2">
        {metrics.categoryBreakdown.slice(0, 4).map((cat) => (
          <div key={cat.category} className="flex flex-col gap-1">
            <div className="flex items-center justify-between gap-1 text-[11px]">
              <span className="text-[var(--text)] truncate">{cat.category}</span>
              <span className="text-[var(--text-muted)] tabular-nums shrink-0">
                {formatMoney(cat.spend, currency)} ({cat.pctOfCap}%)
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[var(--surface-3)] overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${cat.pctOfCap}%`,
                  backgroundColor: cat.pctOfCap >= 90 ? 'var(--danger)' : 'var(--primary)',
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Projection Line */}
      <div className="flex items-center justify-between gap-2 pt-1 border-t border-[var(--border)] text-[11px]">
        <span className="text-[var(--text-muted)]">
          If all trials convert:{' '}
          <strong className="text-[var(--text)] tabular-nums">
            {formatMoney(trialsPlusCommitted, currency)} ({trialProjectedPct}% of cap)
          </strong>
        </span>
        {metrics.wouldExceedCap && (
          <span
            className="px-2 py-0.5 rounded-full font-medium"
            style={{ backgroundColor: 'var(--danger-soft)', color: 'var(--danger)' }}
          >
            Exceeds cap
          </span>
        )}
      </div>
    </div>
  );
};
