/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PWAInstallButton } from '../ui/PWAInstallButton.jsx';

export function Footer({
  onOpenLegal,
  onChangeTab,
  totalStudents,
  editionName,
}) {
  return (
    <footer className="no-print border-t border-[var(--t-border)] pb-28 md:pb-6">
      <div className="mx-auto flex max-w-[1120px] flex-col items-start justify-between gap-3 px-4 py-6 text-[12px] text-[var(--t-text-muted)] sm:flex-row sm:items-center sm:px-6">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-semibold text-[var(--t-masthead)]">IPU Result</span>
          <span aria-hidden="true">·</span>
          <span>{editionName}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-[11px] tabular-nums">
            {totalStudents} {totalStudents === 1 ? 'student' : 'students'} indexed
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <PWAInstallButton showFallbackGuide />
          <button
            type="button"
            onClick={() => onChangeTab('resources')}
            className="transition-colors duration-150 hover:text-[var(--t-masthead)]"
          >
            Resources
          </button>
          <button
            type="button"
            onClick={() => onOpenLegal('terms')}
            className="transition-colors duration-150 hover:text-[var(--t-masthead)]"
          >
            Terms
          </button>
          <button
            type="button"
            onClick={() => onOpenLegal('privacy')}
            className="transition-colors duration-150 hover:text-[var(--t-masthead)]"
          >
            Privacy
          </button>
        </div>
      </div>
    </footer>
  );
}
