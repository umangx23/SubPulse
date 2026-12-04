import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Maximize2, Minimize2 } from 'lucide-react';

export interface StatCardProps {
  id?: string;
  mode?: 'expand' | 'link';
  label: string;
  value: string;
  valueSuffix?: string;
  middleSlot?: React.ReactNode;
  caption: React.ReactNode;
  icon: React.ReactNode;
  action?: React.ReactNode;
  isExpanded?: boolean;
  isCompact?: boolean;
  controlsId?: string;
  expandedContent?: React.ReactNode;
  onClick?: () => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLElement>) => void;
  buttonRef?: (el: HTMLElement | null) => void;
  delayIndex?: number;
}

export const StatCard: React.FC<StatCardProps> = ({
  mode = 'link',
  label,
  value,
  valueSuffix,
  middleSlot,
  caption,
  icon,
  action,
  isExpanded = false,
  isCompact = false,
  controlsId,
  expandedContent,
  onClick,
  onKeyDown,
  buttonRef,
  delayIndex = 0,
}) => {
  const isExpandable = mode === 'expand';

  return (
    <motion.article
      ref={buttonRef as React.Ref<HTMLElement>}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-expanded={isExpandable ? isExpanded : undefined}
      aria-controls={isExpandable ? controlsId : undefined}
      onClick={onClick}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
        onKeyDown?.(e);
      }}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: delayIndex * 0.04, ease: [0.2, 0.8, 0.2, 1] }}
      className={`relative overflow-hidden h-full w-full text-left rounded-[var(--radius-xl)] bg-[var(--surface-1)] border p-5 flex transition-[border-color,box-shadow] duration-[280ms] ease-[var(--ease)] ${
        isExpanded
          ? 'border-[var(--primary)] shadow-[var(--ring)]'
          : 'border-[var(--border)] hover:border-[var(--border-strong)] hover:shadow-[var(--shadow-md)]'
      } ${
        onClick
          ? 'cursor-pointer focus-visible:outline-none focus-visible:shadow-[var(--ring)]'
          : ''
      } ${isExpanded ? 'flex-col lg:flex-row gap-4 lg:gap-0' : 'flex-col lg:flex-row gap-3 lg:gap-0'}`}
      style={{
        boxShadow: isExpanded
          ? '0 0 0 1px var(--primary), var(--shadow-md), var(--sheen)'
          : 'var(--shadow-sm), var(--sheen)',
      }}
    >
      {/* Subtle 6% corner gradient overlay */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full"
        style={{
          background:
            'radial-gradient(circle, color-mix(in oklab, var(--primary) 12%, transparent) 0%, transparent 70%)',
        }}
      />

      {/* Left Zone (100% when collapsed, ~35% when expanded on desktop) */}
      <div
        className={`relative flex flex-col gap-3 min-w-0 shrink-0 transition-[width,padding,border-color] duration-[280ms] ease-[var(--ease)] ${
          isExpanded
            ? 'w-full lg:w-[35%] lg:pr-5 lg:border-r lg:border-[var(--border)]'
            : 'w-full flex-1 lg:pr-0 lg:border-r lg:border-transparent'
        }`}
      >
        {/* Row 1: Icon Chip + Label + Affordance */}
        <div className="flex items-center justify-between gap-2 w-full min-w-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="w-8 h-8 rounded-[var(--radius-sm)] inline-flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--primary-soft)', color: 'var(--primary)' }}
            >
              {icon}
            </span>
            <span className="text-xs font-medium text-[var(--text-muted)] truncate">{label}</span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {!isCompact && action}
            {isExpandable ? (
              <span
                className="w-7 h-7 rounded-[var(--radius-sm)] inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text)]"
                aria-hidden="true"
              >
                {isExpanded ? (
                  <Minimize2 size={14} strokeWidth={1.75} />
                ) : (
                  <Maximize2 size={14} strokeWidth={1.75} />
                )}
              </span>
            ) : (
              <span
                className="w-7 h-7 rounded-[var(--radius-sm)] inline-flex items-center justify-center text-[var(--text-muted)]"
                aria-hidden="true"
              >
                <ArrowUpRight size={15} strokeWidth={1.75} />
              </span>
            )}
          </div>
        </div>

        {/* Row 2: Figure (consistent baseline across all 4 cards) */}
        <div className="relative flex items-baseline gap-1.5 min-w-0">
          <p className="text-[24px] xl:text-[30px] leading-[30px] xl:leading-[36px] font-semibold tracking-[-0.02em] text-[var(--text)] tabular-nums truncate">
            {value}
          </p>
          {valueSuffix && !isCompact && (
            <span className="text-sm font-medium text-[var(--text-muted)] shrink-0">{valueSuffix}</span>
          )}
        </div>

        {/* Row 3 & 4: Hidden smoothly in compact mode with inert */}
        <div
          // @ts-expect-error inert is supported in modern browsers
          inert={isCompact ? '' : undefined}
          data-compact={isCompact ? 'true' : 'false'}
          className="stat-compact-fade flex flex-col gap-2.5 flex-1 min-w-0"
        >
          {middleSlot && <div className="w-full">{middleSlot}</div>}
          <div className="mt-auto pt-1 text-xs text-[var(--text-muted)] tabular-nums w-full">
            {caption}
          </div>
        </div>
      </div>

      {/* Right Zone (65% on desktop when expanded) */}
      <AnimatePresence initial={false}>
        {isExpanded && expandedContent && (
          <motion.div
            key="expanded-zone"
            id={controlsId}
            role="region"
            aria-label={`${label} details`}
            initial={{ opacity: 0, x: 8 }}
            animate={{
              opacity: 1,
              x: 0,
              transition: { duration: 0.2, delay: 0.06, ease: [0.2, 0.8, 0.2, 1] },
            }}
            exit={{
              opacity: 0,
              x: 6,
              transition: { duration: 0.12, ease: [0.2, 0.8, 0.2, 1] },
            }}
            className="relative flex-1 min-w-0 lg:pl-5 overflow-y-auto overflow-x-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {expandedContent}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
};
