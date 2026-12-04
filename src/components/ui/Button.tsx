import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'icon';
export type ButtonSize = 'md' | 'sm';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  type = 'button',
  ...props
}) => {
  const heightClass =
    variant === 'icon'
      ? size === 'sm'
        ? 'w-9 h-9'
        : 'w-10 h-10'
      : size === 'sm'
      ? 'h-9 px-3 text-xs'
      : 'h-10 px-4 text-sm';

  const variantClasses: Record<ButtonVariant, string> = {
    primary:
      'text-[var(--primary-fg)] shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)]',
    secondary:
      'bg-[var(--surface-3)] text-[var(--text)] border border-[var(--border)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-2)]',
    ghost:
      'bg-transparent text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)]',
    danger:
      'bg-[var(--danger-soft)] text-[var(--danger)] border border-transparent hover:border-[var(--danger)]/30',
    icon:
      'bg-[var(--surface-1)] text-[var(--text)] border border-[var(--border)] hover:bg-[var(--surface-2)] hover:border-[var(--border-strong)]',
  };

  const primaryStyle =
    variant === 'primary'
      ? {
          background: 'linear-gradient(135deg, var(--primary), var(--primary-strong))',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.22), var(--shadow-sm)',
        }
      : undefined;

  return (
    <button
      type={type}
      style={primaryStyle}
      className={`inline-flex items-center justify-center gap-2 rounded-[var(--radius-md)] font-medium transition-all duration-[var(--duration-fast)] ease-[var(--ease)] active:scale-[0.98] focus-visible:outline-none focus-visible:shadow-[var(--ring)] disabled:opacity-45 disabled:pointer-events-none whitespace-nowrap ${heightClass} ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
