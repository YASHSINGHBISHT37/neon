/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { HelpCircle, X } from 'lucide-react';

export function PasswordHelpButton() {
  const [helpHover, setHelpHover] = useState(false);
  const [helpPinned, setHelpPinned] = useState(false);
  const [helpPos, setHelpPos] = useState({
    top: 0,
    left: 0,
    width: 316,
    placeAbove: true,
  });
  const btnRef = useRef(null);
  const popRef = useRef(null);
  const closeTimerRef = useRef(null);

  const helpOpen = helpHover || helpPinned;

  const updatePosition = useCallback(() => {
    const btn = btnRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const popWidth = Math.min(316, window.innerWidth - 24);
    const placeAbove = rect.top > 205 + 72;
    const left = Math.max(
      12,
      Math.min(rect.right - popWidth, window.innerWidth - popWidth - 12)
    );
    const top = placeAbove ? rect.top - 10 : rect.bottom + 10;
    setHelpPos({ top, left, width: popWidth, placeAbove });
  }, []);

  useEffect(() => {
    if (!helpOpen) return;
    updatePosition();
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('resize', updatePosition);
    return () => {
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [helpOpen, updatePosition]);

  useEffect(() => {
    if (!helpPinned) return;
    const onPointerDown = (e) => {
      if (
        btnRef.current?.contains(e.target) ||
        popRef.current?.contains(e.target)
      ) {
        return;
      }
      setHelpPinned(false);
      setHelpHover(false);
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setHelpPinned(false);
        setHelpHover(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [helpPinned]);

  useEffect(
    () => () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    },
    []
  );

  const handleEnter = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    updatePosition();
    setHelpHover(true);
  };

  const handleLeave = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => setHelpHover(false), 130);
  };

  const popover =
    typeof document !== 'undefined'
      ? createPortal(
          <AnimatePresence>
            {helpOpen && (
              <motion.div
                ref={popRef}
                id="password-info-popover"
                role="tooltip"
                onMouseEnter={handleEnter}
                onMouseLeave={handleLeave}
                initial={{
                  opacity: 0,
                  y: helpPos.placeAbove ? 6 : -6,
                  scale: 0.97,
                }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{
                  opacity: 0,
                  y: helpPos.placeAbove ? 4 : -4,
                  scale: 0.97,
                }}
                transition={{ duration: 0.14 }}
                style={{
                  position: 'fixed',
                  top: `${helpPos.top}px`,
                  left: `${helpPos.left}px`,
                  width: `${helpPos.width || 316}px`,
                  transform: helpPos.placeAbove ? 'translateY(-100%)' : 'none',
                }}
                className="ios-liquid-glass z-[70] rounded-[18px] p-4 text-[12.5px] leading-relaxed text-[var(--t-text-secondary)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display text-[13px] font-semibold text-[var(--t-masthead)]">
                    GGSIPU Portal Password
                  </p>
                  {helpPinned && (
                    <button
                      type="button"
                      onClick={() => {
                        setHelpPinned(false);
                        setHelpHover(false);
                      }}
                      aria-label="Close password help"
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--t-surface-alt)] text-[var(--t-text-muted)] hover:text-[var(--t-masthead)]"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
                <ul className="mt-2.5 space-y-2">
                  <li>
                    Default password is your father&apos;s full name in{' '}
                    <strong className="font-semibold text-[var(--t-masthead)]">
                      CAPITAL LETTERS
                    </strong>{' '}
                    with spaces.
                  </li>
                  <li>
                    Match spacing exactly as registered on university records.
                  </li>
                  <li className="font-medium text-[var(--t-danger)]">
                    3 wrong attempts temporarily lock your portal account. Contact your college exam cell if locked.
                  </li>
                </ul>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )
      : null;

  return (
    <>
      {popover}
      <button
        ref={btnRef}
        type="button"
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        onFocus={handleEnter}
        onBlur={() => {
          if (!helpPinned) setHelpHover(false);
        }}
        onClick={() => {
          updatePosition();
          setHelpPinned((prev) => !prev);
        }}
        aria-expanded={helpOpen}
        aria-describedby="password-info-popover"
        className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--t-accent)] transition-opacity hover:opacity-80"
      >
        <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Password help</span>
      </button>
    </>
  );
}
