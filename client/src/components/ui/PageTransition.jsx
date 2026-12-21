/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { forwardRef } from 'react';
import { AnimatePresence, motion, useIsPresent } from 'motion/react';

const PAGE_EASE = [0.22, 1, 0.36, 1];

const TransitionStage = forwardRef(function TransitionStage({ children }, ref) {
  const isPresent = useIsPresent();

  return (
    <motion.div
      ref={ref}
      initial={{
        opacity: 0.94,
        y: 80,
        scale: 0.97,
        rotateX: -7,
        clipPath: 'inset(10% 0% 0% 0% round 28px)',
        boxShadow: '0 -24px 64px rgba(0, 0, 0, 0.14)',
      }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1,
        rotateX: 0,
        clipPath: 'inset(0% 0% 0% 0% round 0px)',
        boxShadow: '0 0px 0px rgba(0, 0, 0, 0)',
        transitionEnd: {
          transform: 'none',
          clipPath: 'none',
          boxShadow: 'none',
        },
      }}
      exit={{
        opacity: 0.28,
        y: -28,
        scale: 0.935,
        rotateX: 8,
        clipPath: 'inset(0% 0% 0% 0% round 24px)',
        boxShadow: 'none',
        pointerEvents: 'none',
        transition: { duration: 0.42, ease: PAGE_EASE },
      }}
      transition={{ duration: 0.54, ease: PAGE_EASE }}
      style={{
        transformPerspective: 1400,
        transformOrigin: isPresent ? 'center top' : 'center 20%',
        zIndex: isPresent ? 2 : 1,
        position: 'relative',
      }}
      className="page-choreo min-h-[calc(100vh-140px)] w-full bg-[var(--t-bg)]"
    >
      {children}
    </motion.div>
  );
});

export function PageTransition({ pageKey, children }) {
  return (
    <div className="relative w-full overflow-x-clip">
      <AnimatePresence mode="popLayout" initial={false}>
        <TransitionStage key={pageKey}>{children}</TransitionStage>
      </AnimatePresence>
    </div>
  );
}
