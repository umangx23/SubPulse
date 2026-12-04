import React from 'react';

interface SkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = 'h-4 w-full' }) => {
  return (
    <div
      aria-hidden="true"
      className={`rounded-[var(--radius-sm)] animate-pulse bg-[var(--surface-3)] ${className}`}
    />
  );
};
