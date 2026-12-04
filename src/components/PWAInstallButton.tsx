import React, { useState } from 'react';
import { Bell, Download, PlusSquare, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={
          compact
            ? 'inline-flex items-center gap-1.5 h-10 px-3 rounded-[var(--radius-md)] bg-[var(--surface-2)] text-[var(--primary)] border border-[var(--border)] text-xs font-medium whitespace-nowrap shrink-0 hover:border-[var(--border-strong)] transition-colors'
            : 'w-full inline-flex items-center justify-center gap-2 h-10 px-4 rounded-[var(--radius-md)] bg-[var(--surface-2)] text-[var(--primary)] border border-[var(--border)] text-xs font-medium whitespace-nowrap shrink-0 hover:border-[var(--border-strong)] transition-colors'
        }
      >
        <Download size={16} strokeWidth={1.75} aria-hidden="true" />
        <span>Install app</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={
            compact
              ? 'inline-flex items-center gap-1.5 h-10 px-3 rounded-[var(--radius-md)] bg-[var(--surface-2)] text-[var(--primary)] border border-[var(--border)] text-xs font-medium whitespace-nowrap shrink-0'
              : 'w-full inline-flex items-center justify-center gap-2 h-10 px-4 rounded-[var(--radius-md)] bg-[var(--surface-2)] text-[var(--primary)] border border-[var(--border)] text-xs font-medium whitespace-nowrap shrink-0'
          }
        >
          <Share size={16} strokeWidth={1.75} aria-hidden="true" />
          <span>Add to Home Screen</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-[var(--z-modal)] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-t-[var(--radius-2xl)] sm:rounded-[var(--radius-xl)] bg-[var(--surface-1)] border border-[var(--border-strong)] p-6 pb-[calc(24px+env(safe-area-inset-bottom))] shadow-[var(--shadow-md)] flex flex-col gap-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-[var(--text)]">
                  Install on iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install guide"
                  className="w-9 h-9 rounded-full inline-flex items-center justify-center text-[var(--text-muted)] hover:bg-[var(--surface-2)]"
                >
                  <X size={18} strokeWidth={1.75} />
                </button>
              </div>
              <ol className="flex flex-col gap-3 text-sm text-[var(--text)]">
                <li className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0">
                    <Share size={15} strokeWidth={1.75} />
                  </span>
                  <span>Tap the Share button in Safari&apos;s bottom bar.</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0">
                    <PlusSquare size={15} strokeWidth={1.75} />
                  </span>
                  <span>Scroll down and choose &quot;Add to Home Screen&quot;.</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0">
                    <Bell size={15} strokeWidth={1.75} />
                  </span>
                  <span>Open SubPulse from Home Screen for offline sync &amp; push.</span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full h-10 rounded-[var(--radius-md)] text-[var(--primary-fg)] text-sm font-medium"
                style={{
                  background: 'linear-gradient(135deg, var(--primary), var(--primary-strong))',
                }}
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
