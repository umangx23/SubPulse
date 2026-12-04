import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { SPRING_SNAPPY, triggerHaptic } from '../../lib/haptics';

interface ToastProps {
  message: string | null;
  onUndo?: (() => void) | null;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, onUndo, onDismiss }) => {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.96 }}
          transition={SPRING_SNAPPY}
          className="fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-md z-[var(--z-toast)]"
        >
          <div
            role="alert"
            aria-live="polite"
            className="rounded-[var(--radius-lg)] bg-[var(--surface-2)] text-[var(--text)] border border-[var(--border-strong)] px-4 py-3 flex items-center justify-between gap-3 shadow-[var(--shadow-md)] backdrop-blur-md"
          >
            <span className="text-sm font-medium truncate">{message}</span>
            <div className="flex items-center gap-2 shrink-0">
              {onUndo && (
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(10);
                    onUndo();
                  }}
                  className="px-2.5 py-1 rounded-[var(--radius-sm)] bg-[var(--primary-soft)] text-[var(--primary)] text-xs font-semibold hover:opacity-90 transition-opacity"
                >
                  Undo
                </button>
              )}
              <button
                type="button"
                onClick={onDismiss}
                aria-label="Dismiss message"
                className="w-7 h-7 rounded-[var(--radius-sm)] inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-3)] transition-colors"
              >
                <X size={16} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
