/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeftRight,
  ArrowUpRight,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { NivoLineChart } from '../../charts/NivoCharts.jsx';
import { ProfileAvatar } from '../../ui/ProfileAvatar.jsx';

export function LeaderboardProfileDrawer({
  activeProfile,
  totalEntries,
  canNavigatePeers,
  currentUserEnrollment,
  onNavigatePeer,
  onClose,
  onOpenAvatarPicker,
  onOpenCompare,
  onInspectStudent,
  hasAvatarUpdater,
  activeTheme,
}) {
  const trajectorySeries = useMemo(() => {
    const sems = activeProfile?.entry?.semesterSummaries || [];
    if (sems.length === 0) return [];
    return [
      {
        id: 'SGPA',
        color: activeTheme.chart.primary,
        data: sems.map((s) => ({
          x: `Sem ${s.semester}`,
          y: Number(s.sgpa ?? 0),
        })),
      },
    ];
  }, [activeProfile, activeTheme]);

  return (
    <AnimatePresence>
      {activeProfile && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          role="dialog"
          aria-modal="true"
          aria-label={`${activeProfile.entry.name} academic profile`}
          onClick={onClose}
          className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            data-lenis-prevent
            className="ios-liquid-glass flex h-full w-full max-w-lg flex-col rounded-none border-y-0 border-r-0 sm:rounded-l-[28px]"
          >
            <div className="flex items-center justify-between border-b border-[var(--t-border)] px-5 py-3.5">
              <div className="flex items-center gap-2 font-mono text-[12px] text-[var(--t-text-muted)] tabular-nums">
                <span className="font-semibold text-[var(--t-accent)]">
                  Rank #{activeProfile.rank} of {totalEntries}
                </span>
                {totalEntries > 1 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      Top{' '}
                      {Math.max(
                        1,
                        Math.round((activeProfile.rank / totalEntries) * 100)
                      )}
                      %
                    </span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-1">
                {canNavigatePeers && (
                  <>
                    <button
                      type="button"
                      onClick={() => onNavigatePeer(-1)}
                      aria-label="Previous student"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--t-border)] bg-[var(--t-bg)] text-[var(--t-text-secondary)] hover:text-[var(--t-text)]"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigatePeer(1)}
                      aria-label="Next student"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--t-border)] bg-[var(--t-bg)] text-[var(--t-text-secondary)] hover:text-[var(--t-text)]"
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close profile drawer"
                  className="ml-1 inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--t-text-muted)] hover:bg-[var(--t-surface-alt)] hover:text-[var(--t-text)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6">
              <div className="flex items-center gap-4">
                <ProfileAvatar
                  avatarId={activeProfile.entry.avatarId}
                  avatarCustom={activeProfile.entry.avatarCustom}
                  enrollmentNo={activeProfile.entry.enrollmentNo}
                  name={activeProfile.entry.name}
                  size="lg"
                  editable={
                    hasAvatarUpdater &&
                    currentUserEnrollment === activeProfile.entry.enrollmentNo
                  }
                  onClick={
                    hasAvatarUpdater &&
                    currentUserEnrollment === activeProfile.entry.enrollmentNo
                      ? onOpenAvatarPicker
                      : undefined
                  }
                />
                <div className="min-w-0">
                  <h2 className="truncate font-display text-[20px] font-bold tracking-[-0.02em] text-[var(--t-masthead)]">
                    {activeProfile.entry.name}
                  </h2>
                  <p className="mt-0.5 text-[12px] text-[var(--t-text-secondary)]">
                    {activeProfile.entry.instituteDisplay} ·{' '}
                    {activeProfile.entry.programName} · Batch{' '}
                    {activeProfile.entry.batch}
                  </p>
                  {activeProfile.entry.instituteName &&
                    activeProfile.entry.instituteName !==
                      activeProfile.entry.instituteShort && (
                      <p className="mt-0.5 text-[11px] text-[var(--t-text-muted)]">
                        {activeProfile.entry.instituteName}
                      </p>
                    )}
                  <p className="mt-0.5 font-mono text-[11px] text-[var(--t-text-muted)] tabular-nums">
                    {activeProfile.entry.enrollmentNo}
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                {[
                  {
                    label: 'CGPA',
                    value: activeProfile.entry.cgpa.toFixed(2),
                    highlight: true,
                  },
                  {
                    label: 'Latest SGPA',
                    value: activeProfile.entry.latestSgpa.toFixed(2),
                    highlight: false,
                  },
                  {
                    label: 'CBCS %',
                    value: `${activeProfile.entry.percentage.toFixed(1)}%`,
                    highlight: false,
                  },
                  {
                    label: 'Credits',
                    value: `${activeProfile.entry.totalCredits}`,
                    highlight: false,
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-xl border border-[var(--t-border)] bg-[var(--t-bg)] p-4"
                  >
                    <p className="text-[11px] font-medium text-[var(--t-text-muted)]">
                      {kpi.label}
                    </p>
                    <p
                      className={`mt-1 font-display text-[22px] font-bold tabular-nums ${
                        kpi.highlight
                          ? 'text-[var(--t-accent)]'
                          : 'text-[var(--t-masthead)]'
                      }`}
                    >
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              {activeProfile.entry.semesterSummaries?.length > 0 && (
                <div className="mt-6 space-y-3">
                  <div className="rounded-xl border border-[var(--t-border)] bg-[var(--t-bg)] p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-[13px] font-semibold text-[var(--t-masthead)]">
                        Semester SGPA Trajectory
                      </p>
                      <span className="font-mono text-[11px] text-[var(--t-text-muted)] tabular-nums">
                        {activeProfile.entry.semesterCount} semesters
                      </span>
                    </div>
                    <div className="mt-3 h-[170px] w-full">
                      <NivoLineChart
                        series={trajectorySeries}
                        activeTheme={activeTheme}
                        yMin={0}
                        yMax={10}
                        yDecimals={2}
                        gridYValues={[0, 2.5, 5, 7.5, 10]}
                        margin={{ top: 10, right: 14, bottom: 24, left: 32 }}
                        pointSize={7}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {activeProfile.entry.semesterSummaries.map((s) => (
                      <div
                        key={s.semester}
                        className="flex items-center justify-between rounded-xl border border-[var(--t-border)] bg-[var(--t-bg)] px-3.5 py-2.5"
                      >
                        <div>
                          <p className="text-[12px] font-semibold text-[var(--t-masthead)]">
                            Sem {s.semester}
                          </p>
                          <p className="font-mono text-[10.5px] text-[var(--t-text-muted)] tabular-nums">
                            {Number(s.percentage ?? 0).toFixed(1)}% ·{' '}
                            {s.earnedCredits} cr
                          </p>
                        </div>
                        <span className="font-mono text-[14px] font-bold text-[var(--t-accent)] tabular-nums">
                          {Number(s.sgpa ?? 0).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeProfile.topSubjects.length > 0 && (
                <div className="mt-6">
                  <p className="text-[12px] font-semibold text-[var(--t-masthead)]">
                    Strongest Papers
                  </p>
                  <div className="mt-2 divide-y divide-[var(--t-border)] rounded-xl border border-[var(--t-border)] bg-[var(--t-bg)]">
                    {activeProfile.topSubjects.map((sub) => (
                      <div
                        key={`${sub.semester}-${sub.paperCode}`}
                        className="flex items-center justify-between gap-3 px-4 py-3 text-[12px]"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium text-[var(--t-text)]">
                            {sub.subjectName}
                          </p>
                          <p className="font-mono text-[11px] text-[var(--t-text-muted)] tabular-nums">
                            {sub.paperCode} · Sem {sub.semester} · {sub.credits}{' '}
                            cr
                          </p>
                        </div>
                        <span className="shrink-0 font-mono text-[13px] font-bold text-[var(--t-accent)] tabular-nums">
                          {sub.total}/100
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--t-border)] bg-[var(--t-bg)] px-6 py-4">
              {totalEntries >= 2 && (
                <button
                  type="button"
                  onClick={() => onOpenCompare(activeProfile.entry.enrollmentNo)}
                  className="pro-btn-secondary inline-flex h-9 items-center gap-1.5 px-3.5 text-[12px] font-semibold whitespace-nowrap"
                >
                  <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {currentUserEnrollment &&
                    currentUserEnrollment !== activeProfile.entry.enrollmentNo
                      ? 'Compare with Me'
                      : 'Compare Side-by-Side'}
                  </span>
                </button>
              )}

              {activeProfile.entry.fullRanked && (
                <button
                  type="button"
                  onClick={() => {
                    onInspectStudent(activeProfile.entry.enrollmentNo);
                    onClose();
                  }}
                  className="pro-btn-primary ml-auto inline-flex h-9 items-center gap-1.5 px-4 text-[12px] font-semibold whitespace-nowrap"
                >
                  <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Full Analytics</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
