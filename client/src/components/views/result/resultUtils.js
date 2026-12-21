/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

const NEXT_GRADE_THRESHOLDS = [
  { min: 90, grade: 'O' },
  { min: 75, grade: 'A+' },
  { min: 65, grade: 'A' },
  { min: 55, grade: 'B+' },
  { min: 50, grade: 'B' },
  { min: 45, grade: 'C' },
  { min: 40, grade: 'P' },
];

export const SUBJECT_TYPE_FILTERS = ['All', 'Theory', 'Practical', 'Reappear'];

export function getNextGradeGap(total) {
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

export function applySimulatedMarks(student, simulatedTotals) {
  if (!student) return null;
  if (Object.keys(simulatedTotals).length === 0) return student;
  return {
    ...student,
    semesters: student.semesters.map((sem) => ({
      ...sem,
      subjects: sem.subjects.map((sub) => {
        const key = `${sem.semester}-${sub.paperCode}`;
        if (!(key in simulatedTotals)) return sub;
        const targetTotal = Math.max(0, Math.min(100, simulatedTotals[key]));
        const nextExternal = Math.max(0, targetTotal - sub.internal);
        const nextInternal =
          targetTotal < sub.internal ? targetTotal : sub.internal;
        return { ...sub, internal: nextInternal, external: nextExternal };
      }),
    })),
  };
}

export function computeCohortBenchmarks(rankedStudents) {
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
      const cur = semBuckets.get(s.semester) ?? {
        sgpaSum: 0,
        pctSum: 0,
        count: 0,
      };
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
}
