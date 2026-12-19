/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Fragment, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDownRight,
  ArrowUpDown,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  ChevronDown,
  Download,
  GitCompare,
  Minus,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Share2,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  NivoDonutChart,
  NivoLineChart,
  NivoStackedBarChart,
} from '../charts/NivoCharts.jsx';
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

const NEXT_GRADE_THRESHOLDS = [
  { min: 90, grade: 'O' },
  { min: 75, grade: 'A+' },
  { min: 65, grade: 'A' },
  { min: 55, grade: 'B+' },
  { min: 50, grade: 'B' },
  { min: 45, grade: 'C' },
  { min: 40, grade: 'P' },
];

const SUBJECT_TYPE_FILTERS = ['All', 'Theory', 'Practical', 'Reappear'];

function getNextGradeGap(total) {
  if (total >= 90) return null;
  for (let i = NEXT_GRADE_THRESHOLDS.length - 1; i >= 0; i--) {
    if (NEXT_GRADE_THRESHOLDS[i].min > total) {
      return {
        targetGrade: NEXT_GRADE_THRESHOLDS[i].grade,
        gap: NEXT_GRADE_THRESHOLDS[i].min - total,
      };
    }
  }
  return null;
}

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

  const effectiveStudent = useMemo(() => {
    if (!activeRanked) return null;
    if (overrideCount === 0) return activeRanked.student;
    return {
      ...activeRanked.student,
      semesters: activeRanked.student.semesters.map((sem) => ({
        ...sem,
        subjects: sem.subjects.map((sub) => {
          const key = `${sem.semester}-${sub.paperCode}`;
          if (!(key in simulatedTotals)) return sub;
          const targetTotal = Math.max(0, Math.min(100, simulatedTotals[key]));
          const nextExternal = Math.max(0, targetTotal - sub.internal);
          const nextInternal =
            targetTotal < sub.internal ? targetTotal : sub.internal;
          return {
            ...sub,
            internal: nextInternal,
            external: nextExternal,
          };
        }),
      })),
    };
  }, [activeRanked, simulatedTotals, overrideCount]);

  const effectiveMetrics = useMemo(() => {
    if (!activeRanked || !effectiveStudent) return null;
    if (overrideCount === 0) return activeRanked.metrics;
    return computeStudentMetrics(effectiveStudent);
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

  const cohortBenchmarks = useMemo(() => {
    if (rankedStudents.length === 0) {
      return { avgCgpa: 0, avgPct: 0, semAvgMap: new Map() };
    }
    const avgCgpa =
      rankedStudents.reduce((acc, r) => acc + r.metrics.cgpa, 0) /
      rankedStudents.length;
    const avgPct =
      rankedStudents.reduce((acc, r) => acc + r.metrics.aggregatePercentage, 0) /
      rankedStudents.length;

    const semBuckets = new Map();
    for (const r of rankedStudents) {
      for (const s of r.metrics.semesterSummaries) {
        const cur = semBuckets.get(s.semester) ?? { sgpaSum: 0, pctSum: 0, count: 0 };
        cur.sgpaSum += s.sgpa;
        cur.pctSum += s.percentage;
        cur.count += 1;
        semBuckets.set(s.semester, cur);
      }
    }
    const semAvgMap = new Map();
    for (const [sem, bucket] of semBuckets.entries()) {
      semAvgMap.set(sem, {
        sgpa: Number((bucket.sgpaSum / bucket.count).toFixed(2)),
        pct: Number((bucket.pctSum / bucket.count).toFixed(1)),
      });
    }
    return { avgCgpa, avgPct, semAvgMap };
  }, [rankedStudents]);

  const scopeRows = useMemo(() => {
    if (!effectiveStudent || !activeRanked) return [];
    const origMap = new Map();
    for (const sem of activeRanked.student.semesters) {
      for (const sub of sem.subjects) {
        origMap.set(`${sem.semester}-${sub.paperCode}`, sub.internal + sub.external);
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
        if (subjectTypeFilter === 'Practical' && row.type !== 'Practical') return false;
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
  }, [scopeRows, selectedGradeFilter, subjectTypeFilter, subjectQuery, sortField, sortAsc]);

  const trajectoryData = useMemo(() => {
    if (!effectiveMetrics) return [];
    return effectiveMetrics.semesterSummaries.map((s) => {
      const bench = cohortBenchmarks.semAvgMap.get(s.semester);
      return {
        semester: s.semester,
        label: `Sem ${s.semester}`,
        sgpa: Number(s.sgpa.toFixed(2)),
        cohortSgpa: bench?.sgpa ?? Number(s.sgpa.toFixed(2)),
        percentage: Number(s.percentage.toFixed(1)),
        cohortPercentage: bench?.pct ?? Number(s.percentage.toFixed(1)),
      };
    });
  }, [effectiveMetrics, cohortBenchmarks]);

  const gradeDistributionData = useMemo(() => {
    const counts = new Map();
    for (const row of scopeRows) {
      counts.set(row.grade, (counts.get(row.grade) ?? 0) + 1);
    }
    const order = ['O', 'A+', 'A', 'B+', 'B', 'C', 'P', 'F'];
    return order
      .filter((g) => (counts.get(g) ?? 0) > 0)
      .map((grade) => ({
        grade,
        count: counts.get(grade) ?? 0,
        color: activeTheme.chart.grades[grade] ?? activeTheme.chart.primary,
      }));
  }, [scopeRows, activeTheme]);

  const subjectBarsData = useMemo(() => {
    return [...scopeRows]
      .sort((a, b) => b.total - a.total)
      .slice(0, 12)
      .map((r) => ({
        code: r.paperCode,
        name: r.subjectName,
        internal: r.internal,
        external: r.external,
        total: r.total,
      }));
  }, [scopeRows]);

  const performanceSignals = useMemo(() => {
    const theoryRows = scopeRows.filter((r) => r.type === 'Theory');
    const practicalRows = scopeRows.filter((r) => r.type === 'Practical');
    const avg = (arr) =>
      arr.length === 0
        ? 0
        : arr.reduce((acc, r) => acc + r.total, 0) / arr.length;

    const closestUpgrade = scopeRows
      .map((r) => ({ row: r, gap: getNextGradeGap(r.total) }))
      .filter((x) => Boolean(x.gap))
      .sort((a, b) => a.gap.gap - b.gap.gap)
      .slice(0, 3);

    return {
      theoryAvg: avg(theoryRows),
      practicalAvg: avg(practicalRows),
      closestUpgrade,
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
  const scopedCbcsPct = scopedGpa * 10;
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

  const trajectorySeries = useMemo(() => {
    if (trajectoryData.length === 0) return [];
    const primaryId = trajectoryMetric === 'sgpa' ? 'Your SGPA' : 'Your %';
    const items = [
      {
        id: primaryId,
        color: activeTheme.chart.primary,
        data: trajectoryData.map((row) => ({
          x: row.label,
          y: row[trajectoryMetric],
        })),
      },
    ];
    if (rankedStudents.length > 1) {
      items.push({
        id: 'Cohort Average',
        color: activeTheme.chart.secondary,
        data: trajectoryData.map((row) => ({
          x: row.label,
          y:
            trajectoryMetric === 'sgpa'
              ? row.cohortSgpa
              : row.cohortPercentage,
        })),
      });
    }
    return items;
  }, [trajectoryData, trajectoryMetric, activeTheme, rankedStudents.length]);

  const simCgpaDiff = metrics.cgpa - baseMetrics.cgpa;
  const rankDiff = universityRank - projectedRank;

  const handleSort = (field) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(field === 'code');
    }
  };

  const updateSimulatedMark = (rowKey, originalTotal, nextVal) => {
    const clamped = Math.max(0, Math.min(100, Math.round(nextVal)));
    setSimulatedTotals((prev) => {
      const next = { ...prev };
      if (clamped === originalTotal) {
        delete next[rowKey];
      } else {
        next[rowKey] = clamped;
      }
      return next;
    });
  };

  const applyQuickBoost = (row, gap) => {
    setSimulateMode(true);
    updateSimulatedMark(row.rowKey, row.originalTotal, row.total + gap.gap);
  };

  return (
    <div className="space-y-6">
      {/* Top Student Profile & Action Header Card */}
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
              <span className="font-mono tabular-nums">Batch {student.batchYear}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono font-semibold text-[var(--t-masthead)] tabular-nums">
                Rank #{overrideCount > 0 ? projectedRank : universityRank}
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-3">
              <h1 className="font-display text-[26px] leading-tight font-bold tracking-[-0.03em] text-[var(--t-masthead)] sm:text-[32px]">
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
                    <option key={r.student.enrollmentNo} value={r.student.enrollmentNo}>
                      {r.student.name} ({r.metrics.cgpa.toFixed(2)})
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* Primary & Utility Capsule Action Bar */}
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
              onClick={() => exportMarksheetCSV(effectiveStudent, selectedSemester)}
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

        {/* Horizontal iOS Capsule Semester Selector */}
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

          {metrics.semesterSummaries.map((sem) => {
            const active = selectedSemester === sem.semester;
            return (
              <button
                key={sem.semester}
                type="button"
                onClick={() =>
                  setSelectedSemester((prev) =>
                    prev === sem.semester ? 'all' : sem.semester
                  )
                }
                className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 text-[12px] font-medium whitespace-nowrap transition-all duration-150 active:scale-[0.96] ${
                  active
                    ? 'bg-[var(--t-accent)] font-semibold text-[var(--t-accent-text)] shadow-xs'
                    : 'bg-[var(--t-surface-alt)] text-[var(--t-text-secondary)] hover:text-[var(--t-masthead)]'
                }`}
              >
                <span>Sem {sem.semester}</span>
                <span className="font-mono text-[11px] opacity-80 tabular-nums">
                  {sem.sgpa.toFixed(2)}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* What-If Simulator Ribbon */}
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

      {/* 4-Column KPI Metric Row */}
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
            CBCS Equiv. <AnimatedNumber value={scopedCbcsPct} decimals={1} suffix="%" />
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
            <AnimatedNumber value={scopedTotalMarks} decimals={0} /> / {scopedMaxMarks}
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
                color: scopedBacklogs === 0 ? 'var(--t-success)' : 'var(--t-danger)',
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

      {/* 2-Column Visual Analytics Grid */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Semester Progression Chart */}
        <div className="pro-card p-5 sm:p-6 xl:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-[16px] font-bold text-[var(--t-masthead)]">
                Semester Progression
              </h2>
              <p className="mt-0.5 text-[12px] text-[var(--t-text-muted)]">
                Performance curve across declared terms
                {rankedStudents.length > 1 ? ' vs. cohort average' : ''}.
              </p>
            </div>
            <div className="inline-flex rounded-full bg-[var(--t-surface-alt)] p-0.5">
              <button
                type="button"
                onClick={() => setTrajectoryMetric('sgpa')}
                className={`rounded-full px-3 py-1 text-[11.5px] font-semibold transition-colors ${
                  trajectoryMetric === 'sgpa'
                    ? 'ios-liquid-pill text-[var(--t-masthead)]'
                    : 'text-[var(--t-text-secondary)]'
                }`}
              >
                SGPA
              </button>
              <button
                type="button"
                onClick={() => setTrajectoryMetric('percentage')}
                className={`rounded-full px-3 py-1 text-[11.5px] font-semibold transition-colors ${
                  trajectoryMetric === 'percentage'
                    ? 'ios-liquid-pill text-[var(--t-masthead)]'
                    : 'text-[var(--t-text-secondary)]'
                }`}
              >
                Percentage
              </button>
            </div>
          </div>

          <div className="mt-5 h-[240px] w-full">
            <NivoLineChart
              series={trajectorySeries}
              activeTheme={activeTheme}
              yMin={0}
              yMax={trajectoryMetric === 'sgpa' ? 10 : 100}
              yDecimals={trajectoryMetric === 'sgpa' ? 2 : 1}
              ySuffix={trajectoryMetric === 'sgpa' ? '' : '%'}
              gridYValues={
                trajectoryMetric === 'sgpa'
                  ? [0, 2.5, 5, 7.5, 10]
                  : [0, 25, 50, 75, 100]
              }
              areaSeriesIds={[
                trajectoryMetric === 'sgpa' ? 'Your SGPA' : 'Your %',
              ]}
              dashedSeriesIds={['Cohort Average']}
              margin={{ top: 12, right: 16, bottom: 26, left: 36 }}
              pointSize={7}
            />
          </div>
        </div>

        {/* Grade Spread + Closest Upgrades */}
        <div className="pro-card flex flex-col justify-between p-5 sm:p-6 xl:col-span-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-[16px] font-bold text-[var(--t-masthead)]">
                Grade Distribution
              </h2>
              <p className="mt-0.5 text-[12px] text-[var(--t-text-muted)]">
                Select any grade to filter the subject ledger.
              </p>
            </div>
            {selectedGradeFilter && (
              <button
                type="button"
                onClick={() => setSelectedGradeFilter(null)}
                className="text-[12px] font-semibold text-[var(--t-accent)] hover:underline"
              >
                Clear ({selectedGradeFilter})
              </button>
            )}
          </div>

          <div className="mt-4 flex items-center gap-4">
            <div className="relative h-[156px] w-[156px] shrink-0">
              <NivoDonutChart
                data={gradeDistributionData}
                activeTheme={activeTheme}
                selectedId={selectedGradeFilter}
                onSelect={(grade) =>
                  setSelectedGradeFilter((prev) =>
                    prev === grade ? null : grade
                  )
                }
              />
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-[20px] font-bold text-[var(--t-masthead)] tabular-nums">
                  {scopeRows.length}
                </span>
                <span className="text-[11px] text-[var(--t-text-muted)]">papers</span>
              </div>
            </div>

            <div className="flex flex-1 flex-wrap gap-1.5">
              {gradeDistributionData.map((item) => (
                <button
                  key={item.grade}
                  type="button"
                  onClick={() =>
                    setSelectedGradeFilter((prev) =>
                      prev === item.grade ? null : item.grade
                    )
                  }
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-semibold transition-all active:scale-[0.96] ${
                    selectedGradeFilter === item.grade
                      ? 'border-[var(--t-accent)] bg-[var(--t-accent-soft)] text-[var(--t-masthead)]'
                      : 'border-[var(--t-border)] bg-[var(--t-surface-alt)] text-[var(--t-text-secondary)] hover:border-[var(--t-border-strong)]'
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="font-mono">{item.grade}</span>
                  <span className="font-mono text-[var(--t-text-muted)] tabular-nums">
                    {item.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {performanceSignals.closestUpgrade.length > 0 && (
            <div className="mt-4 border-t border-[var(--t-border)] pt-3.5">
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-semibold text-[var(--t-masthead)]">
                  Closest Grade Upgrades
                </span>
                <span className="text-[var(--t-text-muted)]">Click to simulate</span>
              </div>
              <div className="mt-2 divide-y divide-[var(--t-border)]">
                {performanceSignals.closestUpgrade.map(({ row, gap }) => (
                  <button
                    key={row.rowKey}
                    type="button"
                    onClick={() => applyQuickBoost(row, gap)}
                    className="flex w-full items-center justify-between gap-2 py-1.5 text-left text-[12px] transition-colors hover:text-[var(--t-accent)]"
                  >
                    <span className="truncate font-medium text-[var(--t-text)]">
                      {row.subjectName}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] font-semibold text-[var(--t-accent)] tabular-nums">
                      +{gap.gap} → {gap.targetGrade}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Internal vs. External Composition Card */}
      <section className="pro-card p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-[16px] font-bold text-[var(--t-masthead)]">
              Internal vs. External Breakdown
            </h2>
            <p className="mt-0.5 text-[12px] text-[var(--t-text-muted)]">
              Top papers in active scope · Dashed line indicates the 40-mark pass threshold.
            </p>
          </div>
          <div className="flex items-center gap-5 text-[12px]">
            <div>
              <span className="text-[var(--t-text-muted)]">Theory Avg </span>
              <AnimatedNumber
                value={performanceSignals.theoryAvg}
                decimals={1}
                className="font-mono font-semibold text-[var(--t-masthead)]"
              />
            </div>
            <div>
              <span className="text-[var(--t-text-muted)]">Practical Avg </span>
              <AnimatedNumber
                value={performanceSignals.practicalAvg}
                decimals={1}
                className="font-mono font-semibold text-[var(--t-masthead)]"
              />
            </div>
          </div>
        </div>

        <div className="mt-4 h-[210px] w-full">
          <NivoStackedBarChart
            data={subjectBarsData}
            activeTheme={activeTheme}
            passThreshold={40}
          />
        </div>
      </section>

      {/* High-Density Subject Marks Ledger */}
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
                onChange={(e) => setSubjectQuery(e.target.value)}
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
                  onClick={() => setSubjectTypeFilter(type)}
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

            {(selectedGradeFilter || subjectQuery || subjectTypeFilter !== 'All') && (
              <button
                type="button"
                onClick={() => {
                  setSelectedGradeFilter(null);
                  setSubjectQuery('');
                  setSubjectTypeFilter('All');
                }}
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
                <th className="px-5 py-3 sm:px-6">
                  <button
                    type="button"
                    onClick={() => handleSort('code')}
                    className="inline-flex items-center gap-1 hover:text-[var(--t-text)]"
                  >
                    <span>Paper</span>
                    <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('credits')}
                    className="inline-flex items-center gap-1 hover:text-[var(--t-text)]"
                  >
                    <span>Cr</span>
                    <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('internal')}
                    className="inline-flex items-center gap-1 hover:text-[var(--t-text)]"
                  >
                    <span>Int</span>
                    <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('external')}
                    className="inline-flex items-center gap-1 hover:text-[var(--t-text)]"
                  >
                    <span>Ext</span>
                    <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('total')}
                    className="inline-flex items-center gap-1 hover:text-[var(--t-text)]"
                  >
                    <span>{simulateMode ? 'Simulate' : 'Total'}</span>
                    <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="px-5 py-3 text-right sm:px-6">Grade</th>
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
                      onClick={() =>
                        setExpandedRowKey((prev) =>
                          prev === row.rowKey ? null : row.rowKey
                        )
                      }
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
                                updateSimulatedMark(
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
                                updateSimulatedMark(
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
                                updateSimulatedMark(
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
                                        <Minus className="h-2.5 w-2.5" aria-hidden="true" />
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
                                        <Plus className="h-2.5 w-2.5" aria-hidden="true" />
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
                                    applyQuickBoost(row, nextGap);
                                  }}
                                  className="pro-btn-secondary inline-flex h-8 items-center gap-1.5 px-3 text-[12px] font-semibold"
                                >
                                  <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--t-accent)]" aria-hidden="true" />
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
                                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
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
