/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  NivoDonutChart,
  NivoLineChart,
  NivoStackedBarChart,
} from '../../charts/NivoCharts.jsx';
import { AnimatedNumber } from '../../ui/AnimatedNumber.jsx';

export function ResultAnalyticsCharts({
  trajectorySeries,
  trajectoryMetric,
  onTrajectoryMetricChange,
  hasCohortComparison,
  gradeDistributionData,
  selectedGradeFilter,
  onToggleGradeFilter,
  onClearGradeFilter,
  totalScopePapers,
  performanceSignals,
  onApplyQuickBoost,
  subjectBarsData,
  activeTheme,
}) {
  return (
    <>
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="pro-card p-5 sm:p-6 xl:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-[16px] font-bold text-[var(--t-masthead)]">
                Semester Progression
              </h2>
              <p className="mt-0.5 text-[12px] text-[var(--t-text-muted)]">
                Performance curve across declared terms
                {hasCohortComparison ? ' vs. cohort average' : ''}.
              </p>
            </div>
            <div className="inline-flex rounded-full bg-[var(--t-surface-alt)] p-0.5">
              {[
                { id: 'sgpa', label: 'SGPA' },
                { id: 'percentage', label: 'Percentage' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTrajectoryMetricChange(item.id)}
                  className={`rounded-full px-3 py-1 text-[11.5px] font-semibold transition-colors ${
                    trajectoryMetric === item.id
                      ? 'ios-liquid-pill text-[var(--t-masthead)]'
                      : 'text-[var(--t-text-secondary)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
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
                onClick={onClearGradeFilter}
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
                onSelect={onToggleGradeFilter}
              />
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-[20px] font-bold text-[var(--t-masthead)] tabular-nums">
                  {totalScopePapers}
                </span>
                <span className="text-[11px] text-[var(--t-text-muted)]">
                  papers
                </span>
              </div>
            </div>

            <div className="flex flex-1 flex-wrap gap-1.5">
              {gradeDistributionData.map((item) => (
                <button
                  key={item.grade}
                  type="button"
                  onClick={() => onToggleGradeFilter(item.grade)}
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
                <span className="text-[var(--t-text-muted)]">
                  Click to simulate
                </span>
              </div>
              <div className="mt-2 divide-y divide-[var(--t-border)]">
                {performanceSignals.closestUpgrade.map(({ row, gap }) => (
                  <button
                    key={row.rowKey}
                    type="button"
                    onClick={() => onApplyQuickBoost(row, gap)}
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
    </>
  );
}
