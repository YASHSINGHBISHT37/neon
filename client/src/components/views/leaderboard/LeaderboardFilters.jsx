/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BookOpen, Building2, GraduationCap, Search } from 'lucide-react';

function FilterPill({ active, activeClassName, label, count, title, onClick }) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-semibold transition-all active:scale-[0.96] ${
        active
          ? activeClassName
          : 'bg-[var(--t-surface-alt)] text-[var(--t-text-secondary)] hover:text-[var(--t-masthead)]'
      }`}
    >
      <span>{label}</span>
      {count !== undefined && (
        <span
          className={`font-mono text-[10px] tabular-nums ${
            active ? 'opacity-75' : 'text-[var(--t-text-muted)]'
          }`}
        >
          {count}
        </span>
      )}
    </button>
  );
}

export function LeaderboardFilters({
  searchQuery,
  onSearchChange,
  selectedInstitute,
  onInstituteChange,
  selectedCourse,
  onCourseChange,
  selectedSemester,
  onSemesterChange,
  institutes,
  availableCourses,
  availableSemesters,
  totalCount,
  filteredCount,
  hasActiveFilters,
  onResetFilters,
}) {
  return (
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
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search student, enrollment, college, branch, or sem (e.g. Sem 3)…"
            aria-label="Search leaderboard"
            className="pro-input h-9 w-full pr-3 pl-9 text-[13px] placeholder-[var(--t-text-muted)]"
          />
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:flex lg:items-center">
          <div className="relative lg:w-[175px]">
            <Building2
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--t-text-muted)]"
              aria-hidden="true"
            />
            <select
              value={selectedInstitute}
              onChange={(e) => onInstituteChange(e.target.value)}
              aria-label="Filter by college"
              className="pro-input h-9 w-full cursor-pointer appearance-none pr-7 pl-8 text-[12.5px] font-medium text-[var(--t-masthead)]"
            >
              <option value="ALL">All Colleges ({totalCount})</option>
              {institutes.map((inst) => (
                <option key={inst.key} value={inst.key}>
                  {inst.key} ({inst.count})
                </option>
              ))}
            </select>
          </div>

          <div className="relative lg:w-[170px]">
            <BookOpen
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--t-text-muted)]"
              aria-hidden="true"
            />
            <select
              value={selectedCourse}
              onChange={(e) => onCourseChange(e.target.value)}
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

          <div className="relative lg:w-[160px]">
            <GraduationCap
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--t-text-muted)]"
              aria-hidden="true"
            />
            <select
              value={selectedSemester === 'ALL' ? 'ALL' : String(selectedSemester)}
              onChange={(e) =>
                onSemesterChange(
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

      {totalCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {institutes.length > 0 && (
              <>
                <FilterPill
                  active={selectedInstitute === 'ALL'}
                  activeClassName="bg-[var(--t-masthead)] text-[var(--t-bg)]"
                  label="All Colleges"
                  onClick={() => onInstituteChange('ALL')}
                />
                {institutes.map((inst) => (
                  <FilterPill
                    key={inst.key}
                    active={selectedInstitute === inst.key}
                    activeClassName="bg-[var(--t-masthead)] text-[var(--t-bg)]"
                    label={inst.key}
                    count={inst.count}
                    title={inst.fullName}
                    onClick={() => onInstituteChange(inst.key)}
                  />
                ))}
              </>
            )}

            {availableCourses.length > 0 && (
              <>
                <span
                  aria-hidden="true"
                  className="mx-1 hidden h-4 w-px bg-[var(--t-border)] sm:inline-block"
                />
                <FilterPill
                  active={selectedCourse === 'ALL'}
                  activeClassName="bg-[var(--t-secondary)] text-white"
                  label="All Courses"
                  onClick={() => onCourseChange('ALL')}
                />
                {availableCourses.map((c) => (
                  <FilterPill
                    key={c.key}
                    active={selectedCourse === c.key}
                    activeClassName="bg-[var(--t-secondary)] text-white"
                    label={c.key}
                    count={c.count}
                    title={c.fullName}
                    onClick={() => onCourseChange(c.key)}
                  />
                ))}
              </>
            )}

            {availableSemesters.length > 0 && (
              <>
                <span
                  aria-hidden="true"
                  className="mx-1 hidden h-4 w-px bg-[var(--t-border)] sm:inline-block"
                />
                <FilterPill
                  active={selectedSemester === 'ALL'}
                  activeClassName="bg-[var(--t-accent)] text-[var(--t-accent-text)]"
                  label="All Sems"
                  onClick={() => onSemesterChange('ALL')}
                />
                {availableSemesters.map((s) => (
                  <FilterPill
                    key={s.semester}
                    active={selectedSemester === s.semester}
                    activeClassName="bg-[var(--t-accent)] text-[var(--t-accent-text)]"
                    label={`Sem ${s.semester}`}
                    onClick={() => onSemesterChange(s.semester)}
                  />
                ))}
              </>
            )}
          </div>

          <div className="flex items-center gap-2.5 text-[11.5px]">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="font-semibold text-[var(--t-accent)] hover:underline"
              >
                Reset
              </button>
            )}
            <span className="font-mono text-[11px] text-[var(--t-text-muted)] tabular-nums">
              {filteredCount} {filteredCount === 1 ? 'student' : 'students'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
