import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { Clock, PiggyBank, Sparkles, Wallet, X } from 'lucide-react';
import { DashboardMetrics } from '../../lib/dashboardSelectors';
import { formatMoney, pluralize } from '../../lib/formatters';
import { CurrencyCode } from '../../types/subpulse';
import { BudgetBar } from './BudgetBar';
import { BudgetExpanded } from './BudgetExpanded';
import { CommittedExpanded } from './CommittedExpanded';
import { Due7dExpanded } from './Due7dExpanded';
import { monogramGradient, resolveBrandDomain } from './RenewalRow';
import { StatCard } from './StatCard';

export type ExpandableCardId = 'committed' | 'budget' | 'due7d';

interface TopStatsRowProps {
  metrics: DashboardMetrics;
  currency: CurrencyCode;
  monthlyBudgetCap: number;
  isYearly: boolean;
  onToggleYearly: () => void;
  onNavigateSavings: () => void;
  onSeeAllPlans: () => void;
  onSelectSubscription: (id: string) => void;
  onUpdateMonthlyCap?: (cap: number) => void;
  onMarkAsPaid?: (id: string) => void;
  onSnoozeReminder?: (id: string) => void;
  onOpenInCalendar?: (isoDate: string) => void;
}

const SESSION_KEY = 'subpulse_expanded_stat_v1';
const HINT_SEEN_KEY = 'subpulse_stat_hint_seen_v1';

const MiniSparkline: React.FC<{ values: number[] }> = ({ values }) => {
  const safeValues = values.length > 0 ? values : [0, 0];
  const max = Math.max(...safeValues, 1);
  const min = Math.min(...safeValues, 0);
  const span = Math.max(1, max - min);
  const coords = safeValues.map((v, i) => ({
    x: (i / Math.max(1, safeValues.length - 1)) * 120,
    y: 26 - ((v - min) / span) * 20,
  }));
  const pts = coords.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPts = `0,28 ${pts} 120,28`;
  const last = coords[coords.length - 1];

  return (
    <svg viewBox="0 0 120 28" className="w-full h-7 overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id="stat-spark-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.28" />
          <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <polygon fill="url(#stat-spark-fill)" points={areaPts} />
      <polyline
        fill="none"
        stroke="var(--primary)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={pts}
      />
      {last && (
        <circle
          cx={last.x}
          cy={last.y}
          r="3"
          fill="var(--primary)"
          stroke="var(--surface-1)"
          strokeWidth="1.5"
        />
      )}
    </svg>
  );
};

export const TopStatsRow: React.FC<TopStatsRowProps> = ({
  metrics,
  currency,
  monthlyBudgetCap,
  isYearly,
  onToggleYearly,
  onNavigateSavings,
  onSeeAllPlans,
  onSelectSubscription,
  onUpdateMonthlyCap,
  onMarkAsPaid,
  onSnoozeReminder,
  onOpenInCalendar,
}) => {
  const [expandedId, setExpandedId] = useState<ExpandableCardId | null>(() => {
    try {
      const saved = sessionStorage.getItem(SESSION_KEY);
      return saved === 'committed' || saved === 'budget' || saved === 'due7d' ? saved : null;
    } catch {
      return null;
    }
  });

  const [hintSeen, setHintSeen] = useState<boolean>(() => {
    try {
      return localStorage.getItem(HINT_SEEN_KEY) === 'true';
    } catch {
      return true;
    }
  });

  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [isDesktopViewport, setIsDesktopViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const rowRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([null, null, null, null]);

  useEffect(() => {
    const onResize = () => {
      setIsMobileViewport(window.innerWidth < 768);
      setIsDesktopViewport(window.innerWidth >= 1024);
    };
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);

    window.addEventListener('resize', onResize, { passive: true });
    mq.addEventListener('change', onMotionChange);
    return () => {
      window.removeEventListener('resize', onResize);
      mq.removeEventListener('change', onMotionChange);
    };
  }, []);

  useEffect(() => {
    try {
      if (expandedId) {
        sessionStorage.setItem(SESSION_KEY, expandedId);
      } else {
        sessionStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // ignore
    }
  }, [expandedId]);

  // Esc + click-outside to close
  useEffect(() => {
    if (!expandedId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        const idx = expandedId === 'committed' ? 0 : expandedId === 'budget' ? 1 : 2;
        setExpandedId(null);
        cardRefs.current[idx]?.focus();
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (rowRef.current && !rowRef.current.contains(e.target as Node)) {
        setExpandedId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [expandedId]);

  const toggleExpand = (id: ExpandableCardId) => {
    if (!hintSeen) {
      setHintSeen(true);
      try {
        localStorage.setItem(HINT_SEEN_KEY, 'true');
      } catch {
        // ignore
      }
    }
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const handleCardArrowNav = (index: number, e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      cardRefs.current[(index + 1) % 4]?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      cardRefs.current[(index + 3) % 4]?.focus();
    }
  };

  const desktopGridCols =
    expandedId === 'committed'
      ? '3fr 0.8fr 0.8fr 0.8fr'
      : expandedId === 'budget'
        ? '0.8fr 3fr 0.8fr 0.8fr'
        : expandedId === 'due7d'
          ? '0.8fr 0.8fr 3fr 0.8fr'
          : '1fr 1fr 1fr 1fr';

  const renderExpandedBody = (id: ExpandableCardId) => {
    if (id === 'committed') {
      return (
        <CommittedExpanded
          metrics={metrics}
          currency={currency}
          onSelectSubscription={onSelectSubscription}
          onSeeAllPlans={onSeeAllPlans}
        />
      );
    }
    if (id === 'budget') {
      return (
        <BudgetExpanded
          metrics={metrics}
          cap={monthlyBudgetCap}
          currency={currency}
          onUpdateMonthlyCap={onUpdateMonthlyCap}
        />
      );
    }
    return (
      <Due7dExpanded
        metrics={metrics}
        currency={currency}
        onSelectSubscription={onSelectSubscription}
        onMarkAsPaid={onMarkAsPaid}
        onSnoozeReminder={onSnoozeReminder}
        onOpenInCalendar={onOpenInCalendar}
      />
    );
  };

  const isDesktopExpanded = Boolean(expandedId) && isDesktopViewport;
  const desktopRowHeight = isDesktopExpanded ? 260 : 196;
  const tabletLayoutEnabled = !isDesktopViewport && !isMobileViewport && !prefersReducedMotion;

  return (
    <section ref={rowRef} aria-label="Spend and budget summary" className="flex flex-col gap-2">
      {!hintSeen && (
        <div className="flex items-center justify-end">
          <span className="text-[11px] text-[var(--text-muted)]">Tap a card for details</span>
        </div>
      )}

      {/* Responsive Grid: 2x2 mobile/tablet -> 4-col animated grid-template-columns + height on lg+ */}
      <LayoutGroup>
        <div
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 items-stretch will-change-[grid-template-columns]"
          style={
            isDesktopViewport
              ? {
                  gridTemplateColumns: desktopGridCols,
                  height: `${desktopRowHeight}px`,
                  transition: prefersReducedMotion
                    ? 'none'
                    : 'grid-template-columns 280ms var(--ease), height 280ms var(--ease)',
                }
              : undefined
          }
        >
          {/* 1. Committed Monthly */}
          <motion.div
            layout={tabletLayoutEnabled}
            transition={{ duration: 0.26, ease: [0.2, 0.8, 0.2, 1] }}
            className={`h-full min-w-0 overflow-hidden ${
              expandedId === 'committed' && !isMobileViewport ? 'md:col-span-2 lg:col-span-1' : ''
            }`}
          >
          <StatCard
            mode="expand"
            delayIndex={0}
            label={isYearly ? 'Yearly committed' : 'Committed monthly'}
            value={formatMoney(
              isYearly ? metrics.yearlyTotal : metrics.committedMonthly,
              currency
            )}
            icon={<Wallet size={16} strokeWidth={1.75} aria-hidden="true" />}
            middleSlot={
              <div className="flex flex-col gap-1">
                <MiniSparkline values={metrics.sparkSeries.map((s) => s.amount)} />
                {metrics.deltaVsLastMonth !== 0 && (
                  <span className="text-[11px] font-medium text-[var(--text-muted)] tabular-nums">
                    {metrics.deltaVsLastMonth > 0 ? '▲' : '▼'}{' '}
                    {formatMoney(Math.abs(metrics.deltaVsLastMonth), currency)} vs{' '}
                    {metrics.sparkSeries[metrics.sparkSeries.length - 2]?.month ?? 'last mo'}
                  </span>
                )}
              </div>
            }
            caption={`${formatMoney(metrics.yearlyTotal, currency)} / yr eq.`}
            isExpanded={!isMobileViewport && expandedId === 'committed'}
            isCompact={isDesktopExpanded && expandedId !== 'committed'}
            controlsId="stat-panel-committed"
            expandedContent={!isMobileViewport ? renderExpandedBody('committed') : undefined}
            onClick={() => toggleExpand('committed')}
            onKeyDown={(e) => handleCardArrowNav(0, e)}
            buttonRef={(el) => {
              cardRefs.current[0] = el;
            }}
          />
        </motion.div>

        {/* 2. Monthly Budget */}
        <motion.div
          layout={tabletLayoutEnabled}
          transition={{ duration: 0.26, ease: [0.2, 0.8, 0.2, 1] }}
          className={`h-full min-w-0 overflow-hidden ${
            expandedId === 'budget' && !isMobileViewport ? 'md:col-span-2 lg:col-span-1' : ''
          }`}
        >
          <StatCard
            mode="expand"
            delayIndex={1}
            label="Monthly budget"
            value={formatMoney(metrics.budgetLeft, currency)}
            valueSuffix="left"
            icon={<Sparkles size={16} strokeWidth={1.75} aria-hidden="true" />}
            middleSlot={
              <BudgetBar
                committed={metrics.committedMonthly}
                trialsIfConverted={metrics.trialMonthly}
                cap={monthlyBudgetCap}
                currency={currency}
              />
            }
            caption={`of ${formatMoney(monthlyBudgetCap, currency)} cap · ${metrics.committedPct}% used`}
            isExpanded={!isMobileViewport && expandedId === 'budget'}
            isCompact={isDesktopExpanded && expandedId !== 'budget'}
            controlsId="stat-panel-budget"
            expandedContent={!isMobileViewport ? renderExpandedBody('budget') : undefined}
            onClick={() => toggleExpand('budget')}
            onKeyDown={(e) => handleCardArrowNav(1, e)}
            buttonRef={(el) => {
              cardRefs.current[1] = el;
            }}
          />
        </motion.div>

        {/* 3. Due Next 7 Days */}
        <motion.div
          layout={tabletLayoutEnabled}
          transition={{ duration: 0.26, ease: [0.2, 0.8, 0.2, 1] }}
          className={`h-full min-w-0 overflow-hidden ${
            expandedId === 'due7d' && !isMobileViewport ? 'md:col-span-2 lg:col-span-1' : ''
          }`}
        >
          <StatCard
            mode="expand"
            delayIndex={2}
            label="Due next 7 days"
            value={formatMoney(metrics.due7dTotal, currency)}
            icon={<Clock size={16} strokeWidth={1.75} aria-hidden="true" />}
            middleSlot={
              metrics.due7dItems.length > 0 ? (
                <div className="flex items-center -space-x-2">
                  {metrics.due7dItems.slice(0, 3).map(({ sub }) => {
                    const domain = resolveBrandDomain(sub);
                    return (
                      <div
                        key={sub.id}
                        title={sub.name}
                        className="w-7 h-7 rounded-full border-2 border-[var(--surface-1)] flex items-center justify-center text-[10px] font-semibold text-[var(--text)] overflow-hidden"
                        style={{ background: monogramGradient(sub.name) }}
                      >
                        {domain ? (
                          <img
                            src={`https://www.google.com/s2/favicons?domain=${domain}&sz=32`}
                            alt=""
                            className="w-4 h-4 rounded-sm object-contain"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        ) : (
                          <span>{sub.initials}</span>
                        )}
                      </div>
                    );
                  })}
                  {metrics.due7dItems.length > 3 && (
                    <span className="pl-3 text-[11px] font-medium text-[var(--text-muted)]">
                      +{metrics.due7dItems.length - 3}
                    </span>
                  )}
                </div>
              ) : null
            }
            caption={
              metrics.due7dTrialsTotal > 0
                ? `+ ${formatMoney(metrics.due7dTrialsTotal, currency)} if trial converts`
                : `${pluralize(metrics.due7dItems.length, 'renewal')} in next 7 days`
            }
            isExpanded={!isMobileViewport && expandedId === 'due7d'}
            isCompact={isDesktopExpanded && expandedId !== 'due7d'}
            controlsId="stat-panel-due7d"
            expandedContent={!isMobileViewport ? renderExpandedBody('due7d') : undefined}
            onClick={() => toggleExpand('due7d')}
            onKeyDown={(e) => handleCardArrowNav(2, e)}
            buttonRef={(el) => {
              cardRefs.current[2] = el;
            }}
          />
        </motion.div>

        {/* 4. Potential Savings (Always Link Card) */}
        <motion.div
          layout={tabletLayoutEnabled}
          transition={{ duration: 0.26, ease: [0.2, 0.8, 0.2, 1] }}
          className="h-full min-w-0 overflow-hidden"
        >
          <StatCard
            mode="link"
            delayIndex={3}
            label="Potential savings"
            value={formatMoney(metrics.potentialSavings, currency)}
            icon={<PiggyBank size={16} strokeWidth={1.75} aria-hidden="true" />}
            middleSlot={
              <span className="inline-flex items-center px-2.5 py-1 rounded-[var(--radius-sm)] text-xs font-medium text-[var(--primary)] bg-[var(--primary-soft)]">
                Review {pluralize(metrics.savingsCount, 'plan')} →
              </span>
            }
            caption="from paused & low-value plans"
            isCompact={isDesktopExpanded}
            onClick={onNavigateSavings}
            onKeyDown={(e) => handleCardArrowNav(3, e)}
            buttonRef={(el) => {
              cardRefs.current[3] = el;
            }}
          />
        </motion.div>
        </div>
      </LayoutGroup>

      {/* Mobile Bottom Sheet (< 768px) */}
      <AnimatePresence>
        {isMobileViewport && expandedId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[var(--z-modal)] flex items-end bg-black/50 backdrop-blur-sm"
            onClick={() => setExpandedId(null)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.24, ease: [0.2, 0.8, 0.2, 1] }}
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={0.2}
              onDragEnd={(_, info) => {
                if (info.offset.y > 80) setExpandedId(null);
              }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-h-[75dvh] rounded-t-[var(--radius-2xl)] bg-[var(--surface-1)] border-t border-[var(--border-strong)] p-5 pb-[calc(20px+env(safe-area-inset-bottom))] flex flex-col gap-4 overflow-y-auto"
            >
              <div className="w-10 h-1 rounded-full bg-[var(--surface-3)] mx-auto shrink-0" />
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-[var(--text)]">
                  {expandedId === 'committed'
                    ? 'Committed monthly'
                    : expandedId === 'budget'
                      ? 'Monthly budget'
                      : 'Due next 7 days'}
                </h2>
                <button
                  type="button"
                  onClick={() => setExpandedId(null)}
                  aria-label="Close details"
                  className="w-9 h-9 rounded-full bg-[var(--surface-2)] inline-flex items-center justify-center text-[var(--text-muted)]"
                >
                  <X size={16} strokeWidth={1.75} />
                </button>
              </div>
              {renderExpandedBody(expandedId)}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
