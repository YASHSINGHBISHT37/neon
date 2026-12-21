/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Bookmark,
  Download,
  GitCompare,
  Printer,
  RotateCcw,
  Share2,
  SlidersHorizontal,
} from 'lucide-react';
import {
  computeStudentMetrics,
  exportMarksheetCSV,
  getGGSIPUGrade,
} from '../../../../shared/ipuEngine';
import { resolveGgsipuSubjectCreditInfo } from '../../../../shared/ggsipuCredits';
import { formatCollegeWithCode } from '../../../../shared/ipuColleges';
import { AnimatedNumber } from '../ui/AnimatedNumber.jsx';
import { ShareCardModal } from '../ui/ShareCardModal.jsx';
import { PrintMarksheetModal } from '../ui/PrintMarksheetModal.jsx';
import { ResultAnalyticsCharts } from './result/ResultAnalyticsCharts.jsx';
import { ResultSubjectLedger } from './result/ResultSubjectLedger.jsx';
import {
  applySimulatedMarks,
  computeCohortBenchmarks,
  getNextGradeGap,
} from './result/resultUtils.js';

export function ResultLookupView({
  rankedStudents,
  selectedEnrollment,
  onSelectStudent,
  bookmarkedEnrollments,
  onToggleBookmark,
  onStartCompare,
  onUpdateSubjectCredits,
  onOpenResourceForSubject,
  activeTheme,
}) {
  const [selectedSemester, setSelectedSemester] = useState('all');
  const [selectedGradeFilter, setSelectedGradeFilter] = useState(null);
  const [trajectoryMetric, setTrajectoryMetric] = useState('sgpa');
  const [subjectQuery, setSubjectQuery] = useState('');
  const [subjectTypeFilter, setSubjectTypeFilter] = useState('All');
  const [sortField, setSortField] = useState('code');
  const [sortAsc, setSortAsc] = useState(true);
  const [simulateMode, setSimulateMode] = useState(false);
  const [simulatedTotals, setSimulatedTotals] = useState({});
  const [expandedRowKey, setExpandedRowKey] = useState(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [printOpen, setPrintOpen] = useState(false);

  const activeRanked = useMemo(
    () =>
      rankedStudents.find(
        (item) => item.student.enrollmentNo === selectedEnrollment
      ) ?? rankedStudents[0],
    [rankedStudents, selectedEnrollment]
  );

  useEffect(() => {
    setSimulatedTotals({});
    setSimulateMode(false);
    setExpandedRowKey(null);
  }, [activeRanked?.student.enrollmentNo]);

  const overrideCount = Object.keys(simulatedTotals).length;

  const effectiveStudent = useMemo(
    () => applySimulatedMarks(activeRanked?.student, simulatedTotals),
    [activeRanked, simulatedTotals]
  );

  const effectiveMetrics = useMemo(() => {
    if (!activeRanked || !effectiveStudent) return null;
    return overrideCount === 0
      ? activeRanked.metrics
      : computeStudentMetrics(effectiveStudent);
  }, [activeRanked, effectiveStudent, overrideCount]);

  const projectedRank = useMemo(() => {
    if (!activeRanked || !effectiveMetrics) return 1;
    if (overrideCount === 0) return activeRanked.universityRank;
    const betterCount = rankedStudents.filter(
      (r) =>
        r.student.enrollmentNo !== activeRanked.student.enrollmentNo &&
        (r.metrics.cgpa > effectiveMetrics.cgpa ||
          (r.metrics.cgpa === effectiveMetrics.cgpa &&
            r.metrics.aggregatePercentage > effectiveMetrics.aggregatePercentage))
    ).length;
    return betterCount + 1;
  }, [activeRanked, effectiveMetrics, rankedStudents, overrideCount]);

  const cohortBenchmarks = useMemo(
    () => computeCohortBenchmarks(rankedStudents),
    [rankedStudents]
  );

  const scopeRows = useMemo(() => {
    if (!effectiveStudent || !activeRanked) return [];
    const origMap = new Map();
    for (const sem of activeRanked.student.semesters) {
      for (const sub of sem.subjects) {
        origMap.set(
          `${sem.semester}-${sub.paperCode}`,
          sub.internal + sub.external
        );
      }
    }
    const rows = [];
    for (const sem of effectiveStudent.semesters) {
      if (selectedSemester !== 'all' && sem.semester !== selectedSemester) {
        continue;
      }
      for (const sub of sem.subjects) {
        const key = `${sem.semester}-${sub.paperCode}`;
        const total = sub.internal + sub.external;
        const originalTotal = origMap.get(key) ?? total;
        const g = getGGSIPUGrade(total);
        const creditInfo = sub.creditsExplicit
          ? { source: 'portal' }
          : resolveGgsipuSubjectCreditInfo(sub.paperCode, sub.subjectName, null);
        rows.push({
          ...sub,
          rowKey: key,
          semester: sem.semester,
          examSession: sem.examSession,
          total,
          originalTotal,
          isModified: total !== originalTotal,
          creditSource: creditInfo.source,
          grade: g.grade,
          gradePoints: g.points,
          passed: g.passed,
        });
      }
    }
    return rows;
  }, [effectiveStudent, activeRanked, selectedSemester]);

  const filteredRows = useMemo(() => {
    const q = subjectQuery.trim().toLowerCase();
    return [...scopeRows]
      .filter((row) => {
        if (selectedGradeFilter && row.grade !== selectedGradeFilter) return false;
        if (subjectTypeFilter === 'Theory' && row.type !== 'Theory') return false;
        if (subjectTypeFilter === 'Practical' && row.type !== 'Practical') {
          return false;
        }
        if (subjectTypeFilter === 'Reappear' && row.passed) return false;
        if (!q) return true;
        return (
          row.paperCode.toLowerCase().includes(q) ||
          row.subjectName.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const dir = sortAsc ? 1 : -1;
        if (sortField === 'code') return a.paperCode.localeCompare(b.paperCode) * dir;
        if (sortField === 'credits') return (a.credits - b.credits) * dir;
        if (sortField === 'internal') return (a.internal - b.internal) * dir;
        if (sortField === 'external') return (a.external - b.external) * dir;
        return (a.total - b.total) * dir;
      });
  }, [
    scopeRows,
    selectedGradeFilter,
    subjectTypeFilter,
    subjectQuery,
    sortField,
    sortAsc,
  ]);

  const trajectorySeries = useMemo(() => {
    if (!effectiveMetrics) return [];
    const data = effectiveMetrics.semesterSummaries.map((s) => {
      const bench = cohortBenchmarks.semAvgMap.get(s.semester);
      return {
        label: `Sem ${s.semester}`,
        sgpa: Number(s.sgpa.toFixed(2)),
        cohortSgpa: bench?.sgpa ?? Number(s.sgpa.toFixed(2)),
        percentage: Number(s.percentage.toFixed(1)),
        cohortPercentage: bench?.pct ?? Number(s.percentage.toFixed(1)),
      };
    });
    if (data.length === 0) return [];
    const items = [
      {
        id: trajectoryMetric === 'sgpa' ? 'Your SGPA' : 'Your %',
        color: activeTheme.chart.primary,
        data: data.map((row) => ({ x: row.label, y: row[trajectoryMetric] })),
      },
    ];
    if (rankedStudents.length > 1) {
      items.push({
        id: 'Cohort Average',
        color: activeTheme.chart.secondary,
        data: data.map((row) => ({
          x: row.label,
          y:
            trajectoryMetric === 'sgpa'
              ? row.cohortSgpa
              : row.cohortPercentage,
        })),
      });
    }
    return items;
  }, [effectiveMetrics, cohortBenchmarks, trajectoryMetric, activeTheme, rankedStudents.length]);

  const gradeDistributionData = useMemo(() => {
    const counts = new Map();
    for (const row of scopeRows) {
      counts.set(row.grade, (counts.get(row.grade) ?? 0) + 1);
    }
    return ['O', 'A+', 'A', 'B+', 'B', 'C', 'P', 'F']
      .filter((g) => (counts.get(g) ?? 0) > 0)
      .map((grade) => ({
        grade,
        count: counts.get(grade) ?? 0,
        color: activeTheme.chart.grades[grade] ?? activeTheme.chart.primary,
      }));
  }, [scopeRows, activeTheme]);

  const subjectBarsData = useMemo(
    () =>
      [...scopeRows]
        .sort((a, b) => b.total - a.total)
        .slice(0, 12)
        .map((r) => ({
          code: r.paperCode,
          name: r.subjectName,
          internal: r.internal,
          external: r.external,
          total: r.total,
        })),
    [scopeRows]
  );

  const performanceSignals = useMemo(() => {
    const avg = (arr) =>
      arr.length === 0
        ? 0
        : arr.reduce((acc, r) => acc + r.total, 0) / arr.length;
    return {
      theoryAvg: avg(scopeRows.filter((r) => r.type === 'Theory')),
      practicalAvg: avg(scopeRows.filter((r) => r.type === 'Practical')),
      closestUpgrade: scopeRows
        .map((r) => ({ row: r, gap: getNextGradeGap(r.total) }))
        .filter((x) => Boolean(x.gap))
        .sort((a, b) => a.gap.gap - b.gap.gap)
        .slice(0, 3),
    };
  }, [scopeRows]);

  if (!activeRanked || !effectiveStudent || !effectiveMetrics) return null;

  const { student, metrics: baseMetrics, universityRank } = activeRanked;
  const metrics = effectiveMetrics;
  const isBookmarked = bookmarkedEnrollments.includes(student.enrollmentNo);

  const activeSemSummary =
    selectedSemester === 'all'
      ? null
      : metrics.semesterSummaries.find((s) => s.semester === selectedSemester) ??
        null;

  const scopedGpa = activeSemSummary ? activeSemSummary.sgpa : metrics.cgpa;
  const scopedPct = activeSemSummary
    ? activeSemSummary.percentage
    : metrics.aggregatePercentage;
  const scopedTotalMarks = activeSemSummary
    ? activeSemSummary.totalMarks
    : metrics.totalMarks;
  const scopedMaxMarks = activeSemSummary
    ? activeSemSummary.maxMarks
    : metrics.maxMarks;
  const scopedEarnedCredits = activeSemSummary
    ? activeSemSummary.earnedCredits
    : metrics.earnedCredits;
  const scopedTotalCredits = activeSemSummary
    ? activeSemSummary.totalCredits
    : metrics.totalCredits;
  const scopedBacklogs = activeSemSummary
    ? activeSemSummary.backlogs
    : metrics.backlogs;

  const activeBench = activeSemSummary
    ? cohortBenchmarks.semAvgMap.get(activeSemSummary.semester)
    : null;
  const cgpaDelta = activeBench
    ? scopedGpa - activeBench.sgpa
    : scopedGpa - cohortBenchmarks.avgCgpa;
  const pctDelta = activeBench
    ? scopedPct - activeBench.pct
    : scopedPct - cohortBenchmarks.avgPct;

  const simCgpaDiff = metrics.cgpa - baseMetrics.cgpa;
  const rankDiff = universityRank - projectedRank;

  const handleSort = (field) => {
    if (sortField === field) setSortAsc((prev) => !prev);
    else {
      setSortField(field);
      setSortAsc(field === 'code');
    }
  };

  const updateSimulatedMark = (rowKey, originalTotal, nextVal) => {
    const clamped = Math.max(0, Math.min(100, Math.round(nextVal)));
    setSimulatedTotals((prev) => {
      const next = { ...prev };
      if (clamped === originalTotal) delete next[rowKey];
      else next[rowKey] = clamped;
      return next;
    });
  };

  const applyQuickBoost = (row, gap) => {
    setSimulateMode(true);
    updateSimulatedMark(row.rowKey, row.originalTotal, row.total + gap.gap);
  };

  return (
    <div className="space-y-6">
      <section className="pro-card p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--t-text-muted)]">
              <span className="font-mono font-semibold text-[var(--t-accent)] tabular-nums">
                {student.enrollmentNo}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {formatCollegeWithCode(student.collegeShort, student.collegeCode)}
              </span>
              <span aria-hidden="true">·</span>
              <span>{student.programmeShort || student.programmeName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                Batch {student.batchYear}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono font-semibold text-[var(--t-masthead)] tabular-nums">
                Rank #{overrideCount > 0 ? projectedRank : universityRank}
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-3">
              <h1 className="font-display text-[28px] leading-tight font-bold tracking-[-0.03em] text-[var(--t-masthead)] sm:text-[34px]">
                {student.name}
              </h1>
              {rankedStudents.length > 1 && (
                <select
                  aria-label="Switch student transcript"
                  value={student.enrollmentNo}
                  onChange={(e) => {
                    onSelectStudent(e.target.value);
                    setSelectedSemester('all');
                    setSelectedGradeFilter(null);
                  }}
                  className="no-print pro-input h-9 rounded-full px-3.5 text-[12.5px] font-semibold"
                >
                  {rankedStudents.map((r) => (
                    <option
                      key={r.student.enrollmentNo}
                      value={r.student.enrollmentNo}
                    >
                      {r.student.name} ({r.metrics.cgpa.toFixed(2)})
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPrintOpen(true)}
              className="pro-btn-primary inline-flex h-9 items-center gap-1.5 px-4 text-[12.5px] font-semibold whitespace-nowrap"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Print Marksheet</span>
            </button>

            <button
              type="button"
              onClick={() => setSimulateMode((prev) => !prev)}
              className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[12.5px] font-semibold whitespace-nowrap transition-all duration-150 active:scale-[0.97] ${
                simulateMode || overrideCount > 0
                  ? 'border-[var(--t-accent)] bg-[var(--t-accent-soft)] text-[var(--t-accent)]'
                  : 'pro-btn-secondary'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {simulateMode
                  ? 'Exit What-If'
                  : overrideCount > 0
                    ? `What-If (${overrideCount})`
                    : 'What-If'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShareOpen(true)}
              className="pro-btn-secondary inline-flex h-9 items-center gap-1.5 px-3.5 text-[12.5px] font-medium whitespace-nowrap"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Share</span>
            </button>

            <button
              type="button"
              onClick={() =>
                exportMarksheetCSV(effectiveStudent, selectedSemester)
              }
              className="pro-btn-secondary inline-flex h-9 items-center gap-1.5 px-3.5 text-[12.5px] font-medium whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>CSV</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleBookmark(student.enrollmentNo)}
              aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark student'}
              title={isBookmarked ? 'Saved' : 'Save transcript'}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition-all active:scale-[0.95] ${
                isBookmarked
                  ? 'border-[var(--t-accent)] bg-[var(--t-accent-soft)] text-[var(--t-accent)]'
                  : 'border-[var(--t-border)] bg-[var(--t-surface)] text-[var(--t-text-secondary)] hover:bg-[var(--t-surface-hover)]'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            {rankedStudents.length >= 2 && (
              <button
                type="button"
                onClick={() => onStartCompare(student.enrollmentNo)}
                aria-label="Compare with peer"
                title="Compare with peer"
                className="pro-btn-secondary inline-flex h-9 w-9 items-center justify-center"
              >
                <GitCompare className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div className="no-print mt-5 flex items-center gap-1.5 overflow-x-auto border-t border-[var(--t-border)] pt-4 pb-0.5">
          <button
            type="button"
            onClick={() => setSelectedSemester('all')}
            className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 text-[12px] font-semibold whitespace-nowrap transition-all duration-150 active:scale-[0.96] ${
              selectedSemester === 'all'
                ? 'bg-[var(--t-masthead)] text-[var(--t-bg)] shadow-xs'
                : 'bg-[var(--t-surface-alt)] text-[var(--t-text-secondary)] hover:text-[var(--t-masthead)]'
            }`}
          >
            <span>All Semesters</span>
            <span className="font-mono text-[11px] opacity-80 tabular-nums">
              {metrics.cgpa.toFixed(2)}
            </span>
          </button>

          {metrics.semesterSummaries.map((sem) => (
            <button
              key={sem.semester}
              type="button"
              onClick={() =>
                setSelectedSemester((prev) =>
                  prev === sem.semester ? 'all' : sem.semester
                )
              }
              className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 text-[12px] font-medium whitespace-nowrap transition-all duration-150 active:scale-[0.96] ${
                selectedSemester === sem.semester
                  ? 'bg-[var(--t-accent)] font-semibold text-[var(--t-accent-text)] shadow-xs'
                  : 'bg-[var(--t-surface-alt)] text-[var(--t-text-secondary)] hover:text-[var(--t-masthead)]'
              }`}
            >
              <span>Sem {sem.semester}</span>
              <span className="font-mono text-[11px] opacity-80 tabular-nums">
                {sem.sgpa.toFixed(2)}
              </span>
            </button>
          ))}
        </div>
      </section>

      <AnimatePresence>
        {(simulateMode || overrideCount > 0) && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--t-accent)]/35 bg-[var(--t-accent-soft)] px-5 py-3.5"
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px]">
              <span className="font-semibold text-[var(--t-accent)]">
                What-If Simulator
              </span>
              {overrideCount === 0 ? (
                <span className="text-[var(--t-text-secondary)]">
                  Adjust any subject score in the table below or click a grade upgrade target to preview its impact.
                </span>
              ) : (
                <span className="font-mono text-[var(--t-text)] tabular-nums">
                  CGPA {baseMetrics.cgpa.toFixed(2)} →{' '}
                  <strong className="text-[var(--t-masthead)]">
                    {metrics.cgpa.toFixed(2)}
                  </strong>{' '}
                  <span
                    style={{
                      color:
                        simCgpaDiff >= 0 ? 'var(--t-success)' : 'var(--t-danger)',
                    }}
                  >
                    ({simCgpaDiff >= 0 ? '+' : ''}
                    {simCgpaDiff.toFixed(2)})
                  </span>
                  {rankedStudents.length > 1 && (
                    <>
                      {' '}
                      · Rank #{universityRank} → #{projectedRank}
                      {rankDiff !== 0 && (
                        <span
                          className="ml-1"
                          style={{
                            color:
                              rankDiff > 0 ? 'var(--t-success)' : 'var(--t-danger)',
                          }}
                        >
                          ({rankDiff > 0 ? `▲${rankDiff}` : `▼${Math.abs(rankDiff)}`})
                        </span>
                      )}
                    </>
                  )}
                </span>
              )}
            </div>

            {overrideCount > 0 && (
              <button
                type="button"
                onClick={() => setSimulatedTotals({})}
                className="pro-btn-secondary inline-flex h-8 items-center gap-1.5 px-3 text-[12px] font-semibold"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset ({overrideCount})</span>
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="pro-card p-5">
          <p className="text-[12px] font-medium text-[var(--t-text-muted)]">
            {activeSemSummary
              ? `Semester ${activeSemSummary.semester} SGPA`
              : 'Cumulative CGPA'}
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <AnimatedNumber
              value={scopedGpa}
              decimals={2}
              className="font-display text-[32px] leading-none font-bold tracking-[-0.03em] text-[var(--t-masthead)]"
            />
            {rankedStudents.length > 1 && (
              <span
                className="inline-flex items-center font-mono text-[11px] font-semibold tabular-nums"
                style={{
                  color: cgpaDelta >= 0 ? 'var(--t-success)' : 'var(--t-danger)',
                }}
              >
                {cgpaDelta >= 0 ? (
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <ArrowDownRight className="h-3 w-3" aria-hidden="true" />
                )}
                {cgpaDelta >= 0 ? '+' : ''}
                {cgpaDelta.toFixed(2)}
              </span>
            )}
          </div>
          <p className="mt-2 text-[12px] text-[var(--t-text-muted)] tabular-nums">
            CBCS Equiv.{' '}
            <AnimatedNumber value={scopedGpa * 10} decimals={1} suffix="%" />
          </p>
        </div>

        <div className="pro-card p-5">
          <p className="text-[12px] font-medium text-[var(--t-text-muted)]">
            {activeSemSummary
              ? `Sem ${activeSemSummary.semester} Marks`
              : 'Aggregate Marks'}
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <AnimatedNumber
              value={scopedPct}
              decimals={1}
              suffix="%"
              className="font-display text-[32px] leading-none font-bold tracking-[-0.03em] text-[var(--t-text)]"
            />
            {rankedStudents.length > 1 && (
              <span
                className="font-mono text-[11px] font-semibold tabular-nums"
                style={{
                  color: pctDelta >= 0 ? 'var(--t-success)' : 'var(--t-danger)',
                }}
              >
                {pctDelta >= 0 ? '+' : ''}
                {pctDelta.toFixed(1)}%
              </span>
            )}
          </div>
          <p className="mt-2 font-mono text-[12px] text-[var(--t-text-muted)] tabular-nums">
            <AnimatedNumber value={scopedTotalMarks} decimals={0} /> /{' '}
            {scopedMaxMarks}
          </p>
        </div>

        <div className="pro-card p-5">
          <p className="text-[12px] font-medium text-[var(--t-text-muted)]">
            {activeSemSummary
              ? `Sem ${activeSemSummary.semester} Credits`
              : 'Credits Earned'}
          </p>
          <div className="mt-2 flex items-baseline gap-1.5">
            <AnimatedNumber
              value={scopedEarnedCredits}
              decimals={0}
              className="font-display text-[32px] leading-none font-bold tracking-[-0.03em] text-[var(--t-text)]"
            />
            <span className="font-mono text-[14px] text-[var(--t-text-muted)] tabular-nums">
              / {scopedTotalCredits}
            </span>
          </div>
          <p className="mt-2 text-[12px] text-[var(--t-text-muted)]">
            {activeSemSummary
              ? `${activeSemSummary.subjectsCount} papers`
              : `${metrics.completedSemesters} semesters`}
          </p>
        </div>

        <div className="pro-card p-5">
          <p className="text-[12px] font-medium text-[var(--t-text-muted)]">
            Academic Standing
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              className="font-display text-[32px] leading-none font-bold tracking-[-0.03em]"
              style={{
                color:
                  scopedBacklogs === 0 ? 'var(--t-success)' : 'var(--t-danger)',
              }}
            >
              {scopedBacklogs === 0 ? 'Clear' : `${scopedBacklogs} F`}
            </span>
          </div>
          <p className="mt-2 text-[12px] text-[var(--t-text-muted)]">
            {scopedBacklogs === 0
              ? `${scopeRows.length} papers passed`
              : `${scopedBacklogs} below 40 marks`}
          </p>
        </div>
      </section>

      <ResultAnalyticsCharts
        trajectorySeries={trajectorySeries}
        trajectoryMetric={trajectoryMetric}
        onTrajectoryMetricChange={setTrajectoryMetric}
        hasCohortComparison={rankedStudents.length > 1}
        gradeDistributionData={gradeDistributionData}
        selectedGradeFilter={selectedGradeFilter}
        onToggleGradeFilter={(grade) =>
          setSelectedGradeFilter((prev) => (prev === grade ? null : grade))
        }
        onClearGradeFilter={() => setSelectedGradeFilter(null)}
        totalScopePapers={scopeRows.length}
        performanceSignals={performanceSignals}
        onApplyQuickBoost={applyQuickBoost}
        subjectBarsData={subjectBarsData}
        activeTheme={activeTheme}
      />

      <ResultSubjectLedger
        student={student}
        scopeRows={scopeRows}
        filteredRows={filteredRows}
        selectedGradeFilter={selectedGradeFilter}
        subjectQuery={subjectQuery}
        subjectTypeFilter={subjectTypeFilter}
        simulateMode={simulateMode}
        expandedRowKey={expandedRowKey}
        onSubjectQueryChange={setSubjectQuery}
        onSubjectTypeFilterChange={setSubjectTypeFilter}
        onResetFilters={() => {
          setSelectedGradeFilter(null);
          setSubjectQuery('');
          setSubjectTypeFilter('All');
        }}
        onSort={handleSort}
        onToggleExpandRow={(key) =>
          setExpandedRowKey((prev) => (prev === key ? null : key))
        }
        onUpdateSimulatedMark={updateSimulatedMark}
        onApplyQuickBoost={applyQuickBoost}
        onUpdateSubjectCredits={onUpdateSubjectCredits}
        onOpenResourceForSubject={onOpenResourceForSubject}
        activeTheme={activeTheme}
      />

      <ShareCardModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        rankedItem={{
          ...activeRanked,
          student: effectiveStudent,
          metrics: effectiveMetrics,
          universityRank: overrideCount > 0 ? projectedRank : universityRank,
        }}
        activeTheme={activeTheme}
        totalRanked={rankedStudents.length}
      />

      <PrintMarksheetModal
        open={printOpen}
        onClose={() => setPrintOpen(false)}
        student={effectiveStudent}
        defaultSemester={
          selectedSemester === 'all' ? 'ALL' : Number(selectedSemester)
        }
      />
    </div>
  );
}
