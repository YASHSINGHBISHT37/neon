/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { NivoLineChart } from '../../charts/NivoCharts.jsx';
import { ProfileAvatar } from '../../ui/ProfileAvatar.jsx';

export function LeaderboardCompareModal({
  open,
  entries,
  compareLeft,
  compareRight,
  onSelectLeft,
  onSelectRight,
  onClose,
  activeTheme,
}) {
  const compareCurveData = useMemo(() => {
    const leftSems = compareLeft?.semesterSummaries || [];
    const rightSems = compareRight?.semesterSummaries || [];
    if (leftSems.length === 0 || rightSems.length === 0) return [];
    const semSet = new Set();
    leftSems.forEach((s) => semSet.add(s.semester));
    rightSems.forEach((s) => semSet.add(s.semester));
    return Array.from(semSet)
      .sort((a, b) => a - b)
      .map((sem) => ({
        sem: `Sem ${sem}`,
        left: leftSems.find((s) => s.semester === sem)?.sgpa ?? null,
        right: rightSems.find((s) => s.semester === sem)?.sgpa ?? null,
      }));
  }, [compareLeft, compareRight]);

  const compareNivoSeries = useMemo(() => {
    if (!compareLeft || !compareRight || compareCurveData.length === 0) {
      return [];
    }
    const sameName = compareLeft.name === compareRight.name;
    return [
      {
        id: sameName ? `${compareLeft.name} (A)` : compareLeft.name,
        color: activeTheme.chart.primary,
        data: compareCurveData.map((row) => ({ x: row.sem, y: row.left })),
      },
      {
        id: sameName ? `${compareRight.name} (B)` : compareRight.name,
        color: activeTheme.chart.secondary,
        data: compareCurveData.map((row) => ({ x: row.sem, y: row.right })),
      },
    ];
  }, [compareLeft, compareRight, compareCurveData, activeTheme]);

  return (
    <AnimatePresence>
      {open && compareLeft && compareRight && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label="Compare two students"
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 8 }}
            transition={{ duration: 0.16 }}
            onClick={(e) => e.stopPropagation()}
            data-lenis-prevent
            className="ios-liquid-glass relative max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-[28px] p-6 sm:p-7"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--t-border)] pb-4">
              <div>
                <p className="text-[12px] font-medium text-[var(--t-accent)]">
                  Head-to-Head Comparison
                </p>
                <h2 className="mt-0.5 font-display text-[20px] font-bold text-[var(--t-masthead)]">
                  Compare Students
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close compare modal"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--t-text-muted)] hover:bg-[var(--t-surface-alt)] hover:text-[var(--t-text)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                {
                  label: 'Student A',
                  student: compareLeft,
                  onChange: onSelectLeft,
                  colorClass: 'text-[var(--t-accent)]',
                },
                {
                  label: 'Student B',
                  student: compareRight,
                  onChange: onSelectRight,
                  colorClass: 'text-[var(--t-secondary)]',
                },
              ].map((side) => (
                <div key={side.label}>
                  <label
                    className={`flex items-center gap-2 text-[12px] font-semibold ${side.colorClass}`}
                  >
                    <ProfileAvatar
                      avatarId={side.student.avatarId}
                      avatarCustom={side.student.avatarCustom}
                      enrollmentNo={side.student.enrollmentNo}
                      name={side.student.name}
                      size="xs"
                    />
                    <span>{side.label}</span>
                  </label>
                  <select
                    value={side.student.enrollmentNo}
                    onChange={(e) => side.onChange(e.target.value)}
                    className="pro-input mt-1.5 h-9 w-full px-3 text-[12px] font-medium"
                  >
                    {entries.map((e) => (
                      <option key={e.enrollmentNo} value={e.enrollmentNo}>
                        {e.name} ({e.cgpa.toFixed(2)} CGPA)
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            <div className="mt-5 divide-y divide-[var(--t-border)] rounded-xl border border-[var(--t-border)] bg-[var(--t-bg)]">
              {[
                {
                  label: 'Cumulative CGPA',
                  leftVal: compareLeft.cgpa,
                  rightVal: compareRight.cgpa,
                  format: (v) => v.toFixed(2),
                  max: 10,
                },
                {
                  label: 'Latest SGPA',
                  leftVal: compareLeft.latestSgpa,
                  rightVal: compareRight.latestSgpa,
                  format: (v) => v.toFixed(2),
                  max: 10,
                },
                {
                  label: 'Equivalent %',
                  leftVal: compareLeft.percentage,
                  rightVal: compareRight.percentage,
                  format: (v) => `${v.toFixed(1)}%`,
                  max: 100,
                },
              ].map((row) => (
                <div key={row.label} className="p-4">
                  <div className="flex items-center justify-between text-[12px] font-semibold">
                    <span
                      className="font-mono tabular-nums"
                      style={{ color: activeTheme.chart.primary }}
                    >
                      {row.format(row.leftVal)}
                    </span>
                    <span className="text-[var(--t-text-muted)]">
                      {row.label}
                    </span>
                    <span
                      className="font-mono tabular-nums"
                      style={{ color: activeTheme.chart.secondary }}
                    >
                      {row.format(row.rightVal)}
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <div className="h-2 overflow-hidden rounded-full bg-[var(--t-surface-alt)]">
                      <div
                        className="ml-auto h-full rounded-full"
                        style={{
                          width: `${Math.min(100, (row.leftVal / row.max) * 100)}%`,
                          backgroundColor: activeTheme.chart.primary,
                        }}
                      />
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[var(--t-surface-alt)]">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.min(100, (row.rightVal / row.max) * 100)}%`,
                          backgroundColor: activeTheme.chart.secondary,
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {compareCurveData.length > 0 && (
              <div className="mt-5 rounded-xl border border-[var(--t-border)] bg-[var(--t-bg)] p-4">
                <p className="text-[13px] font-semibold text-[var(--t-masthead)]">
                  Semester SGPA Comparison
                </p>
                <div className="mt-3 h-[200px] w-full">
                  <NivoLineChart
                    series={compareNivoSeries}
                    activeTheme={activeTheme}
                    yMin={0}
                    yMax={10}
                    yDecimals={2}
                    gridYValues={[0, 2.5, 5, 7.5, 10]}
                    margin={{ top: 10, right: 14, bottom: 26, left: 32 }}
                    pointSize={7}
                  />
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
