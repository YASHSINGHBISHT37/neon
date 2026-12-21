/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Fragment } from 'react';
import {
  ArrowUpDown,
  BookOpen,
  ChevronDown,
  Minus,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { SUBJECT_TYPE_FILTERS, getNextGradeGap } from './resultUtils.js';

export function ResultSubjectLedger({
  student,
  scopeRows,
  filteredRows,
  selectedGradeFilter,
  subjectQuery,
  subjectTypeFilter,
  simulateMode,
  expandedRowKey,
  onSubjectQueryChange,
  onSubjectTypeFilterChange,
  onResetFilters,
  onSort,
  onToggleExpandRow,
  onUpdateSimulatedMark,
  onApplyQuickBoost,
  onUpdateSubjectCredits,
  onOpenResourceForSubject,
  activeTheme,
}) {
  const columns = [
    { id: 'code', label: 'Paper', align: 'left', pad: 'px-5 sm:px-6' },
    { id: null, label: 'Subject', align: 'left', pad: 'px-4' },
    { id: 'credits', label: 'Cr', align: 'right', pad: 'px-4' },
    { id: 'internal', label: 'Int', align: 'right', pad: 'px-4' },
    { id: 'external', label: 'Ext', align: 'right', pad: 'px-4' },
    {
      id: 'total',
      label: simulateMode ? 'Simulate' : 'Total',
      align: 'right',
      pad: 'px-4',
    },
    { id: null, label: 'Grade', align: 'right', pad: 'px-5 sm:px-6' },
  ];

  return (
    <section className="pro-card overflow-hidden">
      <div className="flex flex-col justify-between gap-3 border-b border-[var(--t-border)] px-5 py-4 sm:flex-row sm:items-center sm:px-6">
        <div>
          <h2 className="font-display text-[16px] font-bold text-[var(--t-masthead)]">
            Subject Marks Ledger
          </h2>
          <p className="mt-0.5 text-[12px] text-[var(--t-text-muted)]">
            {filteredRows.length} of {scopeRows.length} papers
            {selectedGradeFilter ? ` · Grade ${selectedGradeFilter}` : ''} · Click any row for breakdown &amp; syllabus
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--t-text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={subjectQuery}
              onChange={(e) => onSubjectQueryChange(e.target.value)}
              placeholder="Filter papers…"
              aria-label="Filter subjects in ledger"
              className="pro-input h-8 w-44 pr-3 pl-8 text-[12px] placeholder-[var(--t-text-muted)]"
            />
          </div>

          <div className="inline-flex rounded-full bg-[var(--t-surface-alt)] p-0.5">
            {SUBJECT_TYPE_FILTERS.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => onSubjectTypeFilterChange(type)}
                className={`rounded-full px-3 py-1 text-[11.5px] font-semibold whitespace-nowrap transition-colors ${
                  subjectTypeFilter === type
                    ? 'ios-liquid-pill text-[var(--t-masthead)]'
                    : 'text-[var(--t-text-secondary)] hover:text-[var(--t-masthead)]'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          {(selectedGradeFilter ||
            subjectQuery ||
            subjectTypeFilter !== 'All') && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--t-accent)] hover:underline"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[660px] border-collapse text-left text-[13px]">
          <thead>
            <tr className="border-b border-[var(--t-border)] bg-[var(--t-surface-alt)]/70 text-[11px] font-semibold text-[var(--t-text-muted)]">
              {columns.map((col) => (
                <th
                  key={col.label}
                  className={`${col.pad} py-3 ${col.align === 'right' ? 'text-right' : ''}`}
                >
                  {col.id ? (
                    <button
                      type="button"
                      onClick={() => onSort(col.id)}
                      className="inline-flex items-center gap-1 hover:text-[var(--t-text)]"
                    >
                      <span>{col.label}</span>
                      <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--t-border)]">
            {filteredRows.map((row) => {
              const isExpanded = expandedRowKey === row.rowKey;
              const nextGap = getNextGradeGap(row.total);
              const internalPct = Math.min(100, row.internal);
              const externalPct = Math.min(100 - internalPct, row.external);

              return (
                <Fragment key={row.rowKey}>
                  <tr
                    onClick={() => onToggleExpandRow(row.rowKey)}
                    className={`cursor-pointer transition-colors duration-100 ${
                      row.isModified
                        ? 'bg-[var(--t-accent-soft)]/50 hover:bg-[var(--t-accent-soft)]/75'
                        : isExpanded
                          ? 'bg-[var(--t-surface-alt)]/55'
                          : 'hover:bg-[var(--t-surface-alt)]/45'
                    }`}
                  >
                    <td className="px-5 py-3 font-mono text-[12px] font-medium text-[var(--t-text)] tabular-nums sm:px-6">
                      <span className="inline-flex items-center gap-1.5">
                        <ChevronDown
                          className={`h-3.5 w-3.5 text-[var(--t-text-muted)] transition-transform duration-150 ${
                            isExpanded ? 'rotate-180 text-[var(--t-accent)]' : ''
                          }`}
                          aria-hidden="true"
                        />
                        <span>{row.paperCode}</span>
                        <span className="text-[11px] text-[var(--t-text-muted)]">
                          S{row.semester}
                        </span>
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-[var(--t-text)]">
                      <span>{row.subjectName}</span>
                      {row.isModified && (
                        <span className="ml-2 font-mono text-[11px] text-[var(--t-accent)]">
                          (was {row.originalTotal})
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[12px] text-[var(--t-text-secondary)] tabular-nums">
                      <span>{row.credits}</span>
                      {row.creditSource === 'estimated' && (
                        <span
                          title="Estimated credit — click row to adjust if your syllabus differs"
                          className="ml-1 text-[10px] font-semibold text-[var(--t-accent)]"
                        >
                          est
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[12px] text-[var(--t-text-secondary)] tabular-nums">
                      {row.internal}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[12px] text-[var(--t-text-secondary)] tabular-nums">
                      {row.external}
                    </td>
                    <td
                      className="px-4 py-3 text-right font-mono font-semibold text-[var(--t-masthead)] tabular-nums"
                      onClick={(e) => {
                        if (simulateMode) e.stopPropagation();
                      }}
                    >
                      {simulateMode ? (
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            aria-label={`Decrease marks for ${row.subjectName}`}
                            onClick={() =>
                              onUpdateSimulatedMark(
                                row.rowKey,
                                row.originalTotal,
                                row.total - 1
                              )
                            }
                            className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-[var(--t-border-strong)] bg-[var(--t-surface)] text-[var(--t-text-secondary)] hover:border-[var(--t-accent)] hover:text-[var(--t-text)]"
                          >
                            <Minus className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={row.total}
                            aria-label={`Simulate total marks for ${row.subjectName}`}
                            onChange={(e) =>
                              onUpdateSimulatedMark(
                                row.rowKey,
                                row.originalTotal,
                                Number(e.target.value)
                              )
                            }
                            className="sim-slider w-20"
                          />
                          <button
                            type="button"
                            aria-label={`Increase marks for ${row.subjectName}`}
                            onClick={() =>
                              onUpdateSimulatedMark(
                                row.rowKey,
                                row.originalTotal,
                                row.total + 1
                              )
                            }
                            className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-[var(--t-border-strong)] bg-[var(--t-surface)] text-[var(--t-text-secondary)] hover:border-[var(--t-accent)] hover:text-[var(--t-text)]"
                          >
                            <Plus className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <span className="w-7 text-right">{row.total}</span>
                        </div>
                      ) : (
                        row.total
                      )}
                    </td>
                    <td className="px-5 py-3 text-right font-mono font-bold tabular-nums sm:px-6">
                      <span
                        style={{
                          color:
                            activeTheme.chart.grades[row.grade] ??
                            activeTheme.vars.text,
                        }}
                      >
                        {row.grade}
                      </span>
                    </td>
                  </tr>

                  {isExpanded && (
                    <tr className="bg-[var(--t-surface-alt)]/40">
                      <td colSpan={7} className="px-5 py-4 sm:px-6">
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                          <div className="flex-1 space-y-2">
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[var(--t-text-muted)]">
                              <span>
                                Type:{' '}
                                <strong className="font-semibold text-[var(--t-text)]">
                                  {row.type}
                                </strong>
                              </span>
                              <span>·</span>
                              <span className="font-mono tabular-nums">
                                Weighted Points:{' '}
                                <strong className="text-[var(--t-text)]">
                                  {row.credits} × {row.gradePoints} ={' '}
                                  {row.credits * row.gradePoints}
                                </strong>
                              </span>
                              {onUpdateSubjectCredits && (
                                <>
                                  <span>·</span>
                                  <span
                                    className="inline-flex items-center gap-1.5"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <span>Credits:</span>
                                    <button
                                      type="button"
                                      disabled={row.credits <= 1}
                                      aria-label={`Decrease credits for ${row.subjectName}`}
                                      onClick={() =>
                                        onUpdateSubjectCredits(
                                          student.enrollmentNo,
                                          row.semester,
                                          row.paperCode,
                                          row.credits - 1
                                        )
                                      }
                                      className="inline-flex h-5 w-5 items-center justify-center rounded border border-[var(--t-border-strong)] bg-[var(--t-surface)] text-[var(--t-text-secondary)] hover:border-[var(--t-accent)] hover:text-[var(--t-text)] disabled:opacity-40"
                                    >
                                      <Minus
                                        className="h-2.5 w-2.5"
                                        aria-hidden="true"
                                      />
                                    </button>
                                    <strong className="min-w-[1.25rem] text-center font-mono text-[var(--t-text)] tabular-nums">
                                      {row.credits}
                                    </strong>
                                    <button
                                      type="button"
                                      disabled={row.credits >= 12}
                                      aria-label={`Increase credits for ${row.subjectName}`}
                                      onClick={() =>
                                        onUpdateSubjectCredits(
                                          student.enrollmentNo,
                                          row.semester,
                                          row.paperCode,
                                          row.credits + 1
                                        )
                                      }
                                      className="inline-flex h-5 w-5 items-center justify-center rounded border border-[var(--t-border-strong)] bg-[var(--t-surface)] text-[var(--t-text-secondary)] hover:border-[var(--t-accent)] hover:text-[var(--t-text)] disabled:opacity-40"
                                    >
                                      <Plus
                                        className="h-2.5 w-2.5"
                                        aria-hidden="true"
                                      />
                                    </button>
                                    {row.creditSource === 'estimated' && (
                                      <span className="text-[11px] font-medium text-[var(--t-accent)]">
                                        (Est.)
                                      </span>
                                    )}
                                  </span>
                                </>
                              )}
                              {nextGap && (
                                <>
                                  <span>·</span>
                                  <span className="font-mono font-semibold text-[var(--t-accent)] tabular-nums">
                                    +{nextGap.gap} marks to {nextGap.targetGrade}
                                  </span>
                                </>
                              )}
                            </div>

                            <div className="relative h-2 w-full max-w-md overflow-hidden rounded-full bg-[var(--t-border)]">
                              <div className="flex h-full w-full">
                                <div
                                  style={{
                                    width: `${internalPct}%`,
                                    backgroundColor: activeTheme.chart.secondary,
                                  }}
                                />
                                <div
                                  style={{
                                    width: `${externalPct}%`,
                                    backgroundColor: activeTheme.chart.primary,
                                  }}
                                />
                              </div>
                              <span
                                aria-hidden="true"
                                className="absolute top-0 bottom-0 left-[40%] w-px bg-[var(--t-danger)]"
                              />
                            </div>

                            <div className="flex items-center gap-4 font-mono text-[11px] text-[var(--t-text-muted)] tabular-nums">
                              <span>Internal {row.internal}</span>
                              <span>External {row.external}</span>
                              <span>Total {row.total}/100</span>
                            </div>
                          </div>

                          <div className="no-print flex shrink-0 flex-wrap items-center gap-2">
                            {nextGap && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onApplyQuickBoost(row, nextGap);
                                }}
                                className="pro-btn-secondary inline-flex h-8 items-center gap-1.5 px-3 text-[12px] font-semibold"
                              >
                                <SlidersHorizontal
                                  className="h-3.5 w-3.5 text-[var(--t-accent)]"
                                  aria-hidden="true"
                                />
                                <span>Simulate {nextGap.targetGrade}</span>
                              </button>
                            )}

                            {onOpenResourceForSubject && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onOpenResourceForSubject({
                                    subjectCode: row.paperCode,
                                    subjectName: row.subjectName,
                                    programmeShort: student.programmeShort,
                                    semester: row.semester,
                                  });
                                }}
                                className="pro-btn-primary inline-flex h-8 items-center gap-1.5 px-3 text-[12px] font-semibold"
                              >
                                <BookOpen
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                <span>Open Syllabus</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
