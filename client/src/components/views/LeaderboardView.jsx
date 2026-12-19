/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeftRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Building2,
  ChevronLeft,
  ChevronRight,
  Globe,
  GraduationCap,
  Search,
  Trophy,
  X,
} from 'lucide-react';
import { NivoLineChart } from '../charts/NivoCharts.jsx';
import {
  computeStudentMetrics,
  normalizeStudentCredits,
} from '../../../../shared/ipuEngine';
import { resolveCollegeInfo } from '../../../../shared/ipuColleges';
import { resolveProgrammeInfo } from '../../../../shared/ipuProgrammes';
import { cloudEntryToStudent } from '../../lib/firebase';
import { AvatarPickerModal, ProfileAvatar } from '../ui/ProfileAvatar.jsx';

export function LeaderboardView({
  rankedStudents,
  cloudEntries,
  currentUserEnrollment,
  onInspectStudent,
  onUpdateAvatar,
  onOpenLogin,
  activeTheme,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [metricMode, setMetricMode] = useState('cgpa');
  const [selectedInstitute, setSelectedInstitute] = useState('ALL');
  const [selectedCourse, setSelectedCourse] = useState('ALL');
  const [selectedSemester, setSelectedSemester] = useState('ALL');
  const [activeProfileId, setActiveProfileId] = useState(null);
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareLeftId, setCompareLeftId] = useState('');
  const [compareRightId, setCompareRightId] = useState('');

  const entries = useMemo(() => {
    const map = new Map();

    for (const c of cloudEntries) {
      const reconstructed = cloudEntryToStudent(c);
      const normalized = reconstructed
        ? normalizeStudentCredits(reconstructed)
        : null;
      const metrics = normalized ? computeStudentMetrics(normalized) : null;
      const fullRanked =
        normalized && metrics
          ? { student: normalized, metrics, rank: 0 }
          : null;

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
        avatarCustom: Boolean(s.avatarCustom ?? map.get(s.enrollmentNo)?.avatarCustom),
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
  }, [rankedStudents, cloudEntries, metricMode]);

  // Auto-discover every college present on the leaderboard with live student counts
  const institutes = useMemo(() => {
    const counts = new Map();
    for (const e of entries) {
      const key = (e.instituteDisplay || e.instituteShort || 'GGSIPU').trim();
      const prev = counts.get(key);
      if (prev) {
        prev.count += 1;
      } else {
        counts.set(key, {
          key,
          short: e.instituteShort,
          code: e.instituteCode,
          fullName: e.instituteName || key,
          count: 1,
        });
      }
    }
    return Array.from(counts.values()).sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return a.key.localeCompare(b.key);
    });
  }, [entries]);

  // Auto-discover every GGSIPU course present (scoped to selected college if chosen)
  const availableCourses = useMemo(() => {
    const counts = new Map();
    for (const e of entries) {
      if (
        selectedInstitute !== 'ALL' &&
        (e.instituteDisplay || e.instituteShort || '').trim() !== selectedInstitute
      ) {
        continue;
      }
      const key = (e.programName || 'GGSIPU').trim();
      const prev = counts.get(key);
      if (prev) {
        prev.count += 1;
      } else {
        counts.set(key, {
          key,
          fullName: e.programFullName || key,
          count: 1,
        });
      }
    }
    return Array.from(counts.values()).sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return a.key.localeCompare(b.key);
    });
  }, [entries, selectedInstitute]);

  // Auto-discover every declared semester (scoped to selected college & course if chosen)
  const availableSemesters = useMemo(() => {
    const counts = new Map();
    for (const e of entries) {
      if (
        selectedInstitute !== 'ALL' &&
        (e.instituteDisplay || e.instituteShort || '').trim() !== selectedInstitute
      ) {
        continue;
      }
      if (
        selectedCourse !== 'ALL' &&
        (e.programName || '').trim() !== selectedCourse
      ) {
        continue;
      }
      const seen = new Set();
      for (const s of e.semesterSummaries || []) {
        const semNum = Number(s?.semester);
        if (semNum >= 1 && semNum <= 12 && !seen.has(semNum)) {
          seen.add(semNum);
          counts.set(semNum, (counts.get(semNum) || 0) + 1);
        }
      }
    }
    return Array.from(counts.entries())
      .map(([semester, count]) => ({ semester, count }))
      .sort((a, b) => a.semester - b.semester);
  }, [entries, selectedInstitute, selectedCourse]);

  // Reset selected course/semester if they no longer exist under the chosen parent filter
  useEffect(() => {
    if (selectedCourse === 'ALL') return;
    if (!availableCourses.some((c) => c.key === selectedCourse)) {
      setSelectedCourse('ALL');
    }
  }, [availableCourses, selectedCourse]);

  useEffect(() => {
    if (selectedSemester === 'ALL') return;
    if (!availableSemesters.some((s) => s.semester === selectedSemester)) {
      setSelectedSemester('ALL');
    }
  }, [availableSemesters, selectedSemester]);

  const getEntryDisplayMetrics = (entry) => {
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
  };

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const semQueryMatch = q.match(/^(?:sem(?:ester)?\s*)(\d{1,2})$/i);
    const semQueryNum = semQueryMatch ? Number(semQueryMatch[1]) : null;

    const list = entries.filter((entry) => {
      if (
        selectedInstitute !== 'ALL' &&
        (entry.instituteDisplay || entry.instituteShort || '').trim() !==
          selectedInstitute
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
  }, [entries, searchQuery, selectedInstitute, selectedCourse, selectedSemester]);

  const podium = useMemo(() => {
    if (searchQuery.trim() || filteredEntries.length < 3) {
      return [];
    }
    return filteredEntries.slice(0, 3);
  }, [filteredEntries, searchQuery]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    selectedInstitute !== 'ALL' ||
    selectedCourse !== 'ALL' ||
    selectedSemester !== 'ALL';

  const activeProfile = useMemo(() => {
    if (!activeProfileId) return null;
    const idx = entries.findIndex((e) => e.enrollmentNo === activeProfileId);
    if (idx === -1) return null;
    const filteredIdx = filteredEntries.findIndex(
      (e) => e.enrollmentNo === activeProfileId
    );
    const entry = entries[idx];
    let topSubjects = Array.isArray(entry.topSubjects)
      ? entry.topSubjects.slice(0, 5)
      : [];
    if (entry.fullRanked) {
      const allSubs = [];
      for (const sem of entry.fullRanked.student.semesters) {
        for (const sub of sem.subjects) {
          allSubs.push({
            ...sub,
            semester: sem.semester,
            total: sub.internal + sub.external,
          });
        }
      }
      topSubjects = allSubs.sort((a, b) => b.total - a.total).slice(0, 5);
    }
    return {
      entry,
      rank: idx + 1,
      filteredRank: filteredIdx >= 0 ? filteredIdx + 1 : idx + 1,
      filteredIdx,
      topSubjects,
    };
  }, [activeProfileId, entries, filteredEntries]);

  const navigatePeer = (dir) => {
    if (!activeProfile || filteredEntries.length <= 1) return;
    const cur =
      activeProfile.filteredIdx >= 0 ? activeProfile.filteredIdx : 0;
    const nextIdx =
      (cur + dir + filteredEntries.length) % filteredEntries.length;
    setActiveProfileId(filteredEntries[nextIdx].enrollmentNo);
  };

  useEffect(() => {
    if (!activeProfileId && !compareOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setActiveProfileId(null);
        setCompareOpen(false);
      } else if (activeProfileId && !compareOpen) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          navigatePeer(1);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          navigatePeer(-1);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeProfileId, compareOpen, activeProfile, filteredEntries]);

  const handleOpenCompareFor = (enrollmentNo, secondId = null) => {
    setCompareLeftId(enrollmentNo);
    const preferred =
      secondId && secondId !== enrollmentNo
        ? entries.find((e) => e.enrollmentNo === secondId)
        : currentUserEnrollment && currentUserEnrollment !== enrollmentNo
          ? entries.find((e) => e.enrollmentNo === currentUserEnrollment)
          : null;
    const other =
      preferred ?? entries.find((e) => e.enrollmentNo !== enrollmentNo);
    setCompareRightId(other?.enrollmentNo ?? '');
    setActiveProfileId(null);
    setCompareOpen(true);
  };

  const compareLeft =
    entries.find((e) => e.enrollmentNo === compareLeftId) ?? entries[0];
  const compareRight =
    entries.find((e) => e.enrollmentNo === compareRightId) ??
    entries.find((e) => e.enrollmentNo !== compareLeft?.enrollmentNo);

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

  const profileTrajectorySeries = useMemo(() => {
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

  const compareNivoSeries = useMemo(() => {
    if (!compareLeft || !compareRight || compareCurveData.length === 0) {
      return [];
    }
    const sameName = compareLeft.name === compareRight.name;
    const leftId = sameName ? `${compareLeft.name} (A)` : compareLeft.name;
    const rightId = sameName ? `${compareRight.name} (B)` : compareRight.name;
    return [
      {
        id: leftId,
        color: activeTheme.chart.primary,
        data: compareCurveData.map((row) => ({
          x: row.sem,
          y: row.left,
        })),
      },
      {
        id: rightId,
        color: activeTheme.chart.secondary,
        data: compareCurveData.map((row) => ({
          x: row.sem,
          y: row.right,
        })),
      },
    ];
  }, [compareLeft, compareRight, compareCurveData, activeTheme]);

  return (
    <div className="mx-auto max-w-[1120px] space-y-6 px-4 py-6 sm:px-6">
      {/* iOS Large Title Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-[30px] leading-tight font-bold tracking-[-0.03em] text-[var(--t-masthead)] sm:text-[34px]">
            Leaderboard
          </h1>
          <p className="mt-1 max-w-xl text-[14px] text-[var(--t-text-secondary)]">
            Updated automatically as students verify results. Tap any student to inspect or compare head-to-head.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {selectedSemester !== 'ALL' ? (
            <div className="inline-flex h-9 items-center gap-2 rounded-full border border-[var(--t-border)] bg-[var(--t-surface)] px-3.5 text-[12px] font-semibold text-[var(--t-accent)]">
              <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ranked by Sem {selectedSemester} SGPA</span>
              <button
                type="button"
                onClick={() => setSelectedSemester('ALL')}
                aria-label="Clear semester filter"
                className="ml-0.5 rounded-full p-0.5 text-[var(--t-text-muted)] hover:bg-[var(--t-surface-alt)] hover:text-[var(--t-masthead)]"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="inline-flex rounded-[12px] border border-[var(--t-border)] bg-[var(--t-surface-alt)] p-1">
              <button
                type="button"
                onClick={() => setMetricMode('cgpa')}
                className={`rounded-[9px] px-3.5 py-1.5 text-[12px] font-semibold whitespace-nowrap transition-all ${
                  metricMode === 'cgpa'
                    ? 'bg-[var(--t-surface)] text-[var(--t-masthead)] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                    : 'text-[var(--t-text-secondary)] hover:text-[var(--t-masthead)]'
                }`}
              >
                CGPA
              </button>
              <button
                type="button"
                onClick={() => setMetricMode('latestSgpa')}
                className={`rounded-[9px] px-3.5 py-1.5 text-[12px] font-semibold whitespace-nowrap transition-all ${
                  metricMode === 'latestSgpa'
                    ? 'bg-[var(--t-surface)] text-[var(--t-masthead)] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                    : 'text-[var(--t-text-secondary)] hover:text-[var(--t-masthead)]'
                }`}
              >
                Latest SGPA
              </button>
            </div>
          )}

          {entries.length >= 2 && (
            <button
              type="button"
              onClick={() =>
                handleOpenCompareFor(
                  (filteredEntries[0] || entries[0]).enrollmentNo
                )
              }
              className="pro-btn-secondary inline-flex h-9 items-center gap-1.5 px-4 text-[12px] font-semibold whitespace-nowrap"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Compare Peers</span>
            </button>
          )}
        </div>
      </section>

      {/* Top 3 Performers Cards (adapts dynamically to active College & Semester filter) */}
      {podium.length === 3 && (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {podium.map((entry, idx) => {
            const { score, percentage } = getEntryDisplayMetrics(entry);
            const isLeader = idx === 0;
            return (
              <button
                key={entry.enrollmentNo}
                type="button"
                onClick={() => setActiveProfileId(entry.enrollmentNo)}
                className="pro-card group flex flex-col justify-between p-5 text-left transition-colors duration-150 hover:border-[var(--t-accent)]"
              >
                <div className="flex w-full items-center justify-between gap-2 text-[12px]">
                  <span
                    className={`font-mono font-bold tabular-nums ${
                      isLeader ? 'text-[var(--t-accent)]' : 'text-[var(--t-text-muted)]'
                    }`}
                  >
                    {selectedSemester !== 'ALL'
                      ? `Sem ${selectedSemester} #${idx + 1}`
                      : `Rank #${idx + 1}`}
                  </span>
                  <span className="truncate text-[var(--t-text-muted)]">
                    {entry.instituteDisplay} · {entry.programName}
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <ProfileAvatar
                      avatarId={entry.avatarId}
                      avatarCustom={entry.avatarCustom}
                      enrollmentNo={entry.enrollmentNo}
                      name={entry.name}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-display text-[16.5px] font-bold text-[var(--t-masthead)] transition-colors group-hover:text-[var(--t-accent)]">
                        {entry.name}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-[11px] text-[var(--t-text-muted)] tabular-nums">
                        {entry.enrollmentNo} · {percentage.toFixed(1)}%
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 font-display text-[26px] leading-none font-bold tracking-[-0.03em] text-[var(--t-masthead)] tabular-nums">
                    {score.toFixed(2)}
                  </span>
                </div>
              </button>
            );
          })}
        </section>
      )}

      {/* Main Directory Card */}
      <section className="pro-card overflow-hidden">
        {/* Search & Dynamic College + Semester Filter Controls */}
        <div className="space-y-3 border-b border-[var(--t-border)] px-5 py-4 sm:px-6">
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--t-text-muted)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search student, enrollment, college, branch, or sem (e.g. Sem 3)…"
                aria-label="Search leaderboard"
                className="pro-input h-9 w-full pr-3 pl-9 text-[13px] placeholder-[var(--t-text-muted)]"
              />
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:flex lg:items-center">
              {/* Auto-discovering College Dropdown */}
              <div className="relative lg:w-[175px]">
                <Building2
                  className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--t-text-muted)]"
                  aria-hidden="true"
                />
                <select
                  value={selectedInstitute}
                  onChange={(e) => setSelectedInstitute(e.target.value)}
                  aria-label="Filter by college"
                  className="pro-input h-9 w-full cursor-pointer appearance-none pr-7 pl-8 text-[12.5px] font-medium text-[var(--t-masthead)]"
                >
                  <option value="ALL">
                    All Colleges ({entries.length})
                  </option>
                  {institutes.map((inst) => (
                    <option key={inst.key} value={inst.key}>
                      {inst.key} ({inst.count})
                    </option>
                  ))}
                </select>
              </div>

              {/* Auto-discovering Course Dropdown */}
              <div className="relative lg:w-[170px]">
                <BookOpen
                  className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--t-text-muted)]"
                  aria-hidden="true"
                />
                <select
                  value={selectedCourse}
                  onChange={(e) => setSelectedCourse(e.target.value)}
                  aria-label="Filter by course"
                  className="pro-input h-9 w-full cursor-pointer appearance-none pr-7 pl-8 text-[12.5px] font-medium text-[var(--t-masthead)]"
                >
                  <option value="ALL">All Courses</option>
                  {availableCourses.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.key} ({c.count})
                    </option>
                  ))}
                </select>
              </div>

              {/* Auto-discovering Semester Dropdown */}
              <div className="relative lg:w-[160px]">
                <GraduationCap
                  className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--t-text-muted)]"
                  aria-hidden="true"
                />
                <select
                  value={selectedSemester === 'ALL' ? 'ALL' : String(selectedSemester)}
                  onChange={(e) =>
                    setSelectedSemester(
                      e.target.value === 'ALL' ? 'ALL' : Number(e.target.value)
                    )
                  }
                  aria-label="Filter by semester"
                  className="pro-input h-9 w-full cursor-pointer appearance-none pr-7 pl-8 text-[12.5px] font-medium text-[var(--t-masthead)]"
                >
                  <option value="ALL">All Semesters</option>
                  {availableSemesters.map((s) => (
                    <option key={s.semester} value={String(s.semester)}>
                      Semester {s.semester} ({s.count})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Quick-tap College, Course & Semester Filter Pills */}
          {entries.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {institutes.length > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setSelectedInstitute('ALL')}
                      className={`rounded-full px-2.5 py-1 text-[11.5px] font-semibold transition-all active:scale-[0.96] ${
                        selectedInstitute === 'ALL'
                          ? 'bg-[var(--t-masthead)] text-[var(--t-bg)]'
                          : 'bg-[var(--t-surface-alt)] text-[var(--t-text-secondary)] hover:text-[var(--t-masthead)]'
                      }`}
                    >
                      All Colleges
                    </button>
                    {institutes.map((inst) => {
                      const active = selectedInstitute === inst.key;
                      return (
                        <button
                          key={inst.key}
                          type="button"
                          title={inst.fullName}
                          onClick={() => setSelectedInstitute(inst.key)}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-semibold transition-all active:scale-[0.96] ${
                            active
                              ? 'bg-[var(--t-masthead)] text-[var(--t-bg)]'
                              : 'bg-[var(--t-surface-alt)] text-[var(--t-text-secondary)] hover:text-[var(--t-masthead)]'
                          }`}
                        >
                          <span>{inst.key}</span>
                          <span
                            className={`font-mono text-[10px] tabular-nums ${
                              active ? 'opacity-75' : 'text-[var(--t-text-muted)]'
                            }`}
                          >
                            {inst.count}
                          </span>
                        </button>
                      );
                    })}
                  </>
                )}

                {availableCourses.length > 0 && (
                  <>
                    <span
                      aria-hidden="true"
                      className="mx-1 hidden h-4 w-px bg-[var(--t-border)] sm:inline-block"
                    />
                    <button
                      type="button"
                      onClick={() => setSelectedCourse('ALL')}
                      className={`rounded-full px-2.5 py-1 text-[11.5px] font-semibold transition-all active:scale-[0.96] ${
                        selectedCourse === 'ALL'
                          ? 'bg-[var(--t-secondary)] text-white'
                          : 'bg-[var(--t-surface-alt)] text-[var(--t-text-secondary)] hover:text-[var(--t-masthead)]'
                      }`}
                    >
                      All Courses
                    </button>
                    {availableCourses.map((c) => {
                      const active = selectedCourse === c.key;
                      return (
                        <button
                          key={c.key}
                          type="button"
                          title={c.fullName}
                          onClick={() => setSelectedCourse(c.key)}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-semibold transition-all active:scale-[0.96] ${
                            active
                              ? 'bg-[var(--t-secondary)] text-white'
                              : 'bg-[var(--t-surface-alt)] text-[var(--t-text-secondary)] hover:text-[var(--t-masthead)]'
                          }`}
                        >
                          <span>{c.key}</span>
                          <span
                            className={`font-mono text-[10px] tabular-nums ${
                              active ? 'opacity-75' : 'text-[var(--t-text-muted)]'
                            }`}
                          >
                            {c.count}
                          </span>
                        </button>
                      );
                    })}
                  </>
                )}

                {availableSemesters.length > 0 && (
                  <>
                    <span
                      aria-hidden="true"
                      className="mx-1 hidden h-4 w-px bg-[var(--t-border)] sm:inline-block"
                    />
                    <button
                      type="button"
                      onClick={() => setSelectedSemester('ALL')}
                      className={`rounded-full px-2.5 py-1 text-[11.5px] font-semibold transition-all active:scale-[0.96] ${
                        selectedSemester === 'ALL'
                          ? 'bg-[var(--t-accent)] text-[var(--t-accent-text)]'
                          : 'bg-[var(--t-surface-alt)] text-[var(--t-text-secondary)] hover:text-[var(--t-masthead)]'
                      }`}
                    >
                      All Sems
                    </button>
                    {availableSemesters.map((s) => {
                      const active = selectedSemester === s.semester;
                      return (
                        <button
                          key={s.semester}
                          type="button"
                          onClick={() => setSelectedSemester(s.semester)}
                          className={`rounded-full px-2.5 py-1 text-[11.5px] font-semibold transition-all active:scale-[0.96] ${
                            active
                              ? 'bg-[var(--t-accent)] text-[var(--t-accent-text)]'
                              : 'bg-[var(--t-surface-alt)] text-[var(--t-text-secondary)] hover:text-[var(--t-masthead)]'
                          }`}
                        >
                          Sem {s.semester}
                        </button>
                      );
                    })}
                  </>
                )}
              </div>

              <div className="flex items-center gap-2.5 text-[11.5px]">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedInstitute('ALL');
                      setSelectedCourse('ALL');
                      setSelectedSemester('ALL');
                    }}
                    className="font-semibold text-[var(--t-accent)] hover:underline"
                  >
                    Reset
                  </button>
                )}
                <span className="font-mono text-[11px] text-[var(--t-text-muted)] tabular-nums">
                  {filteredEntries.length}{' '}
                  {filteredEntries.length === 1 ? 'student' : 'students'}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Rows */}
        {entries.length === 0 ? (
          <div className="mx-auto max-w-md px-6 py-16 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--t-accent-soft)] text-[var(--t-accent)]">
              <Trophy className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-[20px] font-bold text-[var(--t-masthead)]">
              No students ranked yet
            </h2>
            <p className="mt-2 text-[14px] text-[var(--t-text-secondary)]">
              Sign in through the IPU Portal to appear on the cohort leaderboard.
            </p>
            <button
              type="button"
              onClick={onOpenLogin}
              className="pro-btn-primary mt-6 inline-flex h-10 items-center gap-2 px-5 text-[13px] font-semibold"
            >
              <Globe className="h-4 w-4" aria-hidden="true" />
              <span>Sign in to IPU Portal</span>
            </button>
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-[14px] font-medium text-[var(--t-text)]">
              No students match the selected filters
              {searchQuery.trim() ? ` (“${searchQuery.trim()}”)` : ''}.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedInstitute('ALL');
                setSelectedCourse('ALL');
                setSelectedSemester('ALL');
              }}
              className="mt-2 text-[13px] font-semibold text-[var(--t-accent)] hover:underline"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[var(--t-border)]">
            {filteredEntries.map((entry, idx) => {
              const displayRank =
                selectedInstitute !== 'ALL' ||
                selectedCourse !== 'ALL' ||
                selectedSemester !== 'ALL'
                  ? idx + 1
                  : entries.findIndex(
                      (e) => e.enrollmentNo === entry.enrollmentNo
                    ) + 1;
              const isCurrentUser = currentUserEnrollment === entry.enrollmentNo;
              const { score, percentage } = getEntryDisplayMetrics(entry);
              const barWidth = Math.max(8, Math.min(100, (score / 10) * 100));

              return (
                <motion.div
                  key={entry.enrollmentNo}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.14, delay: Math.min(idx * 0.012, 0.12) }}
                  onClick={() => setActiveProfileId(entry.enrollmentNo)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveProfileId(entry.enrollmentNo);
                    }
                  }}
                  className={`group flex cursor-pointer items-center justify-between gap-4 px-5 py-3.5 transition-colors duration-100 hover:bg-[var(--t-surface-alt)]/55 sm:px-6 ${
                    isCurrentUser ? 'bg-[var(--t-accent-soft)]/50' : ''
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span
                      className={`w-9 shrink-0 font-mono text-[13px] font-bold tabular-nums ${
                        displayRank <= 3
                          ? 'text-[var(--t-accent)]'
                          : 'text-[var(--t-text-muted)]'
                      }`}
                    >
                      #{String(displayRank).padStart(2, '0')}
                    </span>

                    <ProfileAvatar
                      avatarId={entry.avatarId}
                      avatarCustom={entry.avatarCustom}
                      enrollmentNo={entry.enrollmentNo}
                      name={entry.name}
                      size="sm"
                      className="hidden sm:inline-flex"
                    />

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-[14px] font-semibold text-[var(--t-masthead)] transition-colors group-hover:text-[var(--t-accent)]">
                          {entry.name}
                        </p>
                        {isCurrentUser && (
                          <span className="font-mono text-[11px] font-semibold text-[var(--t-accent)]">
                            You
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-[12px] text-[var(--t-text-muted)]">
                        {entry.instituteDisplay} · {entry.programName}
                        <span className="hidden sm:inline">
                          {' '}
                          ·{' '}
                          {selectedSemester !== 'ALL'
                            ? `Sem ${selectedSemester}`
                            : `${entry.semesterCount} ${entry.semesterCount === 1 ? 'sem' : 'sems'}`}
                          {' '}·{' '}
                          <span className="font-mono tabular-nums">{entry.enrollmentNo}</span>
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-4">
                    <div className="hidden w-24 md:block">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--t-surface-alt)]">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${barWidth}%`,
                            backgroundColor:
                              displayRank === 1
                                ? activeTheme.vars.accent
                                : activeTheme.chart.primary,
                          }}
                        />
                      </div>
                    </div>

                    {entries.length >= 2 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenCompareFor(entry.enrollmentNo);
                        }}
                        className="pro-btn-secondary hidden h-8 items-center gap-1.5 px-2.5 text-[11px] font-semibold sm:inline-flex"
                      >
                        <ArrowLeftRight className="h-3 w-3" aria-hidden="true" />
                        <span>Compare</span>
                      </button>
                    )}

                    <div className="w-16 text-right">
                      <p className="font-display text-[18px] leading-none font-bold text-[var(--t-masthead)] tabular-nums">
                        {score.toFixed(2)}
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-[var(--t-text-muted)] tabular-nums">
                        {percentage.toFixed(1)}%
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>

      {/* Slide-Over Profile Drawer */}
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
            onClick={() => setActiveProfileId(null)}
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
                    Rank #{activeProfile.rank} of {entries.length}
                  </span>
                  {entries.length > 1 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>
                        Top{' '}
                        {Math.max(
                          1,
                          Math.round((activeProfile.rank / entries.length) * 100)
                        )}
                        %
                      </span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  {filteredEntries.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => navigatePeer(-1)}
                        aria-label="Previous student"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--t-border)] bg-[var(--t-bg)] text-[var(--t-text-secondary)] hover:text-[var(--t-text)]"
                      >
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigatePeer(1)}
                        aria-label="Next student"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--t-border)] bg-[var(--t-bg)] text-[var(--t-text-secondary)] hover:text-[var(--t-text)]"
                      >
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveProfileId(null)}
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
                      Boolean(onUpdateAvatar) &&
                      currentUserEnrollment === activeProfile.entry.enrollmentNo
                    }
                    onClick={
                      onUpdateAvatar &&
                      currentUserEnrollment === activeProfile.entry.enrollmentNo
                        ? () => setAvatarPickerOpen(true)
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
                    { label: 'CGPA', value: activeProfile.entry.cgpa.toFixed(2), highlight: true },
                    { label: 'Latest SGPA', value: activeProfile.entry.latestSgpa.toFixed(2), highlight: false },
                    { label: 'CBCS %', value: `${activeProfile.entry.percentage.toFixed(1)}%`, highlight: false },
                    { label: 'Credits', value: `${activeProfile.entry.totalCredits}`, highlight: false },
                  ].map((kpi) => (
                    <div key={kpi.label} className="rounded-xl border border-[var(--t-border)] bg-[var(--t-bg)] p-4">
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
                          series={profileTrajectorySeries}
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
                              {Number(s.percentage ?? 0).toFixed(1)}% · {s.earnedCredits} cr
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
                              {sub.paperCode} · Sem {sub.semester} · {sub.credits} cr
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
                {entries.length >= 2 && (
                  <button
                    type="button"
                    onClick={() =>
                      handleOpenCompareFor(activeProfile.entry.enrollmentNo)
                    }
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
                      setActiveProfileId(null);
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

      {/* Head-to-Head Compare Modal */}
      <AnimatePresence>
        {compareOpen && compareLeft && compareRight && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Compare two students"
            onClick={() => setCompareOpen(false)}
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
                  onClick={() => setCompareOpen(false)}
                  aria-label="Close compare modal"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--t-text-muted)] hover:bg-[var(--t-surface-alt)] hover:text-[var(--t-text)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="flex items-center gap-2 text-[12px] font-semibold text-[var(--t-accent)]">
                    <ProfileAvatar
                      avatarId={compareLeft.avatarId}
                      avatarCustom={compareLeft.avatarCustom}
                      enrollmentNo={compareLeft.enrollmentNo}
                      name={compareLeft.name}
                      size="xs"
                    />
                    <span>Student A</span>
                  </label>
                  <select
                    value={compareLeft.enrollmentNo}
                    onChange={(e) => setCompareLeftId(e.target.value)}
                    className="pro-input mt-1.5 h-9 w-full px-3 text-[12px] font-medium"
                  >
                    {entries.map((e) => (
                      <option key={e.enrollmentNo} value={e.enrollmentNo}>
                        {e.name} ({e.cgpa.toFixed(2)} CGPA)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="flex items-center gap-2 text-[12px] font-semibold text-[var(--t-secondary)]">
                    <ProfileAvatar
                      avatarId={compareRight.avatarId}
                      avatarCustom={compareRight.avatarCustom}
                      enrollmentNo={compareRight.enrollmentNo}
                      name={compareRight.name}
                      size="xs"
                    />
                    <span>Student B</span>
                  </label>
                  <select
                    value={compareRight.enrollmentNo}
                    onChange={(e) => setCompareRightId(e.target.value)}
                    className="pro-input mt-1.5 h-9 w-full px-3 text-[12px] font-medium"
                  >
                    {entries.map((e) => (
                      <option key={e.enrollmentNo} value={e.enrollmentNo}>
                        {e.name} ({e.cgpa.toFixed(2)} CGPA)
                      </option>
                    ))}
                  </select>
                </div>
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
                      <span className="text-[var(--t-text-muted)]">{row.label}</span>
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
      {onUpdateAvatar && activeProfile && (
        <AvatarPickerModal
          open={avatarPickerOpen}
          onClose={() => setAvatarPickerOpen(false)}
          selectedAvatarId={activeProfile.entry.avatarId}
          avatarCustom={activeProfile.entry.avatarCustom}
          enrollmentNo={activeProfile.entry.enrollmentNo}
          studentName={activeProfile.entry.name}
          onSave={(nextId) =>
            onUpdateAvatar(activeProfile.entry.enrollmentNo, nextId)
          }
        />
      )}
    </div>
  );
}
