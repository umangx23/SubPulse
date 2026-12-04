import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  id,
  className = '',
  ...props
}) => {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-xs font-medium text-[var(--text-muted)]">
          {label}
        </label>
      )}
      <input
        id={id}
        className={`w-full h-10 px-3.5 rounded-[var(--radius-md)] bg-[var(--surface-3)] border text-sm text-[var(--text)] placeholder:text-[var(--text-faint)] transition-all duration-[var(--duration-fast)] focus:outline-none focus:border-[var(--primary)] focus:shadow-[var(--ring)] disabled:opacity-45 ${
          error ? 'border-[var(--danger)]' : 'border-[var(--border)]'
        } ${className}`}
        {...props}
      />
      {error && (
        <span role="alert" className="text-xs text-[var(--danger)]">
          {error}
        </span>
      )}
    </div>
  );
};
