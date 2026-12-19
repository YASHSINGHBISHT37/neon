/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Download, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

export function PWAInstallButton({ compact = false, showFallbackGuide = false }) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [guideOpen, setGuideOpen] = useState(false);

  useEffect(() => {
    if (!guideOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setGuideOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [guideOpen]);

  // Hide automatically when already running as an installed standalone app
  if (isInstalled) {
    return null;
  }

  // Only show in navbar when natively installable or on iOS (or when fallback guide is explicitly requested, e.g. Footer)
  if (!isInstallable && !isIOS && !showFallbackGuide) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setGuideOpen(true);
  };

  const buttonLabel = isIOS ? 'Add to Home Screen' : 'Install App';

  return (
    <>
      {compact ? (
        <button
          type="button"
          onClick={handleClick}
          aria-label={buttonLabel}
          title={buttonLabel}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--t-accent-soft)] text-[var(--t-accent)] transition-transform active:scale-[0.94]"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : showFallbackGuide && !isInstallable && !isIOS ? (
        <button
          type="button"
          onClick={handleClick}
          className="inline-flex items-center gap-1.5 transition-colors duration-150 hover:text-[var(--t-masthead)]"
        >
          <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Install App</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          aria-label={buttonLabel}
          title={buttonLabel}
          className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[var(--t-accent-soft)] px-3 text-[12px] font-semibold text-[var(--t-accent)] whitespace-nowrap transition-colors hover:bg-[var(--t-accent)] hover:text-[var(--t-accent-text)] active:scale-[0.97]"
        >
          <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Install</span>
        </button>
      )}

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {guideOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                role="dialog"
                aria-modal="true"
                aria-label="Install IPU Result App"
                onClick={() => setGuideOpen(false)}
                className="fixed inset-0 z-[80] flex items-end justify-center bg-black/45 p-3 backdrop-blur-md sm:items-center sm:p-4"
              >
                <motion.div
                  initial={{ opacity: 0, y: 24, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 16, scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  onClick={(e) => e.stopPropagation()}
                  data-lenis-prevent
                  className="ios-liquid-glass w-full max-w-sm rounded-[28px] p-6"
                >
                  <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[var(--t-border-strong)] sm:hidden" />

                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img
                        src="/pwa-192x192.png"
                        alt="IPU Result app icon"
                        width="44"
                        height="44"
                        className="h-11 w-11 rounded-[12px] shadow-sm"
                      />
                      <div>
                        <h3 className="font-display text-[17px] font-bold tracking-[-0.02em] text-[var(--t-masthead)]">
                          Install IPU Result
                        </h3>
                        <p className="text-[12px] text-[var(--t-text-muted)]">
                          Full-screen app with offline results
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setGuideOpen(false)}
                      aria-label="Close install instructions"
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--t-surface-alt)] text-[var(--t-text-secondary)] transition-colors hover:text-[var(--t-masthead)]"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  {isIOS ? (
                    <ol className="mt-5 space-y-3 text-[13.5px] leading-snug text-[var(--t-text-secondary)]">
                      <li className="flex items-start gap-3 rounded-[14px] bg-[var(--t-surface)] px-3.5 py-2.5">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--t-accent-soft)] text-[var(--t-accent)]">
                          <Share className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <span>
                          Tap the <strong className="font-semibold text-[var(--t-masthead)]">Share</strong> button in the Safari toolbar.
                        </span>
                      </li>
                      <li className="flex items-start gap-3 rounded-[14px] bg-[var(--t-surface)] px-3.5 py-2.5">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--t-accent-soft)] text-[var(--t-accent)]">
                          <PlusSquare className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <span>
                          Scroll down and tap <strong className="font-semibold text-[var(--t-masthead)]">Add to Home Screen</strong>.
                        </span>
                      </li>
                      <li className="flex items-start gap-3 rounded-[14px] bg-[var(--t-surface)] px-3.5 py-2.5">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--t-accent-soft)] font-mono text-[11px] font-bold text-[var(--t-accent)]">
                          3
                        </span>
                        <span>
                          Tap <strong className="font-semibold text-[var(--t-masthead)]">Add</strong> in the top right to launch without browser bars.
                        </span>
                      </li>
                    </ol>
                  ) : (
                    <div className="mt-5 space-y-2.5 text-[13px] leading-relaxed text-[var(--t-text-secondary)]">
                      <div className="rounded-[14px] bg-[var(--t-surface)] px-3.5 py-2.5">
                        <p className="font-semibold text-[var(--t-masthead)]">iPhone / iPad (Safari)</p>
                        <p className="mt-0.5 text-[12.5px]">
                          Open this link in Safari, tap <strong>Share</strong>, then tap <strong>Add to Home Screen</strong>.
                        </p>
                      </div>
                      <div className="rounded-[14px] bg-[var(--t-surface)] px-3.5 py-2.5">
                        <p className="font-semibold text-[var(--t-masthead)]">Android / Desktop (Chrome or Edge)</p>
                        <p className="mt-0.5 text-[12.5px]">
                          Open the browser menu or address bar install icon and select <strong>Install app</strong>.
                        </p>
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setGuideOpen(false)}
                    className="pro-btn-primary mt-5 h-10 w-full text-[13.5px] font-semibold"
                  >
                    Got it
                  </button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
