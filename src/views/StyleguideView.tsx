import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, CreditCard, Info, Plus, Sparkles, Wallet } from 'lucide-react';
import { Banner } from '../components/chrome/Banner';
import { TopBar } from '../components/chrome/TopBar';
import { BudgetBar } from '../components/dashboard/BudgetBar';
import { RenewalRow } from '../components/dashboard/RenewalRow';
import { StatCard } from '../components/dashboard/StatCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Input } from '../components/ui/Input';
import { Skeleton } from '../components/ui/Skeleton';
import { Toggle } from '../components/ui/Toggle';
import { formatMoney } from '../lib/formatters';
import { ACCENT_PRESETS, useTheme } from '../theme/ThemeProvider';
import { Subscription } from '../types/subpulse';

interface StyleguideViewProps {
  onBack: () => void;
  onShowToast: (msg: string) => void;
}

const SAMPLE_SUBS: Subscription[] = [
  {
    id: 'sg-1',
    name: 'Netflix Premium',
    initials: 'NF',
    avatarBg: '',
    category: 'Entertainment',
    price: 649,
    currency: 'INR',
    cycle: 'monthly',
    status: 'active',
    nextBillingDate: '2026-12-07',
    reminderDays: 3,
    startedOn: '2025-01-01',
    paymentMethod: 'HDFC ••4821',
    isShared: true,
    splitCount: 2,
    sharedMembers: ['You', 'Sam'],
    manageUrl: 'https://www.netflix.com/account',
    notes: '',
  },
  {
    id: 'sg-2',
    name: 'Canva Pro Lite',
    initials: 'CP',
    avatarBg: '',
    category: 'Productivity & AI',
    price: 499,
    currency: 'INR',
    cycle: 'monthly',
    status: 'trial',
    nextBillingDate: '2026-12-02',
    reminderDays: 1,
    startedOn: '2026-11-18',
    paymentMethod: 'UPI AutoPay',
    isShared: false,
    splitCount: 1,
    sharedMembers: ['You'],
    manageUrl: 'https://www.canva.com',
    notes: '',
  },
];

export const StyleguideView: React.FC<StyleguideViewProps> = ({ onBack, onShowToast }) => {
  const { resolvedTheme, accent, setTheme, setAccent } = useTheme();
  const [toggleOn, setToggleOn] = useState(true);
  const [inputVal, setInputVal] = useState(() => formatMoney(5000, 'INR'));

  return (
    <div className="flex flex-col flex-1">
      <TopBar
        title="Styleguide"
        subtitle="Token-based fintech design system · Light & Dark"
        statusChips={[
          { label: resolvedTheme === 'dark' ? 'Midnight (Dark)' : 'Porcelain (Light)', tone: 'success' },
          { label: `Accent: ${accent}` },
        ]}
        isDark={resolvedTheme === 'dark'}
        unreadAlertsCount={0}
        onToggleTheme={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
        onOpenNotifications={onBack}
      />

      <main className="max-w-[1440px] w-full mx-auto px-[clamp(16px,3vw,40px)] pb-14 flex flex-col gap-8">
        {/* Theme & Accent Switcher */}
        <section className="rounded-[var(--radius-xl)] bg-[var(--surface-1)] border border-[var(--border)] p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-base font-semibold text-[var(--text)]">Live Theme Preview</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Switch theme or accent preset to verify every token without layout shift.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5">
              {ACCENT_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setAccent(p.id)}
                  aria-label={`Accent ${p.label}`}
                  className={`w-8 h-8 rounded-full border flex items-center justify-center transition-transform active:scale-95 ${
                    accent === p.id ? 'border-[var(--text)] scale-110' : 'border-[var(--border)]'
                  }`}
                  style={{ backgroundColor: p.swatch }}
                />
              ))}
            </div>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
            >
              Toggle {resolvedTheme === 'dark' ? 'Light' : 'Dark'}
            </Button>
          </div>
        </section>

        {/* Buttons & Badges */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-[var(--radius-xl)] bg-[var(--surface-1)] border border-[var(--border)] p-6 flex flex-col gap-4">
            <h2 className="text-base font-semibold text-[var(--text)]">Buttons</h2>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary" onClick={() => onShowToast('Primary action clicked')}>
                <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
                <span>Primary</span>
              </Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger">Danger</Button>
              <Button variant="icon" aria-label="Icon button">
                <Sparkles size={16} strokeWidth={1.75} aria-hidden="true" />
              </Button>
              <Button variant="primary" disabled>
                Disabled
              </Button>
            </div>
          </div>

          <div className="rounded-[var(--radius-xl)] bg-[var(--surface-1)] border border-[var(--border)] p-6 flex flex-col gap-4">
            <h2 className="text-base font-semibold text-[var(--text)]">Badges</h2>
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge tone="danger" icon={<AlertCircle size={12} strokeWidth={1.75} />}>
                Overdue
              </Badge>
              <Badge tone="warning" icon={<Clock size={12} strokeWidth={1.75} />}>
                Due soon
              </Badge>
              <Badge tone="info" icon={<Info size={12} strokeWidth={1.75} />}>
                Trial
              </Badge>
              <Badge tone="success" icon={<CheckCircle2 size={12} strokeWidth={1.75} />}>
                Active
              </Badge>
              <Badge tone="neutral">Auto-renews</Badge>
            </div>
          </div>
        </section>

        {/* StatCard & BudgetBar */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <StatCard
            label="Committed monthly"
            value={formatMoney(2252.67, 'INR')}
            icon={<Wallet size={16} strokeWidth={1.75} aria-hidden="true" />}
            caption={`${formatMoney(27032.04, 'INR')} / yr eq.`}
          />
          <StatCard
            label="Monthly budget"
            value={formatMoney(2747.33, 'INR')}
            icon={<Sparkles size={16} strokeWidth={1.75} aria-hidden="true" />}
            caption={
              <BudgetBar
                committed={2252.67}
                trialsIfConverted={499}
                cap={5000}
                currency="INR"
              />
            }
          />
        </section>

        {/* RenewalRow & Banner */}
        <section className="flex flex-col gap-4">
          <Banner
            tone="info"
            title="Guest Mode · Local data"
            description="Slim banner with 3px accent bar and ghost CTA."
            actionLabel="Sign in & back up"
            onAction={() => onShowToast('Banner CTA clicked')}
          />
          <div className="rounded-[var(--radius-xl)] bg-[var(--surface-1)] border border-[var(--border)] divide-y divide-[var(--border)] overflow-hidden">
            <RenewalRow
              subscription={SAMPLE_SUBS[0]}
              effectiveDate={SAMPLE_SUBS[0].nextBillingDate}
              daysUntilNext={3}
              daysSinceLast={null}
              todayIso="2026-12-04"
              dateLocale="en-IN"
              currency="INR"
              onSelect={() => onShowToast('Selected Netflix Premium')}
            />
            <RenewalRow
              subscription={SAMPLE_SUBS[1]}
              effectiveDate={SAMPLE_SUBS[1].nextBillingDate}
              daysUntilNext={-2}
              daysSinceLast={null}
              todayIso="2026-12-04"
              dateLocale="en-IN"
              currency="INR"
              onSelect={() => onShowToast('Selected Canva Pro Lite')}
              onConvertTrial={() => onShowToast('Marked as converted')}
              onTogglePause={() => onShowToast('Paused')}
              onCancelPlan={() => onShowToast('Cancelled')}
            />
          </div>
        </section>

        {/* Inputs, Toggles, Skeletons & EmptyState */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="rounded-[var(--radius-xl)] bg-[var(--surface-1)] border border-[var(--border)] p-6 flex flex-col gap-4">
            <h2 className="text-base font-semibold text-[var(--text)]">Inputs &amp; Toggles</h2>
            <Input
              id="sg-input"
              label="Monthly cap"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
            />
            <Input
              id="sg-input-err"
              label="Error state"
              defaultValue="abc"
              error="Enter a valid amount"
            />
            <div className="flex items-center justify-between pt-1">
              <span className="text-sm text-[var(--text)]">Enable reminders</span>
              <Toggle checked={toggleOn} onChange={setToggleOn} label="Enable reminders" />
            </div>
          </div>

          <div className="rounded-[var(--radius-xl)] bg-[var(--surface-1)] border border-[var(--border)] p-6 flex flex-col gap-4">
            <h2 className="text-base font-semibold text-[var(--text)]">Skeletons</h2>
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>

          <EmptyState
            icon={<CreditCard size={24} strokeWidth={1.75} aria-hidden="true" />}
            title="Empty state"
            description="Soft gradient icon circle, concise copy, and a single primary CTA."
            actionLabel="Add plan"
            onAction={() => onShowToast('Add plan clicked')}
          />
        </section>
      </main>
    </div>
  );
};
