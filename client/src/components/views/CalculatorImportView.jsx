/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from 'react';
import { AlertCircle, Plus, Trash2, Upload } from 'lucide-react';
import {
  decodeEnrollmentNumber,
  getGGSIPUGrade,
  GGSIPU_GRADE_TABLE,
} from '../../../../shared/ipuEngine';

export function CalculatorImportView({
  initialMode = 'calculator',
  prefillEnrollment = '',
  onImportStudent,
}) {
  const [mode, setMode] = useState(initialMode);
  const [rows, setRows] = useState([
    { id: '1', code: '', name: '', credits: 4, internal: 0, external: 0 },
  ]);

  // Target CGPA planner
  const [currentCgpa, setCurrentCgpa] = useState('');
  const [completedCredits, setCompletedCredits] = useState('');
  const [upcomingCredits, setUpcomingCredits] = useState('22');
  const [targetCgpa, setTargetCgpa] = useState('');

  // Custom Paste Importer
  const [importEnrollment, setImportEnrollment] = useState(prefillEnrollment);
  const [importName, setImportName] = useState('');
  const [importSemester, setImportSemester] = useState('1');
  const [importSession, setImportSession] = useState('');
  const [rawPaste, setRawPaste] = useState('');
  const [importError, setImportError] = useState(null);

  const calcResult = useMemo(() => {
    let totalMarks = 0;
    let totalCredits = 0;
    let earnedCredits = 0;
    let weightedPoints = 0;
    let backlogs = 0;
    let validRows = 0;

    for (const r of rows) {
      if (!r.code && !r.name && r.internal === 0 && r.external === 0) continue;
      validRows += 1;
      const sum = Math.max(0, Math.min(100, r.internal + r.external));
      const g = getGGSIPUGrade(sum);
      totalMarks += sum;
      totalCredits += r.credits;
      weightedPoints += g.points * r.credits;
      if (g.passed) earnedCredits += r.credits;
      else backlogs += 1;
    }

    const sgpa = totalCredits > 0 ? weightedPoints / totalCredits : 0;
    const pct = validRows > 0 ? totalMarks / validRows : 0;
    return {
      sgpa,
      cbcsPct: sgpa * 10,
      pct,
      totalMarks,
      maxMarks: validRows * 100,
      totalCredits,
      earnedCredits,
      backlogs,
    };
  }, [rows]);

  const targetAnalysis = useMemo(() => {
    if (!currentCgpa || !completedCredits || !upcomingCredits || !targetCgpa) {
      return null;
    }
    const cur = Number(currentCgpa);
    const done = Number(completedCredits);
    const next = Number(upcomingCredits);
    const goal = Number(targetCgpa);
    if (
      !Number.isFinite(cur) ||
      !Number.isFinite(done) ||
      !Number.isFinite(next) ||
      !Number.isFinite(goal) ||
      next <= 0 ||
      done < 0
    ) {
      return null;
    }
    const required = (goal * (done + next) - cur * done) / next;
    return {
      required,
      achievable: required <= 10 && required >= 0,
    };
  }, [currentCgpa, completedCredits, upcomingCredits, targetCgpa]);

  const parsedImportSubjects = useMemo(() => {
    const lines = rawPaste
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const subjects = [];
    for (const line of lines) {
      const parts = line.split(/[,\t|]+/).map((p) => p.trim());
      if (parts.length >= 5) {
        const credits = Math.max(1, Math.min(12, Number(parts[2]) || 4));
        const internal = Math.max(0, Math.min(100, Number(parts[3]) || 0));
        const external = Math.max(0, Math.min(100, Number(parts[4]) || 0));
        const name = parts[1];
        subjects.push({
          paperCode: parts[0].toUpperCase(),
          subjectName: name,
          credits,
          internal,
          external,
          type:
            /lab|practical|workshop|viva|project/i.test(name) || credits <= 2
              ? 'Practical'
              : 'Theory',
        });
      }
    }
    return subjects;
  }, [rawPaste]);

  const handleAddRow = () => {
    setRows((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        code: '',
        name: '',
        credits: 4,
        internal: 0,
        external: 0,
      },
    ]);
  };

  const handleUpdateRow = (id, field, value) => {
    setRows((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        if (field === 'code' || field === 'name') {
          return { ...row, [field]: value };
        }
        const num = Math.max(0, Math.min(100, Number(value) || 0));
        return { ...row, [field]: num };
      })
    );
  };

  const handleImportSubmit = (e) => {
    e.preventDefault();
    setImportError(null);
    const cleanEnr = importEnrollment.replace(/\D/g, '');
    if (cleanEnr.length !== 11) {
      setImportError('Enter a valid 11-digit GGSIPU enrollment number.');
      return;
    }
    if (!importName.trim()) {
      setImportError('Enter the student name as shown on the marksheet.');
      return;
    }
    if (parsedImportSubjects.length === 0) {
      setImportError(
        'Paste at least one subject row in format: Code, Subject Name, Credits, Internal, External.'
      );
      return;
    }

    const decoded = decodeEnrollmentNumber(cleanEnr);
    const student = {
      enrollmentNo: cleanEnr,
      name: importName.trim(),
      collegeCode: decoded?.collegeCode ?? cleanEnr.slice(3, 6),
      collegeShort: decoded?.collegeShort ?? `INST-${cleanEnr.slice(3, 6)}`,
      collegeName: decoded?.collegeName ?? `GGSIPU Institute ${cleanEnr.slice(3, 6)}`,
      programmeCode: decoded?.programmeCode ?? cleanEnr.slice(6, 9),
      programmeShort: decoded?.programmeShort ?? `PROG-${cleanEnr.slice(6, 9)}`,
      programmeName: decoded?.programmeName ?? 'GGSIPU Programme',
      batchYear: decoded?.batchYear ?? 2024,
      shift: 'Morning',
      semesters: [
        {
          semester: Math.max(1, Math.min(12, Number(importSemester) || 1)),
          examSession: importSession.trim() || 'Declared Session',
          subjects: parsedImportSubjects,
        },
      ],
      isCustom: true,
    };
    onImportStudent(student);
  };

  return (
    <div className="space-y-6">
      {/* Header & Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-[20px] font-semibold tracking-[-0.02em] text-[var(--t-masthead)]">
            {mode === 'calculator'
              ? 'SGPA & Target CGPA Calculator'
              : 'Manual Transcript Import'}
          </h2>
          <p className="mt-0.5 text-[13px] text-[var(--t-text-secondary)]">
            Calculated using the official GGSIPU 10-point CBCS grading scale.
          </p>
        </div>

        <div className="ios-liquid-glass inline-flex rounded-full p-1">
          <button
            type="button"
            onClick={() => setMode('calculator')}
            className={`rounded-full px-4 py-1.5 text-[12px] font-semibold transition-colors ${
              mode === 'calculator'
                ? 'ios-liquid-pill text-[var(--t-masthead)]'
                : 'text-[var(--t-text-secondary)] hover:text-[var(--t-masthead)]'
            }`}
          >
            SGPA Calculator
          </button>
          <button
            type="button"
            onClick={() => setMode('import')}
            className={`rounded-full px-4 py-1.5 text-[12px] font-semibold transition-colors ${
              mode === 'import'
                ? 'ios-liquid-pill text-[var(--t-masthead)]'
                : 'text-[var(--t-text-secondary)] hover:text-[var(--t-masthead)]'
            }`}
          >
            Paste Transcript
          </button>
        </div>
      </div>

      {mode === 'calculator' ? (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Interactive Marks Table */}
          <section className="pro-card rounded-xl p-5 sm:p-6 xl:col-span-8">
            <div className="flex items-center justify-between gap-3 pb-4">
              <div>
                <h3 className="font-display text-[15px] font-semibold text-[var(--t-masthead)]">
                  Semester Subjects
                </h3>
                <p className="text-[12px] text-[var(--t-text-muted)]">
                  Enter credits and marks out of 100 to compute live SGPA.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddRow}
                className="pro-btn-primary inline-flex h-9 items-center gap-1.5 px-3.5 text-[12px]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Subject</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[580px] border-collapse text-[13px]">
                <thead>
                  <tr className="border-b border-[var(--t-border)] text-left text-[12px] font-medium text-[var(--t-text-muted)]">
                    <th className="py-2.5 pr-2">Code</th>
                    <th className="px-2 py-2.5">Subject</th>
                    <th className="w-16 px-2 py-2.5">Credits</th>
                    <th className="w-20 px-2 py-2.5">Internal</th>
                    <th className="w-20 px-2 py-2.5">External</th>
                    <th className="px-2 py-2.5 text-right">Grade</th>
                    <th className="w-9 py-2.5 pl-2" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--t-border)]">
                  {rows.map((row) => {
                    const total = row.internal + row.external;
                    const grade = getGGSIPUGrade(total);
                    return (
                      <tr key={row.id}>
                        <td className="py-2.5 pr-2">
                          <input
                            type="text"
                            value={row.code}
                            onChange={(e) =>
                              handleUpdateRow(row.id, 'code', e.target.value)
                            }
                            placeholder="CIC-303"
                            className="pro-input h-9 w-24 px-2.5 font-mono text-[12px]"
                          />
                        </td>
                        <td className="px-2 py-2.5">
                          <input
                            type="text"
                            value={row.name}
                            onChange={(e) =>
                              handleUpdateRow(row.id, 'name', e.target.value)
                            }
                            placeholder="Subject name"
                            className="pro-input h-9 w-full px-2.5 text-[13px]"
                          />
                        </td>
                        <td className="px-2 py-2.5">
                          <input
                            type="number"
                            min={1}
                            max={12}
                            value={row.credits}
                            onChange={(e) =>
                              handleUpdateRow(row.id, 'credits', e.target.value)
                            }
                            className="pro-input h-9 w-16 px-2 font-mono text-[12px] tabular-nums"
                          />
                        </td>
                        <td className="px-2 py-2.5">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={row.internal}
                            onChange={(e) =>
                              handleUpdateRow(row.id, 'internal', e.target.value)
                            }
                            className="pro-input h-9 w-20 px-2 font-mono text-[12px] tabular-nums"
                          />
                        </td>
                        <td className="px-2 py-2.5">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={row.external}
                            onChange={(e) =>
                              handleUpdateRow(row.id, 'external', e.target.value)
                            }
                            className="pro-input h-9 w-20 px-2 font-mono text-[12px] tabular-nums"
                          />
                        </td>
                        <td className="px-2 py-2.5 text-right font-mono text-[13px] font-semibold text-[var(--t-masthead)] tabular-nums">
                          {total > 0 ? `${total} (${grade.grade})` : '—'}
                        </td>
                        <td className="py-2.5 pl-2 text-right">
                          {rows.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setRows((prev) =>
                                  prev.filter((r) => r.id !== row.id)
                                )
                              }
                              aria-label="Remove row"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--t-text-muted)] transition-colors hover:bg-[var(--t-surface-alt)] hover:text-[var(--t-danger)]"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Computed Summary + Target CGPA + Grade Scale */}
          <div className="space-y-4 xl:col-span-4">
            <section className="pro-card rounded-xl p-5">
              <p className="text-[12px] font-medium text-[var(--t-text-muted)]">
                Calculated SGPA
              </p>
              <p className="mt-1.5 font-mono text-[34px] font-semibold leading-none text-[var(--t-accent)] tabular-nums">
                {calcResult.sgpa.toFixed(2)}
              </p>
              <p className="mt-2 font-mono text-[12px] text-[var(--t-text-secondary)] tabular-nums">
                CBCS {calcResult.cbcsPct.toFixed(1)}% · {calcResult.earnedCredits}/
                {calcResult.totalCredits} credits
              </p>
            </section>

            <section className="pro-card rounded-xl p-5">
              <h3 className="font-display text-[15px] font-semibold text-[var(--t-masthead)]">
                Target CGPA Planner
              </h3>
              <p className="mt-0.5 text-[12px] text-[var(--t-text-muted)]">
                Find the SGPA required next semester to hit your goal.
              </p>
              <div className="mt-3.5 grid grid-cols-2 gap-3 text-[12px]">
                <label className="block">
                  <span className="font-medium text-[var(--t-text-secondary)]">
                    Current CGPA
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    value={currentCgpa}
                    onChange={(e) => setCurrentCgpa(e.target.value)}
                    placeholder="e.g. 8.2"
                    className="pro-input mt-1 h-9 w-full px-2.5 font-mono text-[12px]"
                  />
                </label>
                <label className="block">
                  <span className="font-medium text-[var(--t-text-secondary)]">
                    Credits Done
                  </span>
                  <input
                    type="number"
                    value={completedCredits}
                    onChange={(e) => setCompletedCredits(e.target.value)}
                    placeholder="e.g. 66"
                    className="pro-input mt-1 h-9 w-full px-2.5 font-mono text-[12px]"
                  />
                </label>
                <label className="block">
                  <span className="font-medium text-[var(--t-text-secondary)]">
                    Next Sem Credits
                  </span>
                  <input
                    type="number"
                    value={upcomingCredits}
                    onChange={(e) => setUpcomingCredits(e.target.value)}
                    className="pro-input mt-1 h-9 w-full px-2.5 font-mono text-[12px]"
                  />
                </label>
                <label className="block">
                  <span className="font-medium text-[var(--t-text-secondary)]">
                    Target CGPA
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    value={targetCgpa}
                    onChange={(e) => setTargetCgpa(e.target.value)}
                    placeholder="e.g. 8.5"
                    className="pro-input mt-1 h-9 w-full px-2.5 font-mono text-[12px]"
                  />
                </label>
              </div>
              {targetAnalysis && (
                <div className="mt-3.5 rounded-lg border border-[var(--t-border)] bg-[var(--t-surface-alt)] px-3 py-2.5 text-[12px] text-[var(--t-text)]">
                  Required next SGPA:{' '}
                  <strong className="font-mono text-[var(--t-accent)] tabular-nums">
                    {targetAnalysis.required.toFixed(2)}
                  </strong>{' '}
                  <span className="text-[var(--t-text-muted)]">
                    {targetAnalysis.achievable
                      ? '· Achievable'
                      : '· Exceeds 10.0 ceiling'}
                  </span>
                </div>
              )}
            </section>

            <section className="pro-card rounded-xl p-5">
              <h3 className="font-display text-[15px] font-semibold text-[var(--t-masthead)]">
                GGSIPU CBCS Grading Scale
              </h3>
              <div className="mt-3 grid grid-cols-2 gap-1.5 text-[11px]">
                {GGSIPU_GRADE_TABLE.map((g) => (
                  <div
                    key={g.grade}
                    className="flex items-center justify-between rounded-lg border border-[var(--t-border)] bg-[var(--t-bg)] px-2.5 py-1.5 font-mono"
                  >
                    <span className="font-semibold text-[var(--t-text)]">
                      {g.grade} ({g.points})
                    </span>
                    <span className="text-[var(--t-text-muted)]">{g.range}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleImportSubmit}
          className="pro-card max-w-3xl space-y-5 rounded-xl p-5 sm:p-6"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[12px] font-semibold text-[var(--t-text)]">
                Enrollment Number (11 digits)
              </label>
              <input
                type="text"
                maxLength={11}
                value={importEnrollment}
                onChange={(e) =>
                  setImportEnrollment(e.target.value.replace(/\D/g, ''))
                }
                placeholder="e.g. 03990302024"
                className="pro-input mt-1.5 h-10 w-full px-3 font-mono text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[var(--t-text)]">
                Student Name
              </label>
              <input
                type="text"
                value={importName}
                onChange={(e) => setImportName(e.target.value)}
                placeholder="Full name as on marksheet"
                className="pro-input mt-1.5 h-10 w-full px-3 text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[var(--t-text)]">
                Semester
              </label>
              <input
                type="number"
                min={1}
                max={12}
                value={importSemester}
                onChange={(e) => setImportSemester(e.target.value)}
                className="pro-input mt-1.5 h-10 w-full px-3 font-mono text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[var(--t-text)]">
                Exam Session
              </label>
              <input
                type="text"
                value={importSession}
                onChange={(e) => setImportSession(e.target.value)}
                placeholder="e.g. Dec 2024"
                className="pro-input mt-1.5 h-10 w-full px-3 text-[13px]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[var(--t-text)]">
              Subjects (one per line: Code, Subject Name, Credits, Internal, External)
            </label>
            <textarea
              rows={6}
              value={rawPaste}
              onChange={(e) => setRawPaste(e.target.value)}
              placeholder={
                'BCA101T, Programming Fundamentals using C, 4, 24, 66\nBCA103T, Mathematics I, 4, 22, 60'
              }
              className="pro-input mt-1.5 w-full p-3 font-mono text-[12px]"
            />
            <p className="mt-1.5 text-[12px] text-[var(--t-text-muted)]">
              Detected {parsedImportSubjects.length} valid subject row(s).
            </p>
          </div>

          {importError && (
            <div className="flex items-center gap-2 rounded-lg border border-[var(--t-danger)]/30 bg-[var(--t-danger)]/5 px-3.5 py-2.5 text-[12px] font-medium text-[var(--t-danger)]">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{importError}</span>
            </div>
          )}

          <button
            type="submit"
            className="pro-btn-primary inline-flex h-10 items-center gap-2 px-5 text-[13px]"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>Import into Dashboard</span>
          </button>
        </form>
      )}
    </div>
  );
}
