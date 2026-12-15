/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo } from 'react';
import { ArrowLeftRight, ArrowUpRight } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

function formatDelta(value, decimals = 2, suffix = '') {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(decimals)}${suffix}`;
}

export function CompareView({
  rankedStudents,
  leftEnrollment,
  rightEnrollment,
  onChangeLeft,
  onChangeRight,
  onSwap,
  onInspectStudent,
  activeTheme,
}) {
  const left = useMemo(
    () =>
      rankedStudents.find((r) => r.student.enrollmentNo === leftEnrollment) ??
      rankedStudents[0],
    [rankedStudents, leftEnrollment]
  );

  const right = useMemo(
    () =>
      rankedStudents.find((r) => r.student.enrollmentNo === rightEnrollment) ??
      rankedStudents[1] ??
      rankedStudents[0],
    [rankedStudents, rightEnrollment]
  );

  const semesterChartData = useMemo(() => {
    if (!left || !right) return [];
    const maxSem = Math.max(
      left.metrics.completedSemesters,
      right.metrics.completedSemesters
    );
    const items = [];
    for (let sem = 1; sem <= maxSem; sem++) {
      const lSem = left.metrics.semesterSummaries.find((s) => s.semester === sem);
      const rSem = right.metrics.semesterSummaries.find((s) => s.semester === sem);
      if (lSem || rSem) {
        items.push({
          label: `Sem ${sem}`,
          leftSgpa: lSem ? Number(lSem.sgpa.toFixed(2)) : null,
          rightSgpa: rSem ? Number(rSem.sgpa.toFixed(2)) : null,
        });
      }
    }
    return items;
  }, [left, right]);

  if (!left || !right) return null;

  const tooltipStyle = {
    backgroundColor: activeTheme.chart.tooltipBg,
    borderColor: activeTheme.chart.tooltipBorder,
    borderRadius: '10px',
    fontSize: '12px',
    color: activeTheme.chart.tooltipText,
    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.12)',
  };

  const cgpaDiff = left.metrics.cgpa - right.metrics.cgpa;

  return (
    <div className="space-y-6">
      <section className="pro-card rounded-xl p-5 sm:p-6">
        <div className="mb-5">
          <h2 className="font-display text-[17px] font-semibold tracking-[-0.015em] text-[var(--t-masthead)]">
            Head-to-Head Comparison
          </h2>
          <p className="mt-0.5 text-[13px] text-[var(--t-text-secondary)]">
            Compare cumulative CGPA, earned credits, and semester trajectories side by side.
          </p>
        </div>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
          <div className="flex-1">
            <label
              htmlFor="compare-student-a"
              className="mb-1.5 flex items-center gap-2 text-[12px] font-semibold text-[var(--t-text-secondary)]"
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: activeTheme.chart.primary }}
                aria-hidden="true"
              />
              <span>Student A</span>
            </label>
            <select
              id="compare-student-a"
              value={left.student.enrollmentNo}
              onChange={(e) => onChangeLeft(e.target.value)}
              className="pro-input h-10 w-full px-3 text-[13px] font-medium"
            >
              {rankedStudents.map((r) => (
                <option key={r.student.enrollmentNo} value={r.student.enrollmentNo}>
                  {r.student.name} · {r.student.collegeShort} ({r.metrics.cgpa.toFixed(2)})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={onSwap}
            aria-label="Swap students"
            title="Swap Student A and Student B"
            className="pro-btn-secondary inline-flex h-10 w-10 shrink-0 items-center justify-center self-center lg:self-auto"
          >
            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="flex-1">
            <label
              htmlFor="compare-student-b"
              className="mb-1.5 flex items-center gap-2 text-[12px] font-semibold text-[var(--t-text-secondary)]"
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: activeTheme.chart.secondary }}
                aria-hidden="true"
              />
              <span>Student B</span>
            </label>
            <select
              id="compare-student-b"
              value={right.student.enrollmentNo}
              onChange={(e) => onChangeRight(e.target.value)}
              className="pro-input h-10 w-full px-3 text-[13px] font-medium"
            >
              {rankedStudents.map((r) => (
                <option key={r.student.enrollmentNo} value={r.student.enrollmentNo}>
                  {r.student.name} · {r.student.collegeShort} ({r.metrics.cgpa.toFixed(2)})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-[var(--t-border)] bg-[var(--t-bg)] p-4">
            <button
              type="button"
              onClick={() => onInspectStudent(left.student.enrollmentNo)}
              className="inline-flex items-center gap-1 text-left text-[13px] font-semibold text-[var(--t-masthead)] transition-colors hover:text-[var(--t-accent)]"
            >
              <span className="truncate">{left.student.name}</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </button>
            <p
              className="mt-1.5 font-mono text-[26px] font-semibold leading-none tabular-nums"
              style={{ color: activeTheme.chart.primary }}
            >
              {left.metrics.cgpa.toFixed(2)}
            </p>
            <p className="mt-1.5 text-[12px] text-[var(--t-text-muted)]">
              {left.metrics.ipuPercentage.toFixed(1)}% · {left.metrics.earnedCredits} credits
            </p>
          </div>

          <div className="flex flex-col items-center justify-center rounded-xl border border-[var(--t-border)] bg-[var(--t-surface-alt)] p-4 text-center">
            <span className="text-[12px] font-medium text-[var(--t-text-secondary)]">
              CGPA Spread (A − B)
            </span>
            <span className="mt-1.5 font-mono text-[26px] font-semibold leading-none text-[var(--t-masthead)] tabular-nums">
              {formatDelta(cgpaDiff, 2)}
            </span>
            <span className="mt-1.5 text-[12px] text-[var(--t-text-muted)]">
              {Math.abs(cgpaDiff) < 0.005
                ? 'Identical CGPA'
                : cgpaDiff > 0
                  ? `${left.student.name.split(' ')[0]} leads`
                  : `${right.student.name.split(' ')[0]} leads`}
            </span>
          </div>

          <div className="rounded-xl border border-[var(--t-border)] bg-[var(--t-bg)] p-4 sm:text-right">
            <button
              type="button"
              onClick={() => onInspectStudent(right.student.enrollmentNo)}
              className="inline-flex items-center gap-1 text-left text-[13px] font-semibold text-[var(--t-masthead)] transition-colors hover:text-[var(--t-accent)] sm:flex-row-reverse"
            >
              <span className="truncate">{right.student.name}</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </button>
            <p
              className="mt-1.5 font-mono text-[26px] font-semibold leading-none tabular-nums"
              style={{ color: activeTheme.chart.secondary }}
            >
              {right.metrics.cgpa.toFixed(2)}
            </p>
            <p className="mt-1.5 text-[12px] text-[var(--t-text-muted)]">
              {right.metrics.ipuPercentage.toFixed(1)}% · {right.metrics.earnedCredits} credits
            </p>
          </div>
        </div>
      </section>

      <section className="pro-card rounded-xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-[16px] font-semibold text-[var(--t-masthead)]">
              Semester-by-Semester SGPA Trajectory
            </h2>
            <p className="mt-0.5 text-[12px] text-[var(--t-text-muted)]">
              Direct progression comparison across completed semesters
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-[12px] text-[var(--t-text-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: activeTheme.chart.primary }}
                aria-hidden="true"
              />
              {left.student.name}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: activeTheme.chart.secondary }}
                aria-hidden="true"
              />
              {right.student.name}
            </span>
          </div>
        </div>

        <div className="mt-5 h-[270px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={semesterChartData}
              margin={{ top: 10, right: 16, left: -16, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={activeTheme.chart.grid} />
              <XAxis
                dataKey="label"
                tick={{ fill: activeTheme.chart.tick, fontSize: 11 }}
                axisLine={{ stroke: activeTheme.chart.grid }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 10]}
                tick={{ fill: activeTheme.chart.tick, fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip contentStyle={tooltipStyle} />
              <Line
                type="monotone"
                dataKey="leftSgpa"
                name={left.student.name}
                stroke={activeTheme.chart.primary}
                strokeWidth={2.5}
                dot={{ r: 4, strokeWidth: 2 }}
                activeDot={{ r: 6 }}
                connectNulls
              />
              <Line
                type="monotone"
                dataKey="rightSgpa"
                name={right.student.name}
                stroke={activeTheme.chart.secondary}
                strokeWidth={2.5}
                dot={{ r: 4, strokeWidth: 2 }}
                activeDot={{ r: 6 }}
                connectNulls
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
