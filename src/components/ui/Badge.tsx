import React from 'react';

export type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

interface BadgeProps {
  tone?: BadgeTone;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

const TONE_STYLES: Record<BadgeTone, React.CSSProperties> = {
  neutral: { backgroundColor: 'var(--surface-3)', color: 'var(--text-muted)' },
  success: { backgroundColor: 'var(--success-soft)', color: 'var(--success)' },
  warning: { backgroundColor: 'var(--warning-soft)', color: 'var(--warning)' },
  danger: { backgroundColor: 'var(--danger-soft)', color: 'var(--danger)' },
  info: { backgroundColor: 'var(--info-soft)', color: 'var(--info)' },
};

export const Badge: React.FC<BadgeProps> = ({
  tone = 'neutral',
  icon,
  children,
  className = '',
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium leading-none max-w-full min-w-0 shrink-0 ${className}`}
      style={TONE_STYLES[tone]}
    >
      {icon && <span className="shrink-0 inline-flex">{icon}</span>}
      <span className="truncate">{children}</span>
    </span>
  );
};
