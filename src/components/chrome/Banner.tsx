import React from 'react';
import { CloudUpload, X } from 'lucide-react';

interface BannerProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss?: () => void;
  tone?: 'info' | 'warning' | 'danger';
}

export const Banner: React.FC<BannerProps> = ({
  title,
  description,
  actionLabel,
  onAction,
  onDismiss,
  tone = 'info',
}) => {
  const accentColor =
    tone === 'danger'
      ? 'var(--danger)'
      : tone === 'warning'
      ? 'var(--warning)'
      : 'var(--primary)';

  const iconBg =
    tone === 'danger'
      ? 'var(--danger-soft)'
      : tone === 'warning'
      ? 'var(--warning-soft)'
      : 'var(--primary-soft)';

  return (
    <section
      aria-label={title}
      className="relative overflow-hidden rounded-[var(--radius-lg)] bg-[var(--surface-1)] border border-[var(--border)] shadow-[var(--shadow-sm)] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      style={{ boxShadow: 'var(--shadow-sm), var(--sheen)' }}
    >
      <span
        className="absolute left-0 top-0 bottom-0 w-[3px]"
        style={{ backgroundColor: accentColor }}
        aria-hidden="true"
      />
      <div className="flex items-start sm:items-center gap-3 min-w-0 pl-1">
        <div
          className="w-8 h-8 rounded-[var(--radius-sm)] flex items-center justify-center shrink-0"
          style={{ backgroundColor: iconBg, color: accentColor }}
        >
          <CloudUpload size={18} strokeWidth={1.75} aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-0.5 min-w-0">
          <span className="text-sm font-medium text-[var(--text)] truncate">{title}</span>
          <span className="text-xs text-[var(--text-muted)]">{description}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
        {actionLabel && onAction && (
          <button
            type="button"
            onClick={onAction}
            className="min-h-[36px] px-3 rounded-[var(--radius-md)] text-xs font-medium text-[var(--primary)] hover:bg-[var(--primary-soft)] transition-colors whitespace-nowrap"
          >
            {actionLabel}
          </button>
        )}
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss banner"
            className="w-8 h-8 rounded-[var(--radius-sm)] inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors"
          >
            <X size={16} strokeWidth={1.75} aria-hidden="true" />
          </button>
        )}
      </div>
    </section>
  );
};
