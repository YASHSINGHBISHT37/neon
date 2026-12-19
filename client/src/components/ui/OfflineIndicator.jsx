/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AnimatePresence, motion } from 'motion/react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  return (
    <AnimatePresence>
      {!isOnline && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.96 }}
          transition={{ duration: 0.18 }}
          className="no-print ios-liquid-glass fixed bottom-24 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full px-3.5 py-2 text-[12px] font-medium text-[var(--t-masthead)] whitespace-nowrap md:bottom-5 md:left-5 md:translate-x-0"
        >
          <WifiOff
            className="h-3.5 w-3.5 shrink-0 text-[var(--t-warning)]"
            aria-hidden="true"
          />
          <span>Offline — using saved data</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
