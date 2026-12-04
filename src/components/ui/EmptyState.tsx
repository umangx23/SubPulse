import React from 'react';
import { Button } from './Button';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondaryAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondaryAction,
}) => {
  return (
    <div
      className="rounded-[var(--radius-xl)] bg-[var(--surface-1)] border border-[var(--border)] p-8 flex flex-col items-center text-center gap-4"
      style={{ boxShadow: 'var(--shadow-sm), var(--sheen)' }}
    >
      <div
        className="w-14 h-14 rounded-full flex items-center justify-center text-[var(--primary)]"
        style={{
          background:
            'linear-gradient(135deg, var(--primary-soft), color-mix(in oklab, var(--primary) 5%, transparent))',
        }}
      >
        {icon}
      </div>
      <div className="flex flex-col gap-1 max-w-sm">
        <h3 className="text-base font-semibold text-[var(--text)]">{title}</h3>
        <p className="text-sm text-[var(--text-muted)]">{description}</p>
      </div>
      {(actionLabel || secondaryLabel) && (
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          {actionLabel && onAction && (
            <Button variant="primary" onClick={onAction}>
              {actionLabel}
            </Button>
          )}
          {secondaryLabel && onSecondaryAction && (
            <Button variant="secondary" onClick={onSecondaryAction}>
              {secondaryLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
};
