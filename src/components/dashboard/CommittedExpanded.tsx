import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { DashboardMetrics } from '../../lib/dashboardSelectors';
import { formatMoney } from '../../lib/formatters';
import { CurrencyCode } from '../../types/subpulse';
import { monogramGradient } from './RenewalRow';

interface CommittedExpandedProps {
  metrics: DashboardMetrics;
  currency: CurrencyCode;
  onSelectSubscription: (id: string) => void;
  onSeeAllPlans: () => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  Entertainment: 'var(--primary)',
  'Productivity & AI': 'var(--info)',
  'Cloud & Utilities': 'var(--success)',
  Fitness: 'var(--warning)',
};

export const CommittedExpanded: React.FC<CommittedExpandedProps> = ({
  metrics,
  currency,
  onSelectSubscription,
  onSeeAllPlans,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const series = metrics.sparkSeries;
  const maxVal = Math.max(...series.map((s) => s.amount), 1);
  const w = 240;
  const h = 68;
  const pts = series.map((pt, i) => {
    const x = (i / Math.max(1, series.length - 1)) * w;
    const y = h - 8 - (pt.amount / maxVal) * (h - 20);
    return { ...pt, x, y };
  });
  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L${w},${h} L0,${h} Z`;
  const activePt = hoveredIdx !== null ? pts[hoveredIdx] : pts[pts.length - 1];

  return (
    <div className="flex flex-col gap-3.5 h-full justify-between text-xs">
      {/* Top Row: 6-Month Area Chart + Delta */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-medium text-[var(--text-muted)]">
            6-month trend · <strong className="text-[var(--text)]">{activePt?.month}: {formatMoney(activePt?.amount ?? 0, currency)}</strong>
          </span>
          {metrics.deltaVsLastMonth !== 0 && (
            <span
              className="px-2 py-0.5 rounded-full text-[11px] font-medium tabular-nums"
              style={{
                backgroundColor: metrics.deltaVsLastMonth > 0 ? 'var(--warning-soft)' : 'var(--success-soft)',
                color: metrics.deltaVsLastMonth > 0 ? 'var(--warning)' : 'var(--success)',
              }}
            >
              {metrics.deltaVsLastMonth > 0 ? '▲' : '▼'}{' '}
              {formatMoney(Math.abs(metrics.deltaVsLastMonth), currency)} vs last mo
            </span>
          )}
        </div>

        <svg
          viewBox={`0 0 ${w} ${h}`}
          className="w-full h-[64px] overflow-visible"
          role="img"
          aria-label="6-month committed spend area chart"
        >
          <defs>
            <linearGradient id="committed-area-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.28" />
              <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path d={areaPath} fill="url(#committed-area-grad)" />
          <path d={linePath} fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" />
          {pts.map((pt, idx) => {
            const isCurr = idx === (hoveredIdx ?? pts.length - 1);
            return (
              <g key={pt.key}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isCurr ? 4 : 2.5}
                  fill={isCurr ? 'var(--primary)' : 'var(--surface-1)'}
                  stroke="var(--primary)"
                  strokeWidth="1.5"
                />
                <rect
                  x={Math.max(0, pt.x - 18)}
                  y={0}
                  width={36}
                  height={h}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Middle: Category Stacked Bar + Yearly Normalized Note */}
      <div className="flex flex-col gap-1.5">
        <div className="w-full h-2.5 rounded-full bg-[var(--surface-3)] overflow-hidden flex">
          {metrics.categoryBreakdown
            .filter((c) => c.spend > 0)
            .map((cat) => (
              <div
                key={cat.category}
                style={{
                  width: `${Math.max(4, cat.pctOfTotal)}%`,
                  backgroundColor: CATEGORY_COLORS[cat.category] || 'var(--primary)',
                }}
                title={`${cat.category}: ${formatMoney(cat.spend, currency)} (${cat.pctOfTotal}%)`}
              />
            ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] text-[var(--text-muted)]">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
            {metrics.categoryBreakdown
              .filter((c) => c.spend > 0)
              .map((cat) => (
                <span key={cat.category} className="inline-flex items-center gap-1">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: CATEGORY_COLORS[cat.category] || 'var(--primary)' }}
                  />
                  <span>{cat.category.split(' ')[0]} {cat.pctOfTotal}%</span>
                </span>
              ))}
          </div>
          {metrics.yearlyNormalizedMonthly > 0 && (
            <span className="tabular-nums">
              Yearly normalised: {formatMoney(metrics.yearlyNormalizedMonthly, currency)}/mo
            </span>
          )}
        </div>
      </div>

      {/* Bottom: Top 3 Plans + Link */}
      <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[var(--border)]">
        <div className="flex items-center gap-1.5 min-w-0 flex-1">
          {metrics.top3Plans.map(({ sub, monthlyShare }) => (
            <button
              key={sub.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectSubscription(sub.id);
              }}
              className="inline-flex items-center gap-1.5 px-2 py-1 rounded-[var(--radius-sm)] bg-[var(--surface-2)] border border-[var(--border)] hover:border-[var(--border-strong)] min-w-0 flex-1"
            >
              <span
                className="w-4 h-4 rounded-[4px] flex items-center justify-center text-[9px] font-semibold shrink-0"
                style={{ background: monogramGradient(sub.name) }}
              >
                {sub.initials}
              </span>
              <span className="font-medium text-[var(--text)] truncate min-w-0">{sub.name}</span>
              <span className="tabular-nums text-[var(--text-muted)] shrink-0">
                {formatMoney(monthlyShare, currency)}
              </span>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSeeAllPlans();
          }}
          className="inline-flex items-center gap-1 text-[var(--primary)] font-medium hover:underline shrink-0"
        >
          <span>See all plans</span>
          <ArrowRight size={13} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
