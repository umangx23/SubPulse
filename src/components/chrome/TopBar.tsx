import React, { useEffect, useState } from 'react';
import { Bell, Download, Moon, Sun } from 'lucide-react';

interface TopBarProps {
  title: string;
  subtitle?: string;
  statusChips?: Array<{ label: string; tone?: 'neutral' | 'success' | 'warning' | 'danger' }>;
  isDark: boolean;
  unreadAlertsCount: number;
  onToggleTheme: () => void;
  onOpenNotifications: () => void;
  onExport?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  title,
  subtitle,
  statusChips,
  isDark,
  unreadAlertsCount,
  onToggleTheme,
  onOpenNotifications,
  onExport,
}) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-[var(--z-sticky)] transition-colors ${
        scrolled ? 'border-b border-[var(--border)]' : 'border-b border-transparent'
      }`}
      style={{
        backgroundColor: scrolled ? 'var(--glass-bg)' : 'transparent',
        backdropFilter: scrolled ? 'blur(var(--blur-chrome))' : 'none',
      }}
    >
      <div className="max-w-[1440px] mx-auto px-[clamp(16px,3vw,40px)] pt-6 md:pt-8 pb-4 flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[26px] md:text-[30px] leading-[34px] md:leading-[36px] font-semibold tracking-[-0.02em] text-[var(--text)] truncate">
              {title}
            </h1>
            {statusChips && statusChips.length > 0 && (
              <div className="hidden sm:flex items-center gap-1.5">
                {statusChips.map((chip) => {
                  const style =
                    chip.tone === 'success'
                      ? { backgroundColor: 'var(--success-soft)', color: 'var(--success)' }
                      : chip.tone === 'warning'
                      ? { backgroundColor: 'var(--warning-soft)', color: 'var(--warning)' }
                      : chip.tone === 'danger'
                      ? { backgroundColor: 'var(--danger-soft)', color: 'var(--danger)' }
                      : { backgroundColor: 'var(--surface-3)', color: 'var(--text-muted)' };
                  return (
                    <span
                      key={chip.label}
                      className="px-2.5 py-0.5 rounded-full text-xs font-medium"
                      style={style}
                    >
                      {chip.label}
                    </span>
                  );
                })}
              </div>
            )}
          </div>
          {subtitle && (
            <p className="text-xs md:text-sm text-[var(--text-muted)] truncate">{subtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onExport && (
            <button
              type="button"
              onClick={onExport}
              className="hidden sm:inline-flex items-center gap-1.5 h-10 px-3 rounded-[var(--radius-md)] text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors"
            >
              <Download size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>Export</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="w-10 h-10 rounded-[var(--radius-md)] bg-[var(--surface-1)] border border-[var(--border)] text-[var(--text)] inline-flex items-center justify-center hover:bg-[var(--surface-2)] transition-colors"
          >
            {isDark ? (
              <Sun size={18} strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Moon size={18} strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label={`Notifications, ${unreadAlertsCount} unread`}
            className="relative w-10 h-10 rounded-[var(--radius-md)] bg-[var(--surface-1)] border border-[var(--border)] text-[var(--text)] inline-flex items-center justify-center hover:bg-[var(--surface-2)] transition-colors"
          >
            <Bell size={18} strokeWidth={1.75} aria-hidden="true" />
            {unreadAlertsCount > 0 && (
              <span
                className="absolute top-2 right-2 w-2 h-2 rounded-full ring-2 ring-[var(--surface-1)]"
                style={{ backgroundColor: 'var(--danger)' }}
              />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
