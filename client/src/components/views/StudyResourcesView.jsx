/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  FileQuestion,
  FlaskConical,
  Search,
  Wrench,
  X,
} from 'lucide-react';
import { STUDY_PROGRAMS } from '../../data/studyResources';

const RESOURCE_TABS = [
  { id: 'theory', label: 'Theory' },
  { id: 'lab', label: 'Lab' },
  { id: 'notes', label: 'Notes' },
  { id: 'pyqs', label: 'PYQs' },
  { id: 'practicals', label: 'Practicals' },
];

export function StudyResourcesView({
  deepLinkTarget = null,
  onClearDeepLink = null,
}) {
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [programQuery, setProgramQuery] = useState('');
  const [subjectQuery, setSubjectQuery] = useState('');
  const [selectedSem, setSelectedSem] = useState('ALL');

  const [activeSubject, setActiveSubject] = useState(null);
  const [activeResourceTab, setActiveResourceTab] = useState('theory');
  const [expandedUnit, setExpandedUnit] = useState('UNIT 1');

  useEffect(() => {
    if (!deepLinkTarget) return;

    let matchedProg = null;
    if (deepLinkTarget.programId) {
      matchedProg =
        STUDY_PROGRAMS.find((p) => p.id === deepLinkTarget.programId) ?? null;
    } else if (deepLinkTarget.programmeShort) {
      const clean = deepLinkTarget.programmeShort
        .toUpperCase()
        .replace(/[^A-Z]/g, '');
      matchedProg =
        STUDY_PROGRAMS.find(
          (p) => p.code.toUpperCase().replace(/[^A-Z]/g, '') === clean
        ) ?? null;
    }

    let matchedSub = null;
    const targetCode = (deepLinkTarget.subjectCode || '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '');
    const targetName = (deepLinkTarget.subjectName || '').toLowerCase().trim();

    const searchProgs = matchedProg
      ? [matchedProg, ...STUDY_PROGRAMS]
      : STUDY_PROGRAMS;
    if (targetCode || targetName) {
      for (const prog of searchProgs) {
        const sub = prog.subjects.find((s) => {
          const sCode = s.code.toUpperCase().replace(/[^A-Z0-9]/g, '');
          const sName = s.name.toLowerCase();
          if (targetCode && sCode === targetCode) return true;
          if (
            targetName &&
            (sName.includes(targetName) || targetName.includes(sName))
          ) {
            return true;
          }
          return false;
        });
        if (sub) {
          matchedProg = prog;
          matchedSub = sub;
          break;
        }
      }
    }

    if (matchedProg) {
      setSelectedProgram(matchedProg);
      setSelectedSem(deepLinkTarget.semester || 'ALL');
      setSubjectQuery(
        !matchedSub && deepLinkTarget.subjectName ? deepLinkTarget.subjectName : ''
      );
      const fallbackSub = matchedSub || matchedProg.subjects[0] || null;
      setActiveSubject(fallbackSub);
      setActiveResourceTab('theory');
      setExpandedUnit(fallbackSub?.units[0]?.unit ?? null);
    }

    if (onClearDeepLink) onClearDeepLink();
  }, [deepLinkTarget, onClearDeepLink]);

  const STREAMS = [
    'All Streams',
    'Engineering',
    'Computing',
    'Management',
    'Law',
    'Arts & Media',
    'Medical & Sciences',
    'Design & Education',
  ];

  const streamCounts = useMemo(() => {
    const counts = new Map();
    for (const p of STUDY_PROGRAMS) {
      const cat = p.category || 'Other';
      counts.set(cat, (counts.get(cat) || 0) + 1);
    }
    return counts;
  }, []);

  const filteredPrograms = useMemo(() => {
    const q = programQuery.trim().toLowerCase();
    return STUDY_PROGRAMS.filter((p) => {
      if (selectedCategory !== 'ALL' && p.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        p.code.toLowerCase().includes(q) ||
        p.fullName.toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q) ||
        p.subjects.some(
          (s) =>
            s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q)
        )
      );
    });
  }, [programQuery, selectedCategory]);

  const availableSemesters = useMemo(() => {
    if (!selectedProgram) return [];
    const set = new Set();
    selectedProgram.subjects.forEach((s) => set.add(s.semester));
    return Array.from(set).sort((a, b) => a - b);
  }, [selectedProgram]);

  const filteredSubjects = useMemo(() => {
    if (!selectedProgram) return [];
    const q = subjectQuery.trim().toLowerCase();
    return selectedProgram.subjects.filter((s) => {
      if (selectedSem !== 'ALL' && s.semester !== selectedSem) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q)
      );
    });
  }, [selectedProgram, selectedSem, subjectQuery]);

  const displayedSubject = useMemo(() => {
    if (!selectedProgram) return null;
    if (
      activeSubject &&
      filteredSubjects.some(
        (s) => s.code === activeSubject.code && s.name === activeSubject.name
      )
    ) {
      return activeSubject;
    }
    return filteredSubjects[0] ?? null;
  }, [selectedProgram, activeSubject, filteredSubjects]);

  const handleOpenProgram = (program, initialSem = 'ALL', initialSubject = null) => {
    setSelectedProgram(program);
    setSelectedSem(initialSem);
    setSubjectQuery('');
    const first =
      initialSubject ||
      (initialSem === 'ALL'
        ? program.subjects[0]
        : program.subjects.find((s) => s.semester === initialSem) ||
          program.subjects[0]);
    setActiveSubject(first || null);
    setActiveResourceTab('theory');
    setExpandedUnit(first?.units[0]?.unit ?? null);
  };

  const handleSelectSubject = (subject) => {
    setActiveSubject(subject);
    setActiveResourceTab('theory');
    setExpandedUnit(subject.units[0]?.unit ?? null);
  };

  return (
    <div className="mx-auto w-full max-w-[1120px] min-w-0 px-4 py-6 sm:px-6">
      <AnimatePresence mode="wait">
        {!selectedProgram ? (
          <motion.div
            key="programs-directory"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
            className="space-y-6"
          >
            {/* Unified Page Header */}
            <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <h1 className="font-display text-[30px] leading-tight font-bold tracking-[-0.03em] text-[var(--t-masthead)] sm:text-[34px]">
                  Study Resources
                </h1>
                <p className="mt-1 max-w-xl text-[14px] text-[var(--t-text-secondary)]">
                  Syllabi, labs, notes, and PYQs from Guru Gobind Singh Indraprastha University.
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="pro-card inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-3.5">
                  <span className="font-dot text-[11.5px] tracking-wide whitespace-nowrap uppercase text-[var(--t-text-secondary)]">
                    Program
                  </span>
                  <span className="font-dot text-[12px] font-bold whitespace-nowrap uppercase text-[var(--t-masthead)] tabular-nums">
                    {filteredPrograms.length}
                  </span>
                </div>
              </div>
            </section>

            {/* Unified Directory Filter Bar */}
            <section className="pro-card space-y-3 p-4 sm:px-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--t-text-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    className="pro-input h-9 w-full pr-9 pl-9 text-[13px] placeholder:text-[var(--t-text-muted)]"
                    type="text"
                    value={programQuery}
                    onChange={(e) => setProgramQuery(e.target.value)}
                    placeholder="Search programmes, paper codes, or subjects…"
                    aria-label="Search programmes or subjects"
                  />
                  {programQuery && (
                    <button
                      type="button"
                      onClick={() => setProgramQuery('')}
                      aria-label="Clear search"
                      className="absolute top-1/2 right-2 inline-flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[var(--t-text-muted)] transition-colors hover:text-[var(--t-masthead)]"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
                {(programQuery || selectedCategory !== 'ALL') && (
                  <button
                    type="button"
                    onClick={() => {
                      setProgramQuery('');
                      setSelectedCategory('ALL');
                    }}
                    className="shrink-0 text-[12px] font-semibold text-[var(--t-accent)] hover:underline"
                  >
                    Reset
                  </button>
                )}
              </div>

              {/* Horizontal Stream Pills */}
              <div className="scrollbar-none flex w-full max-w-full items-center gap-1.5 overflow-x-auto pb-0.5">
                {STREAMS.map((stream) => {
                  const value = stream === 'All Streams' ? 'ALL' : stream;
                  const active = selectedCategory === value;
                  const count =
                    stream === 'All Streams'
                      ? STUDY_PROGRAMS.length
                      : streamCounts.get(stream) || 0;
                  return (
                    <button
                      key={stream}
                      type="button"
                      onClick={() => setSelectedCategory(value)}
                      className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-semibold whitespace-nowrap transition-all duration-150 active:scale-[0.96] ${
                        active
                          ? 'bg-[var(--t-masthead)] text-[var(--t-bg)]'
                          : 'bg-[var(--t-surface-alt)] text-[var(--t-text-secondary)] hover:text-[var(--t-masthead)]'
                      }`}
                    >
                      <span>{stream}</span>
                      <span
                        className={`font-mono text-[10px] tabular-nums ${
                          active ? 'opacity-75' : 'text-[var(--t-text-muted)]'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Unified Programme Grid with signature pixel codes & rising hover glow */}
            {filteredPrograms.length === 0 ? (
              <div className="pro-card px-6 py-14 text-center">
                <p className="font-display text-[18px] font-bold text-[var(--t-masthead)]">
                  No matches found
                </p>
                <p className="mt-1.5 text-[13.5px] text-[var(--t-text-secondary)]">
                  Try another subject name, paper code, or switch back to All Streams.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,max(170px,calc((100%-48px)/4))),1fr))] gap-3">
                {filteredPrograms.map((program) => (
                  <button
                    key={program.id}
                    type="button"
                    onClick={() => handleOpenProgram(program)}
                    className="pro-card group relative flex h-32 cursor-pointer flex-col justify-between overflow-hidden p-4 pb-3.5 text-left transition-colors duration-200 hover:border-[var(--t-accent)]"
                  >
                    <span className="relative z-2 line-clamp-2 font-dot text-[26px] leading-[1.02] font-bold text-[var(--t-masthead)] md:text-[28px]">
                      {program.code}
                    </span>
                    <span className="relative z-2 line-clamp-2 text-[12.5px] leading-4 text-[var(--t-text-secondary)] transition-colors duration-300 group-hover:text-[var(--t-masthead)]">
                      {program.fullName}
                    </span>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-full left-0 z-1 aspect-square w-full rounded-full bg-[var(--t-accent)]/35 blur-[3vh] transition-all duration-300 ease-in-out group-hover:top-10"
                    />
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        ) : (
          /* MASTER-DETAIL SPLIT-PANE READER */
          <motion.div
            key={selectedProgram.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
            className="space-y-5"
          >
            {/* Programme Breadcrumb & Semester Filter Bar */}
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedProgram(null);
                    setActiveSubject(null);
                  }}
                  className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--t-accent)] hover:underline"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>All Programmes</span>
                </button>
                <h1 className="mt-1.5 font-display text-[26px] leading-tight font-bold tracking-[-0.03em] text-[var(--t-masthead)] sm:text-[32px]">
                  <span className="font-dot font-bold">{selectedProgram.code}</span>{' '}
                  <span className="text-[var(--t-text-muted)]">—</span>{' '}
                  {selectedProgram.fullName}
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedSem('ALL')}
                  className={`rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-all active:scale-[0.96] ${
                    selectedSem === 'ALL'
                      ? 'bg-[var(--t-masthead)] text-[var(--t-bg)]'
                      : 'bg-[var(--t-surface-alt)] text-[var(--t-text-secondary)] hover:text-[var(--t-masthead)]'
                  }`}
                >
                  All
                </button>
                {availableSemesters.map((sem) => (
                  <button
                    key={sem}
                    type="button"
                    onClick={() => setSelectedSem(sem)}
                    className={`rounded-full px-3.5 py-1.5 font-mono text-[12px] font-semibold transition-all tabular-nums active:scale-[0.96] ${
                      selectedSem === sem
                        ? 'bg-[var(--t-masthead)] text-[var(--t-bg)]'
                        : 'bg-[var(--t-surface-alt)] text-[var(--t-text-secondary)] hover:text-[var(--t-masthead)]'
                    }`}
                  >
                    Sem {sem}
                  </button>
                ))}
              </div>
            </div>

            {/* Split-Pane Card */}
            <div className="pro-card grid min-h-[560px] grid-cols-1 overflow-hidden lg:grid-cols-12 lg:divide-x lg:divide-[var(--t-border)]">
              {/* Left Subject Index */}
              <aside className="border-b border-[var(--t-border)] bg-[var(--t-bg)]/50 lg:col-span-4 lg:border-b-0">
                <div className="border-b border-[var(--t-border)] p-4">
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--t-text-muted)]"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={subjectQuery}
                      onChange={(e) => setSubjectQuery(e.target.value)}
                      placeholder="Filter subjects…"
                      aria-label="Filter subjects"
                      className="pro-input h-9 w-full pr-3 pl-9 text-[12px] placeholder-[var(--t-text-muted)]"
                    />
                  </div>
                </div>

                <div
                  className="max-h-[40vh] divide-y divide-[var(--t-border)] overflow-y-auto lg:max-h-[620px]"
                  data-lenis-prevent
                >
                  {filteredSubjects.length === 0 ? (
                    <p className="p-6 text-center text-[13px] text-[var(--t-text-muted)]">
                      No subjects match your filter.
                    </p>
                  ) : (
                    filteredSubjects.map((subject) => {
                      const isSelected =
                        displayedSubject &&
                        displayedSubject.code === subject.code &&
                        displayedSubject.name === subject.name;
                      return (
                        <button
                          key={`${subject.code}-${subject.name}`}
                          type="button"
                          onClick={() => handleSelectSubject(subject)}
                          className={`flex w-full flex-col gap-1 px-4 py-3.5 text-left transition-colors duration-100 ${
                            isSelected
                              ? 'bg-[var(--t-accent-soft)]'
                              : 'hover:bg-[var(--t-surface-alt)]/60'
                          }`}
                        >
                          <span className="font-mono text-[11px] font-medium text-[var(--t-text-muted)] tabular-nums">
                            Sem {subject.semester} · {subject.code} · {subject.credits} cr
                          </span>
                          <span
                            className={`text-[13px] leading-snug font-semibold ${
                              isSelected
                                ? 'text-[var(--t-accent)]'
                                : 'text-[var(--t-masthead)]'
                            }`}
                          >
                            {subject.name}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </aside>

              {/* Right Subject Reader */}
              <section className="p-5 sm:p-7 lg:col-span-8">
                {displayedSubject ? (
                  <div>
                    <p className="font-mono text-[12px] font-medium text-[var(--t-accent)] tabular-nums">
                      Semester {displayedSubject.semester} · {displayedSubject.code} ·{' '}
                      {displayedSubject.credits} Credits
                    </p>
                    <h2 className="mt-1 font-display text-[22px] leading-tight font-bold tracking-[-0.02em] text-[var(--t-masthead)] sm:text-[26px]">
                      {displayedSubject.name}
                    </h2>

                    <div className="mt-5 inline-flex flex-wrap items-center gap-0.5 rounded-full bg-[var(--t-surface-alt)] p-1">
                      {RESOURCE_TABS.map((tab) => {
                        const active = activeResourceTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveResourceTab(tab.id)}
                            className={`rounded-full px-3.5 py-1.5 text-[12px] font-semibold whitespace-nowrap transition-colors ${
                              active
                                ? 'ios-liquid-pill text-[var(--t-masthead)]'
                                : 'text-[var(--t-text-secondary)] hover:text-[var(--t-masthead)]'
                            }`}
                          >
                            {tab.label}
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-6 space-y-3">
                      {activeResourceTab === 'theory' &&
                        displayedSubject.units.map((unit) => {
                          const isOpen = expandedUnit === unit.unit;
                          return (
                            <div
                              key={unit.unit}
                              className="overflow-hidden rounded-xl border border-[var(--t-border)] bg-[var(--t-bg)]"
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedUnit((prev) =>
                                    prev === unit.unit ? null : unit.unit
                                  )
                                }
                                aria-expanded={isOpen}
                                className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors hover:bg-[var(--t-surface-alt)]/60"
                              >
                                <div>
                                  <span className="font-mono text-[11px] font-semibold text-[var(--t-accent)]">
                                    {unit.unit}
                                  </span>
                                  <p className="mt-0.5 text-[14px] font-semibold text-[var(--t-masthead)]">
                                    {unit.title}
                                  </p>
                                </div>
                                <ChevronDown
                                  className={`h-4 w-4 shrink-0 text-[var(--t-text-muted)] transition-transform duration-150 ${
                                    isOpen ? 'rotate-180 text-[var(--t-accent)]' : ''
                                  }`}
                                  aria-hidden="true"
                                />
                              </button>

                              {isOpen && (
                                <div className="border-t border-[var(--t-border)] bg-[var(--t-surface)] px-5 py-4">
                                  <ul className="space-y-2 text-[13px] leading-relaxed text-[var(--t-text-secondary)]">
                                    {unit.topics.map((topic, i) => (
                                      <li key={i} className="flex items-start gap-2.5">
                                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--t-accent)]" />
                                        <span>{topic}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          );
                        })}

                      {activeResourceTab === 'lab' &&
                        displayedSubject.labs.map((lab, idx) => (
                          <div
                            key={idx}
                            className="flex items-start gap-3.5 rounded-xl border border-[var(--t-border)] bg-[var(--t-bg)] p-4"
                          >
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--t-accent-soft)] text-[var(--t-accent)]">
                              <FlaskConical className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <div>
                              <p className="font-mono text-[11px] font-semibold text-[var(--t-text-muted)]">
                                Experiment {idx + 1}
                              </p>
                              <p className="mt-0.5 text-[13px] text-[var(--t-text)]">
                                {lab}
                              </p>
                            </div>
                          </div>
                        ))}

                      {activeResourceTab === 'notes' &&
                        displayedSubject.notes.map((note, idx) => (
                          <div
                            key={idx}
                            className="rounded-xl border border-[var(--t-border)] bg-[var(--t-bg)] p-5"
                          >
                            <div className="flex items-center gap-2 text-[var(--t-accent)]">
                              <BookOpen className="h-4 w-4" aria-hidden="true" />
                              <h3 className="font-display text-[15px] font-bold text-[var(--t-masthead)]">
                                {note.title}
                              </h3>
                            </div>
                            <p className="mt-2 text-[13px] leading-relaxed text-[var(--t-text-secondary)]">
                              {note.summary}
                            </p>
                            <ul className="mt-3 space-y-1.5 text-[13px] text-[var(--t-text-secondary)]">
                              {note.keyPoints.map((pt, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--t-accent)]" />
                                  <span>{pt}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}

                      {activeResourceTab === 'pyqs' &&
                        displayedSubject.pyqs.map((pyq, idx) => (
                          <div
                            key={idx}
                            className="rounded-xl border border-[var(--t-border)] bg-[var(--t-bg)] p-5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 font-mono text-[12px] font-semibold text-[var(--t-accent)]">
                                <FileQuestion className="h-3.5 w-3.5" aria-hidden="true" />
                                {pyq.year}
                              </span>
                              <span className="font-mono text-[11px] text-[var(--t-text-muted)] tabular-nums">
                                {pyq.marks} Marks
                              </span>
                            </div>
                            <p className="mt-2 text-[13px] leading-relaxed text-[var(--t-text)]">
                              {pyq.question}
                            </p>
                          </div>
                        ))}

                      {activeResourceTab === 'practicals' &&
                        displayedSubject.practicals.map((prac, idx) => (
                          <div
                            key={idx}
                            className="rounded-xl border border-[var(--t-border)] bg-[var(--t-bg)] p-5"
                          >
                            <div className="flex items-center gap-2 text-[var(--t-accent)]">
                              <Wrench className="h-4 w-4" aria-hidden="true" />
                              <h3 className="font-display text-[15px] font-bold text-[var(--t-masthead)]">
                                {prac.title}
                              </h3>
                            </div>
                            <p className="mt-2 text-[13px] text-[var(--t-text-secondary)]">
                              <span className="font-semibold text-[var(--t-masthead)]">
                                Objective:
                              </span>{' '}
                              {prac.objective}
                            </p>
                            <p className="mt-3 rounded-lg border border-[var(--t-border)] bg-[var(--t-surface)] px-3.5 py-2.5 text-[12px] text-[var(--t-text-secondary)]">
                              <span className="font-semibold text-[var(--t-accent)]">
                                Viva Prep:
                              </span>{' '}
                              {prac.vivaQuestion}
                            </p>
                          </div>
                        ))}
                    </div>
                  </div>
                ) : (
                  <p className="py-12 text-center text-[13px] text-[var(--t-text-muted)]">
                    Select a subject on the left to view its syllabus and study materials.
                  </p>
                )}
              </section>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
