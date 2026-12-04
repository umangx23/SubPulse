import React from 'react';
import { motion } from 'motion/react';
import {
  BarChart3,
  Bell,
  Cloud,
  CreditCard,
  HardDrive,
  Home,
  Plus,
  Settings,
  Users,
  Wallet,
} from 'lucide-react';
import { SPRING_SNAPPY, triggerHaptic } from '../../lib/haptics';
import { AppSettings, AppView, SyncStatus } from '../../types/subpulse';
import { PWAInstallButton } from '../PWAInstallButton';

interface SidebarProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  onAddNew: () => void;
  onOpenSignIn: () => void;
  settings: AppSettings;
  isGuestMode: boolean;
  syncStatus: SyncStatus;
  unreadAlertsCount: number;
}

const NAV_ITEMS: Array<{ id: AppView; label: string; icon: React.FC<{ size?: number; strokeWidth?: number }> }> = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'subscriptions', label: 'Plans', icon: CreditCard },
  { id: 'analytics', label: 'Insights', icon: BarChart3 },
  { id: 'household', label: 'Household', icon: Users },
  { id: 'notifications', label: 'Alerts', icon: Bell },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onNavigate,
  onAddNew,
  onOpenSignIn,
  settings,
  isGuestMode,
  syncStatus,
  unreadAlertsCount,
}) => {
  const isNavActive = (id: AppView) => {
    if (id === 'subscriptions' && (currentView === 'detail' || currentView === 'edit')) return true;
    if (id === 'analytics' && currentView === 'savings') return true;
    return currentView === id;
  };

  return (
    <aside
      className="hidden md:flex w-[264px] shrink-0 sticky top-0 h-[100dvh] flex-col justify-between p-5 border-r border-[var(--border)] bg-[var(--surface-1)]"
      style={{
        backgroundImage:
          'linear-gradient(180deg, color-mix(in oklab, var(--primary) 4%, transparent) 0%, transparent 45%)',
      }}
    >
      <div className="flex flex-col gap-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => {
            triggerHaptic(8);
            onNavigate('dashboard');
          }}
          className="flex items-center gap-3 text-left px-1.5 py-1 rounded-[var(--radius-md)] hover:bg-[var(--surface-2)] transition-colors"
        >
          <div
            className="w-9 h-9 rounded-[var(--radius-md)] flex items-center justify-center text-[var(--primary-fg)] shrink-0 shadow-[var(--shadow-sm)]"
            style={{
              background: 'linear-gradient(135deg, var(--primary), var(--primary-strong))',
            }}
          >
            <Wallet size={18} strokeWidth={1.75} aria-hidden="true" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[15px] font-semibold tracking-[-0.01em] text-[var(--text)] leading-tight truncate">
              SubPulse
            </span>
            <span className="text-xs text-[var(--text-muted)] truncate">
              {settings.workspaceName} · {settings.currency}
            </span>
          </div>
        </button>

        {/* Primary Nav */}
        <nav aria-label="Primary navigation" className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item.id);
            const Icon = item.icon;
            return (
              <motion.button
                key={item.id}
                type="button"
                whileTap={{ scale: 0.98 }}
                transition={SPRING_SNAPPY}
                onClick={() => {
                  triggerHaptic(8);
                  onNavigate(item.id);
                }}
                aria-current={active ? 'page' : undefined}
                className={`relative flex items-center justify-between gap-3 h-10 px-3 rounded-[var(--radius-md)] text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[var(--primary-soft)] text-[var(--text)]'
                    : 'text-[var(--text-muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="sidebar-active-bar"
                    transition={SPRING_SNAPPY}
                    className="absolute left-1.5 top-2 bottom-2 w-[2px] rounded-full bg-[var(--primary)]"
                  />
                )}
                <span className="flex items-center gap-3 min-w-0 pl-1">
                  <Icon
                    size={18}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span className={active ? 'text-[var(--text)]' : ''}>{item.label}</span>
                </span>
                {item.id === 'notifications' && unreadAlertsCount > 0 && (
                  <span
                    className="px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums"
                    style={{ backgroundColor: 'var(--danger-soft)', color: 'var(--danger)' }}
                  >
                    {unreadAlertsCount}
                  </span>
                )}
              </motion.button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Compact Account/Sync + Primary CTA */}
      <div className="flex flex-col gap-3">
        <PWAInstallButton />

        <div className="w-full rounded-[var(--radius-md)] bg-[var(--surface-2)] border border-[var(--border)] px-3 py-2.5 flex items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => (isGuestMode ? onOpenSignIn() : onNavigate('settings'))}
            className="flex items-center gap-2.5 min-w-0 flex-1 text-left"
          >
            <div
              className="relative w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold shrink-0"
              style={{
                backgroundColor: isGuestMode ? 'var(--surface-3)' : 'var(--primary-soft)',
                color: isGuestMode ? 'var(--text-muted)' : 'var(--primary)',
              }}
            >
              {isGuestMode ? (
                <HardDrive size={15} strokeWidth={1.75} aria-hidden="true" />
              ) : (
                settings.userInitials
              )}
              {(syncStatus === 'pending' || syncStatus === 'error' || isGuestMode) && (
                <span
                  className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-[var(--surface-2)]"
                  style={{ backgroundColor: syncStatus === 'error' ? 'var(--danger)' : 'var(--warning)' }}
                  title={isGuestMode ? 'Unsynced local data' : 'Pending sync'}
                />
              )}
            </div>
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-xs font-medium text-[var(--text)] truncate">
                {isGuestMode ? 'Guest Mode' : settings.userName}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)] truncate">
                <Cloud size={11} strokeWidth={1.75} aria-hidden="true" />
                <span>
                  {isGuestMode
                    ? 'Local only'
                    : syncStatus === 'syncing'
                    ? 'Syncing…'
                    : syncStatus === 'error'
                    ? 'Sync error'
                    : 'Cloud synced'}
                </span>
              </span>
            </div>
          </button>
          {isGuestMode && (
            <button
              type="button"
              onClick={onOpenSignIn}
              className="text-[11px] font-semibold text-[var(--primary)] hover:underline shrink-0 whitespace-nowrap"
            >
              Back up now
            </button>
          )}
        </div>

        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          transition={SPRING_SNAPPY}
          onClick={() => {
            triggerHaptic(10);
            onAddNew();
          }}
          className="w-full h-10 px-4 rounded-[var(--radius-md)] text-[var(--primary-fg)] text-sm font-medium inline-flex items-center justify-center gap-2 shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)] transition-shadow"
          style={{
            background: 'linear-gradient(135deg, var(--primary), var(--primary-strong))',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.22), var(--shadow-sm)',
          }}
        >
          <Plus size={18} strokeWidth={1.75} aria-hidden="true" />
          <span>Add subscription</span>
        </motion.button>
      </div>
    </aside>
  );
};
