import React, { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, RefreshCw } from 'lucide-react';
import {
  formatMoney,
  formatMonthDay,
  formatRelativeDays,
  getConvertedMonthlyShare,
  getMonthlyShare,
  getUserSharePrice,
} from '../../lib/formatters';
import { CurrencyCode, Subscription } from '../../types/subpulse';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

interface RenewalRowProps {
  subscription: Subscription;
  effectiveDate: string;
  daysUntilNext: number;
  daysSinceLast: number | null;
  todayIso: string;
  dateLocale: string;
  currency: CurrencyCode;
  onSelect: (id: string) => void;
  onConvertTrial?: (id: string) => void;
  onTogglePause?: (id: string) => void;
  onCancelPlan?: (id: string) => void;
}

const BRAND_DOMAINS: Record<string, string> = {
  netflix: 'netflix.com',
  spotify: 'spotify.com',
  icloud: 'icloud.com',
  apple: 'apple.com',
  youtube: 'youtube.com',
  chatgpt: 'openai.com',
  openai: 'openai.com',
  claude: 'claude.ai',
  figma: 'figma.com',
  linear: 'linear.app',
  canva: 'canva.com',
  google: 'one.google.com',
  amazon: 'amazon.in',
  prime: 'primevideo.com',
  jiohotstar: 'hotstar.com',
  hotstar: 'hotstar.com',
  notion: 'notion.so',
  '1password': '1password.com',
  backblaze: 'backblaze.com',
};

export function resolveBrandDomain(sub: Subscription): string | null {
  try {
    if (sub.manageUrl && sub.manageUrl.startsWith('http') && sub.manageUrl !== 'https://') {
      const host = new URL(sub.manageUrl).hostname.replace(/^www\./, '');
      if (host) return host;
    }
  } catch {
    // ignore invalid URL
  }
  const lower = sub.name.toLowerCase();
  for (const [key, domain] of Object.entries(BRAND_DOMAINS)) {
    if (lower.includes(key)) return domain;
  }
  return null;
}

export function monogramGradient(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) % 360;
  }
  const h1 = hash;
  const h2 = (hash + 42) % 360;
  return `linear-gradient(135deg, hsla(${h1}, 70%, 55%, 0.24), hsla(${h2}, 70%, 45%, 0.14))`;
}

export const RenewalRow: React.FC<RenewalRowProps> = ({
  subscription,
  effectiveDate,
  daysUntilNext,
  daysSinceLast,
  todayIso,
  dateLocale,
  currency: workspaceCurrency,
  onSelect,
  onConvertTrial,
  onTogglePause,
  onCancelPlan,
}) => {
  const [logoFailed, setLogoFailed] = useState(false);

  const isTrial = subscription.status === 'trial';
  const isOverdueTrial = isTrial && daysUntilNext < 0;
  const isPaymentFailed = Boolean(subscription.paymentFailed);
  const isTrueOverdue = isOverdueTrial || isPaymentFailed;
  const isDueSoon = !isTrueOverdue && daysUntilNext >= 0 && daysUntilNext <= 3;
  const isJustRenewed =
    !isTrueOverdue && subscription.status === 'active' && daysSinceLast !== null && daysSinceLast <= 3;
  const isForeignCurrency = subscription.currency !== workspaceCurrency;

  const domain = useMemo(() => resolveBrandDomain(subscription), [subscription]);
  const logoSrc = domain && !logoFailed ? `https://www.google.com/s2/favicons?domain=${domain}&sz=64` : null;

  const leftBarColor = isTrueOverdue
    ? 'var(--danger)'
    : isDueSoon
    ? 'var(--warning)'
    : null;

  const nativeShare = getUserSharePrice(subscription);
  const convertedMonthly = getConvertedMonthlyShare(subscription, workspaceCurrency);

  const statusBadge = () => {
    if (isPaymentFailed) {
      return (
        <Badge tone="danger" icon={<AlertCircle size={12} strokeWidth={1.75} aria-hidden="true" />}>
          Payment failed
        </Badge>
      );
    }
    if (isOverdueTrial) {
      return (
        <Badge tone="danger" icon={<AlertCircle size={12} strokeWidth={1.75} aria-hidden="true" />}>
          Overdue trial · ended {formatRelativeDays(daysUntilNext)}
        </Badge>
      );
    }
    if (isTrial) {
      return (
        <Badge tone="info" icon={<Clock size={12} strokeWidth={1.75} aria-hidden="true" />}>
          {daysUntilNext === 0
            ? 'Trial · ends today'
            : daysUntilNext === 1
            ? 'Trial · ends tomorrow'
            : `Trial · ends ${formatRelativeDays(daysUntilNext)}`}
        </Badge>
      );
    }
    if (isDueSoon) {
      return (
        <Badge tone="warning" icon={<Clock size={12} strokeWidth={1.75} aria-hidden="true" />}>
          {daysUntilNext === 0 ? 'Due today' : daysUntilNext === 1 ? 'Due tomorrow' : `Due in ${daysUntilNext} days`}
        </Badge>
      );
    }
    if (isJustRenewed) {
      return (
        <Badge tone="success" icon={<CheckCircle2 size={12} strokeWidth={1.75} aria-hidden="true" />}>
          Just renewed
        </Badge>
      );
    }
    return (
      <Badge tone="neutral" icon={<RefreshCw size={11} strokeWidth={1.75} aria-hidden="true" />}>
        Auto-renews
      </Badge>
    );
  };

  return (
    <div className="group relative overflow-hidden flex flex-col gap-3 pl-5 pr-4 py-3.5 hover:bg-[var(--surface-2)] transition-colors duration-[var(--duration-fast)]">
      {leftBarColor && (
        <span
          aria-hidden="true"
          className="absolute left-1.5 top-2.5 bottom-2.5 w-[3px] rounded-full"
          style={{ backgroundColor: leftBarColor }}
        />
      )}

      <button
        type="button"
        onClick={() => onSelect(subscription.id)}
        className="w-full text-left flex items-center justify-between gap-3 focus-visible:outline-none focus-visible:shadow-[var(--ring)] rounded-[var(--radius-sm)]"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div
            className="w-11 h-11 rounded-[var(--radius-md)] border border-[var(--border)] flex items-center justify-center shrink-0 overflow-hidden text-sm font-semibold text-[var(--text)]"
            style={{ background: monogramGradient(subscription.name) }}
          >
            {logoSrc ? (
              <img
                src={logoSrc}
                alt=""
                className="w-6 h-6 rounded-[4px] object-contain"
                loading="lazy"
                onLoad={(e) => {
                  if (e.currentTarget.naturalWidth < 24) {
                    setLogoFailed(true);
                  }
                }}
                onError={() => setLogoFailed(true)}
              />
            ) : (
              <span>{subscription.initials}</span>
            )}
          </div>

          <div className="flex flex-col gap-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span className="text-sm font-medium text-[var(--text)] truncate" title={subscription.name}>
                {subscription.name}
              </span>
              {statusBadge()}
            </div>
            <p className="text-xs text-[var(--text-muted)] truncate">
              {isOverdueTrial
                ? `Ended ${formatMonthDay(effectiveDate, todayIso, dateLocale)}`
                : `Due ${formatMonthDay(effectiveDate, todayIso, dateLocale)} · ${formatRelativeDays(daysUntilNext)}`}
              {subscription.isShared
                ? ` · Split ${subscription.splitCount} ways`
                : subscription.paymentMethod
                ? ` · ${subscription.paymentMethod}`
                : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-end gap-0.5 shrink-0">
          {isTrial ? (
            <>
              <span className="text-xs font-medium text-[var(--text-muted)] tabular-nums">
                Then {formatMoney(convertedMonthly, workspaceCurrency)}/mo
              </span>
              {isForeignCurrency && (
                <span className="text-[11px] text-[var(--text-faint)] tabular-nums">
                  {formatMoney(nativeShare, subscription.currency)} native
                </span>
              )}
            </>
          ) : (
            <>
              <span className="text-sm font-semibold text-[var(--text)] tabular-nums">
                {formatMoney(nativeShare, subscription.currency)}
              </span>
              <span className="text-[11px] text-[var(--text-muted)] tabular-nums">
                {isForeignCurrency
                  ? `≈ ${formatMoney(convertedMonthly, workspaceCurrency)}/mo`
                  : subscription.cycle === 'yearly'
                  ? `${formatMoney(getMonthlyShare(subscription), subscription.currency)}/mo eq.`
                  : `/${subscription.cycle.replace('ly', '')}`}
              </span>
            </>
          )}
        </div>
      </button>

      {isTrial && (
        <div className="flex flex-wrap items-center gap-2 pl-[58px]">
          <Button size="sm" variant="primary" onClick={() => onConvertTrial?.(subscription.id)}>
            <CheckCircle2 size={14} strokeWidth={1.75} aria-hidden="true" />
            <span>Keep</span>
          </Button>
          {isOverdueTrial && onTogglePause && (
            <Button size="sm" variant="secondary" onClick={() => onTogglePause(subscription.id)}>
              Pause
            </Button>
          )}
          <Button size="sm" variant="danger" onClick={() => onCancelPlan?.(subscription.id)}>
            Cancel before charge
          </Button>
        </div>
      )}
    </div>
  );
};
