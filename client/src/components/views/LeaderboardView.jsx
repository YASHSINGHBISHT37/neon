/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeftRight, Globe, GraduationCap, Trophy, X } from 'lucide-react';
import { AvatarPickerModal, ProfileAvatar } from '../ui/ProfileAvatar.jsx';
import { LeaderboardFilters } from './leaderboard/LeaderboardFilters.jsx';
import { LeaderboardProfileDrawer } from './leaderboard/LeaderboardProfileDrawer.jsx';
import { LeaderboardCompareModal } from './leaderboard/LeaderboardCompareModal.jsx';
import { LeaderboardSkeleton } from './leaderboard/LeaderboardSkeleton.jsx';
import {
  buildFilterFacets,
  buildLeaderboardEntries,
  filterLeaderboardEntries,
  getEntryDisplayMetrics,
} from './leaderboard/leaderboardUtils.js';

export function LeaderboardView({
  rankedStudents,
  cloudEntries,
  currentUserEnrollment,
  onInspectStudent,
  onUpdateAvatar,
  onOpenLogin,
  activeTheme,
  isLoading = false,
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

  const entries = useMemo(
    () => buildLeaderboardEntries(rankedStudents, cloudEntries, metricMode),
    [rankedStudents, cloudEntries, metricMode]
  );

  const { institutes, availableCourses, availableSemesters } = useMemo(
    () => buildFilterFacets(entries, selectedInstitute, selectedCourse),
    [entries, selectedInstitute, selectedCourse]
  );

  useEffect(() => {
    if (
      selectedCourse !== 'ALL' &&
      !availableCourses.some((c) => c.key === selectedCourse)
    ) {
      setSelectedCourse('ALL');
    }
  }, [availableCourses, selectedCourse]);

  useEffect(() => {
    if (
      selectedSemester !== 'ALL' &&
      !availableSemesters.some((s) => s.semester === selectedSemester)
    ) {
      setSelectedSemester('ALL');
    }
  }, [availableSemesters, selectedSemester]);

  const filteredEntries = useMemo(
    () =>
      filterLeaderboardEntries(entries, {
        searchQuery,
        selectedInstitute,
        selectedCourse,
        selectedSemester,
      }),
    [entries, searchQuery, selectedInstitute, selectedCourse, selectedSemester]
  );

  const podium = useMemo(
    () =>
      searchQuery.trim() || filteredEntries.length < 3
        ? []
        : filteredEntries.slice(0, 3),
    [filteredEntries, searchQuery]
  );

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    selectedInstitute !== 'ALL' ||
    selectedCourse !== 'ALL' ||
    selectedSemester !== 'ALL';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedInstitute('ALL');
    setSelectedCourse('ALL');
    setSelectedSemester('ALL');
  };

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

  return (
    <div className="mx-auto max-w-[1120px] space-y-6 px-4 py-6 sm:px-6">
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
              {[
                { id: 'cgpa', label: 'CGPA' },
                { id: 'latestSgpa', label: 'Latest SGPA' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMetricMode(m.id)}
                  className={`rounded-[9px] px-3.5 py-1.5 text-[12px] font-semibold whitespace-nowrap transition-all ${
                    metricMode === m.id
                      ? 'bg-[var(--t-surface)] text-[var(--t-masthead)] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                      : 'text-[var(--t-text-secondary)] hover:text-[var(--t-masthead)]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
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

      {isLoading && entries.length === 0 ? (
        <LeaderboardSkeleton />
      ) : (
        <>
          {podium.length === 3 && (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {podium.map((entry, idx) => {
            const { score, percentage } = getEntryDisplayMetrics(
              entry,
              selectedSemester,
              metricMode
            );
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
                      idx === 0
                        ? 'text-[var(--t-accent)]'
                        : 'text-[var(--t-text-muted)]'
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

      <section className="pro-card overflow-hidden">
        <LeaderboardFilters
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedInstitute={selectedInstitute}
          onInstituteChange={setSelectedInstitute}
          selectedCourse={selectedCourse}
          onCourseChange={setSelectedCourse}
          selectedSemester={selectedSemester}
          onSemesterChange={setSelectedSemester}
          institutes={institutes}
          availableCourses={availableCourses}
          availableSemesters={availableSemesters}
          totalCount={entries.length}
          filteredCount={filteredEntries.length}
          hasActiveFilters={hasActiveFilters}
          onResetFilters={resetFilters}
        />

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
              onClick={resetFilters}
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
              const { score, percentage } = getEntryDisplayMetrics(
                entry,
                selectedSemester,
                metricMode
              );
              const barWidth = Math.max(8, Math.min(100, (score / 10) * 100));

              return (
                <motion.div
                  key={entry.enrollmentNo}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.14,
                    delay: Math.min(idx * 0.012, 0.12),
                  }}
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
                            : `${entry.semesterCount} ${entry.semesterCount === 1 ? 'sem' : 'sems'}`}{' '}
                          ·{' '}
                          <span className="font-mono tabular-nums">
                            {entry.enrollmentNo}
                          </span>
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
        </>
      )}

      <LeaderboardProfileDrawer
        activeProfile={activeProfile}
        totalEntries={entries.length}
        canNavigatePeers={filteredEntries.length > 1}
        currentUserEnrollment={currentUserEnrollment}
        onNavigatePeer={navigatePeer}
        onClose={() => setActiveProfileId(null)}
        onOpenAvatarPicker={() => setAvatarPickerOpen(true)}
        onOpenCompare={(id) => handleOpenCompareFor(id)}
        onInspectStudent={onInspectStudent}
        hasAvatarUpdater={Boolean(onUpdateAvatar)}
        activeTheme={activeTheme}
      />

      <LeaderboardCompareModal
        open={compareOpen}
        entries={entries}
        compareLeft={compareLeft}
        compareRight={compareRight}
        onSelectLeft={setCompareLeftId}
        onSelectRight={setCompareRightId}
        onClose={() => setCompareOpen(false)}
        activeTheme={activeTheme}
      />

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
