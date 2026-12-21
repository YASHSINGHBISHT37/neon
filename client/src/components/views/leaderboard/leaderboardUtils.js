/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  computeStudentMetrics,
  normalizeStudentCredits,
} from '../../../../../shared/ipuEngine';
import { resolveCollegeInfo } from '../../../../../shared/ipuColleges';
import { resolveProgrammeInfo } from '../../../../../shared/ipuProgrammes';
import { cloudEntryToStudent } from '../../../lib/firebase';

export function buildLeaderboardEntries(rankedStudents, cloudEntries, metricMode) {
  const map = new Map();

  for (const c of cloudEntries) {
    const reconstructed = cloudEntryToStudent(c);
    const normalized = reconstructed
      ? normalizeStudentCredits(reconstructed)
      : null;
    const metrics = normalized ? computeStudentMetrics(normalized) : null;
    const fullRanked =
      normalized && metrics ? { student: normalized, metrics, rank: 0 } : null;

    const collegeInfo = resolveCollegeInfo({
      collegeCode: c.instituteCode,
      enrollmentNo: c.enrollmentNo,
      collegeShort: c.instituteShort,
      collegeName: c.instituteName,
    });
    const progInfo = resolveProgrammeInfo({
      programmeCode: c.programCode,
      enrollmentNo: c.enrollmentNo,
      programmeShort: c.programName,
      programmeName: c.programName,
    });

    map.set(c.enrollmentNo, {
      enrollmentNo: c.enrollmentNo,
      name: c.displayName,
      instituteShort: collegeInfo.short,
      instituteDisplay: collegeInfo.displayWithCode,
      instituteName: collegeInfo.name,
      instituteCode: collegeInfo.code,
      programName: progInfo.short,
      programFullName: progInfo.name,
      programCode: progInfo.code,
      batch: c.batch,
      cgpa: c.cgpa,
      latestSgpa: c.latestSgpa,
      percentage: c.percentage,
      totalCredits: c.totalCredits,
      semesterCount: c.semesterCount,
      semesterSummaries:
        metrics?.semesterSummaries ||
        (Array.isArray(c.semesterSummaries) ? c.semesterSummaries : []),
      topSubjects: Array.isArray(c.topSubjects) ? c.topSubjects : [],
      avatarId: c.avatarId,
      avatarCustom: Boolean(c.avatarCustom),
      source: fullRanked ? 'cloud-full' : 'cloud-summary',
      fullRanked,
    });
  }

  for (const r of rankedStudents) {
    const s = r.student;
    const collegeInfo = resolveCollegeInfo({
      collegeCode: s.collegeCode,
      enrollmentNo: s.enrollmentNo,
      collegeShort: s.collegeShort,
      collegeName: s.collegeName,
    });
    const progInfo = resolveProgrammeInfo({
      programmeCode: s.programmeCode,
      enrollmentNo: s.enrollmentNo,
      programmeShort: s.programmeShort,
      programmeName: s.programmeName,
    });
    const latestSgpa =
      r.metrics.semesterSummaries[r.metrics.semesterSummaries.length - 1]
        ?.sgpa ?? r.metrics.cgpa;

    map.set(s.enrollmentNo, {
      enrollmentNo: s.enrollmentNo,
      name: s.name,
      instituteShort: collegeInfo.short,
      instituteDisplay: collegeInfo.displayWithCode,
      instituteName: collegeInfo.name,
      instituteCode: collegeInfo.code,
      programName: progInfo.short,
      programFullName: progInfo.name,
      programCode: progInfo.code,
      batch: String(s.batchYear),
      cgpa: r.metrics.cgpa,
      latestSgpa,
      percentage: r.metrics.ipuPercentage,
      totalCredits: r.metrics.earnedCredits,
      semesterCount: s.semesters.length,
      semesterSummaries: r.metrics.semesterSummaries,
      topSubjects: [],
      avatarId: s.avatarId ?? map.get(s.enrollmentNo)?.avatarId,
      avatarCustom: Boolean(
        s.avatarCustom ?? map.get(s.enrollmentNo)?.avatarCustom
      ),
      source: 'local-full',
      fullRanked: r,
    });
  }

  return Array.from(map.values()).sort((a, b) => {
    const primaryA = metricMode === 'cgpa' ? a.cgpa : a.latestSgpa;
    const primaryB = metricMode === 'cgpa' ? b.cgpa : b.latestSgpa;
    if (primaryB !== primaryA) return primaryB - primaryA;
    return b.percentage - a.percentage;
  });
}

export function getEntryDisplayMetrics(entry, selectedSemester, metricMode) {
  if (selectedSemester !== 'ALL') {
    const semMatch = (entry.semesterSummaries || []).find(
      (s) => Number(s?.semester) === selectedSemester
    );
    if (semMatch) {
      return {
        score: Number(semMatch.sgpa ?? 0),
        percentage: Number(semMatch.percentage ?? entry.percentage ?? 0),
        label: `Sem ${selectedSemester} SGPA`,
        semSummary: semMatch,
      };
    }
  }
  return {
    score: metricMode === 'cgpa' ? entry.cgpa : entry.latestSgpa,
    percentage: entry.percentage,
    label: metricMode === 'cgpa' ? 'CGPA' : 'Latest SGPA',
    semSummary: null,
  };
}

export function getInstituteKey(entry) {
  return (entry.instituteDisplay || entry.instituteShort || 'GGSIPU').trim();
}

export function filterLeaderboardEntries(
  entries,
  { searchQuery, selectedInstitute, selectedCourse, selectedSemester }
) {
  const q = searchQuery.trim().toLowerCase();
  const semQueryMatch = q.match(/^(?:sem(?:ester)?\s*)(\d{1,2})$/i);
  const semQueryNum = semQueryMatch ? Number(semQueryMatch[1]) : null;

  const list = entries.filter((entry) => {
    if (
      selectedInstitute !== 'ALL' &&
      getInstituteKey(entry) !== selectedInstitute
    ) {
      return false;
    }
    if (
      selectedCourse !== 'ALL' &&
      (entry.programName || '').trim() !== selectedCourse
    ) {
      return false;
    }
    if (selectedSemester !== 'ALL') {
      const hasSem = (entry.semesterSummaries || []).some(
        (s) => Number(s?.semester) === selectedSemester
      );
      if (!hasSem) return false;
    }
    if (!q) return true;
    if (semQueryNum !== null) {
      return (entry.semesterSummaries || []).some(
        (s) => Number(s?.semester) === semQueryNum
      );
    }
    const semText = (entry.semesterSummaries || [])
      .map((s) => `sem ${s.semester} semester ${s.semester}`)
      .join(' ');
    return (
      entry.name.toLowerCase().includes(q) ||
      entry.enrollmentNo.toLowerCase().includes(q) ||
      (entry.instituteDisplay || '').toLowerCase().includes(q) ||
      (entry.instituteShort || '').toLowerCase().includes(q) ||
      (entry.instituteName || '').toLowerCase().includes(q) ||
      (entry.instituteCode || '').toLowerCase().includes(q) ||
      (entry.programName || '').toLowerCase().includes(q) ||
      (entry.programFullName || '').toLowerCase().includes(q) ||
      (entry.programCode || '').toLowerCase().includes(q) ||
      String(entry.batch || '').toLowerCase().includes(q) ||
      semText.includes(q)
    );
  });

  if (selectedSemester !== 'ALL') {
    return [...list].sort((a, b) => {
      const aSem = (a.semesterSummaries || []).find(
        (s) => Number(s?.semester) === selectedSemester
      );
      const bSem = (b.semesterSummaries || []).find(
        (s) => Number(s?.semester) === selectedSemester
      );
      const aSgpa = Number(aSem?.sgpa ?? 0);
      const bSgpa = Number(bSem?.sgpa ?? 0);
      if (bSgpa !== aSgpa) return bSgpa - aSgpa;
      return Number(bSem?.percentage ?? 0) - Number(aSem?.percentage ?? 0);
    });
  }

  return list;
}

export function buildFilterFacets(entries, selectedInstitute, selectedCourse) {
  const instCounts = new Map();
  const courseCounts = new Map();
  const semCounts = new Map();

  for (const e of entries) {
    const instKey = getInstituteKey(e);
    const prevInst = instCounts.get(instKey);
    if (prevInst) prevInst.count += 1;
    else {
      instCounts.set(instKey, {
        key: instKey,
        short: e.instituteShort,
        code: e.instituteCode,
        fullName: e.instituteName || instKey,
        count: 1,
      });
    }

    if (selectedInstitute !== 'ALL' && instKey !== selectedInstitute) continue;

    const courseKey = (e.programName || 'GGSIPU').trim();
    const prevCourse = courseCounts.get(courseKey);
    if (prevCourse) prevCourse.count += 1;
    else {
      courseCounts.set(courseKey, {
        key: courseKey,
        fullName: e.programFullName || courseKey,
        count: 1,
      });
    }

    if (selectedCourse !== 'ALL' && courseKey !== selectedCourse) continue;

    const seen = new Set();
    for (const s of e.semesterSummaries || []) {
      const semNum = Number(s?.semester);
      if (semNum >= 1 && semNum <= 12 && !seen.has(semNum)) {
        seen.add(semNum);
        semCounts.set(semNum, (semCounts.get(semNum) || 0) + 1);
      }
    }
  }

  const byCountThenKey = (a, b) =>
    b.count !== a.count ? b.count - a.count : a.key.localeCompare(b.key);

  return {
    institutes: Array.from(instCounts.values()).sort(byCountThenKey),
    availableCourses: Array.from(courseCounts.values()).sort(byCountThenKey),
    availableSemesters: Array.from(semCounts.entries())
      .map(([semester, count]) => ({ semester, count }))
      .sort((a, b) => a.semester - b.semester),
  };
}
