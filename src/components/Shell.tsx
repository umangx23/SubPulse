import React from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { BarChart3, CloudOff, CreditCard, Home, Plus, Settings } from 'lucide-react';
import { SPRING_SNAPPY, triggerHaptic } from '../lib/haptics';
import { AppSettings, AppView, SyncStatus } from '../types/subpulse';
import { Sidebar } from './chrome/Sidebar';
import { Toast } from './chrome/Toast';

interface ShellProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  onAddNew: () => void;
  onOpenSignIn: () => void;
  settings: AppSettings;
  isGuestMode: boolean;
  syncStatus: SyncStatus;
  unreadAlertsCount: number;
  isOffline: boolean;
  onRetryConnection: () => void;
  snackbarMessage: string | null;
  onUndo?: (() => void) | null;
  onDismissSnackbar: () => void;
  children: React.ReactNode;
}

const MOBILE_LEFT_TABS: Array<{ id: AppView; label: string; icon: React.FC<{ size?: number; strokeWidth?: number }> }> = [
  { id: 'dashboard', label: 'Home', icon: Home },
  { id: 'subscriptions', label: 'Plans', icon: CreditCard },
];

const MOBILE_RIGHT_TABS: Array<{ id: AppView; label: string; icon: React.FC<{ size?: number; strokeWidth?: number }> }> = [
  { id: 'analytics', label: 'Insights', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Shell: React.FC<ShellProps> = ({
  currentView,
  onNavigate,
  onAddNew,
  onOpenSignIn,
  settings,
  isGuestMode,
  syncStatus,
  unreadAlertsCount,
  isOffline,
  onRetryConnection,
  snackbarMessage,
  onUndo,
  onDismissSnackbar,
  children,
}) => {
  const isNavActive = (tabId: AppView) => {
    if (tabId === 'subscriptions' && (currentView === 'detail' || currentView === 'edit')) return true;
    if (tabId === 'analytics' && currentView === 'savings') return true;
    if (tabId === 'settings' && (currentView === 'household' || currentView === 'states' || currentView === 'styleguide')) {
      return true;
    }
    return currentView === tabId;
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-[100dvh] flex flex-col md:flex-row text-[var(--text)]">
        {/* Desktop Sidebar (>= 768px) */}
        <Sidebar
          currentView={currentView}
          onNavigate={onNavigate}
          onAddNew={onAddNew}
          onOpenSignIn={onOpenSignIn}
          settings={settings}
          isGuestMode={isGuestMode}
          syncStatus={syncStatus}
          unreadAlertsCount={unreadAlertsCount}
        />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 pb-24 md:pb-10">
          <AnimatePresence>
            {isOffline && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                role="status"
                className="px-[clamp(16px,3vw,40px)] py-2.5 flex items-center justify-between gap-3 overflow-hidden border-b border-[var(--border)]"
                style={{ backgroundColor: 'var(--warning-soft)', color: 'var(--warning)' }}
              >
                <div className="flex items-center gap-2 text-xs font-medium">
                  <CloudOff size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span>You&apos;re offline · Showing saved local data</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(8);
                    onRetryConnection();
                  }}
                  className="text-xs font-semibold underline min-h-[32px] px-2"
                >
                  Retry
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="w-full max-w-[1440px] mx-auto flex-1 flex flex-col">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentView}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
                className="flex-1 flex flex-col"
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Toast / Undo Snackbar */}
        <Toast message={snackbarMessage} onUndo={onUndo} onDismiss={onDismissSnackbar} />

        {/* Mobile Bottom Tab Bar (< 768px) with Center Floating + Button */}
        <nav
          aria-label="Primary navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-[var(--z-sticky)] border-t border-[var(--border)] pb-[env(safe-area-inset-bottom)]"
          style={{
            backgroundColor: 'var(--glass-bg)',
            backdropFilter: 'blur(var(--blur-chrome))',
          }}
        >
          <div className="max-w-md mx-auto grid grid-cols-5 items-center h-16 px-2">
            {MOBILE_LEFT_TABS.map((tab) => {
              const active = isNavActive(tab.id);
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    triggerHaptic(8);
                    onNavigate(tab.id);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors ${
                    active ? 'text-[var(--primary)]' : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
                  <span className="text-[11px] font-medium">{tab.label}</span>
                </button>
              );
            })}

            {/* Center Floating + Button */}
            <div className="flex items-center justify-center">
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                transition={SPRING_SNAPPY}
                onClick={() => {
                  triggerHaptic(12);
                  onAddNew();
                }}
                aria-label="Add subscription"
                className="w-12 h-12 -mt-5 rounded-full text-[var(--primary-fg)] inline-flex items-center justify-center shadow-[var(--shadow-md)]"
                style={{
                  background: 'linear-gradient(135deg, var(--primary), var(--primary-strong))',
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.25), var(--shadow-md)',
                }}
              >
                <Plus size={22} strokeWidth={2} aria-hidden="true" />
              </motion.button>
            </div>

            {MOBILE_RIGHT_TABS.map((tab) => {
              const active = isNavActive(tab.id);
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    triggerHaptic(8);
                    onNavigate(tab.id);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors ${
                    active ? 'text-[var(--primary)]' : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
                  <span className="text-[11px] font-medium">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </MotionConfig>
  );
};
