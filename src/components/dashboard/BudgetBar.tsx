import React from 'react';
import { motion } from 'motion/react';
import { formatMoney } from '../../lib/formatters';
import { CurrencyCode } from '../../types/subpulse';

interface BudgetBarProps {
  committed: number;
  trialsIfConverted: number;
  cap: number;
  currency: CurrencyCode;
}

export const BudgetBar: React.FC<BudgetBarProps> = ({
  committed,
  trialsIfConverted,
  cap,
  currency,
}) => {
  const safeCap = Math.max(1, cap);
  const committedPct = Math.min(100, Math.round((committed / safeCap) * 100));
  const trialPct = Math.min(100 - committedPct, Math.round((trialsIfConverted / safeCap) * 100));
  const isOver = committed >= safeCap || committed + trialsIfConverted > safeCap;
  const isHigh = committedPct >= 75;

  const committedFill =
    committedPct >= 100
      ? 'linear-gradient(90deg, var(--danger), var(--danger))'
      : isHigh
      ? 'linear-gradient(90deg, var(--warning), var(--danger))'
      : 'linear-gradient(90deg, var(--primary), var(--primary-strong))';

  const stripedSwatchStyle: React.CSSProperties = {
    backgroundColor: isOver
      ? 'color-mix(in oklab, var(--danger) 45%, transparent)'
      : 'color-mix(in oklab, var(--primary) 45%, transparent)',
    backgroundImage:
      'repeating-linear-gradient(45deg, transparent, transparent 3px, rgba(255,255,255,0.28) 3px, rgba(255,255,255,0.28) 6px)',
  };

  return (
    <div className="flex flex-col gap-2 w-full">
      <div className="relative w-full">
        <div
          className="relative w-full h-3 rounded-full bg-[var(--surface-3)] overflow-hidden flex"
          role="progressbar"
          aria-valuenow={committedPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${committedPct}% of ${formatMoney(safeCap, currency)} monthly budget committed`}
        >
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${committedPct}%` }}
            transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
            className="h-full rounded-l-full"
            style={{ background: committedFill }}
          />
          {trialPct > 0 && (
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${trialPct}%` }}
              transition={{ duration: 0.55, delay: 0.1, ease: [0.2, 0.8, 0.2, 1] }}
              className="h-full rounded-r-full border-l border-[var(--bg)]"
              style={stripedSwatchStyle}
              title={`If trials convert: +${formatMoney(trialsIfConverted, currency)}`}
            />
          )}
        </div>

        {/* Tick marks at 75% and 100% */}
        <span
          aria-hidden="true"
          className="absolute top-0 bottom-0 left-3/4 w-px bg-[var(--bg)]/60 pointer-events-none"
        />
        <span
          aria-hidden="true"
          className="absolute top-0 bottom-0 right-0 w-px bg-[var(--bg)]/60 pointer-events-none"
        />
      </div>

      {/* Tidy 2-column legend row */}
      <div className="grid grid-cols-2 items-center gap-2 text-[11px] text-[var(--text-muted)]">
        <span className="inline-flex items-center gap-1.5 truncate">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{
              backgroundColor:
                committedPct >= 100 ? 'var(--danger)' : isHigh ? 'var(--warning)' : 'var(--primary)',
            }}
            aria-hidden="true"
          />
          <span className="truncate">Committed {committedPct}%</span>
        </span>
        {trialsIfConverted > 0 && (
          <span className="inline-flex items-center justify-end gap-1.5 truncate">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={stripedSwatchStyle}
              aria-hidden="true"
            />
            <span className="truncate">+{formatMoney(trialsIfConverted, currency)} if trials convert</span>
          </span>
        )}
      </div>
    </div>
  );
};
