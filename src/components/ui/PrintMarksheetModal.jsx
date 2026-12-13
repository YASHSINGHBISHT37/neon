/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Check, FileText, Printer, X } from 'lucide-react';
import { computeSemesterSummary, getGGSIPUGrade } from '../../data/ipuEngine';

const SEMESTER_ORDINALS = {
  1: 'FIRST SEMESTER',
  2: 'SECOND SEMESTER',
  3: 'THIRD SEMESTER',
  4: 'FOURTH SEMESTER',
  5: 'FIFTH SEMESTER',
  6: 'SIXTH SEMESTER',
  7: 'SEVENTH SEMESTER',
  8: 'EIGHTH SEMESTER',
  9: 'NINTH SEMESTER',
  10: 'TENTH SEMESTER',
  11: 'ELEVENTH SEMESTER',
  12: 'TWELFTH SEMESTER',
};

function formatPrintDate(date = new Date()) {
  const day = String(date.getDate()).padStart(2, '0');
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  return `${day}-${months[date.getMonth()]}-${date.getFullYear()}`;
}

function getSemesterOrdinalLabel(semNum) {
  return SEMESTER_ORDINALS[semNum] || `SEMESTER ${semNum}`;
}

function MarksheetPage({
  student,
  semesterRecord,
  cumulativeStats,
  fatherName,
  printDate,
  isLastPage,
}) {
  const summary = useMemo(
    () => computeSemesterSummary(semesterRecord),
    [semesterRecord]
  );

  const resultType = summary.backlogs > 0 ? 'REAPPEAR' : 'REGULAR';
  const examLabel = (
    semesterRecord.examSession || `SEMESTER ${semesterRecord.semester}`
  ).toUpperCase();

  return (
    <article
      className={`marksheet-page relative bg-white text-black ${
        isLastPage ? '' : 'marksheet-page-break'
      }`}
      style={{
        fontFamily: 'Georgia, "Times New Roman", Times, serif',
      }}
    >
      {/* Subtle geometric academic emblem watermark behind content */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
      >
        <svg
          viewBox="0 0 260 260"
          className="h-[250px] w-[250px] opacity-[0.065]"
          fill="none"
          stroke="#111111"
        >
          <circle cx="130" cy="130" r="118" strokeWidth="3" />
          <circle cx="130" cy="130" r="102" strokeWidth="1.5" strokeDasharray="4 4" />
          <circle cx="130" cy="130" r="82" strokeWidth="1.5" />
          <polygon points="130,56 150,98 196,104 162,135 171,180 130,158 89,180 98,135 64,104 110,98" strokeWidth="1.5" />
          <text
            x="130"
            y="135"
            textAnchor="middle"
            fontSize="16"
            fontWeight="700"
            fill="#111111"
            stroke="none"
            letterSpacing="3"
          >
            PROVISIONAL
          </text>
        </svg>
      </div>

      <div className="relative z-10 flex min-h-full flex-col justify-between">
        <div>
          {/* University Masthead */}
          <div className="grid grid-cols-[64px_1fr_64px] items-center gap-3 border-b border-black/80 pb-3">
            <div className="flex flex-col items-center justify-center">
              <div className="flex h-14 w-14 flex-col items-center justify-center rounded-full border-2 border-black text-center leading-none">
                <span className="text-[11px] font-bold tracking-wider">IPU</span>
                <span className="mt-0.5 text-[7px] font-semibold tracking-tight">
                  DELHI
                </span>
              </div>
            </div>

            <div className="text-center">
              <h1 className="text-[18px] font-bold tracking-tight text-black">
                Guru Gobind Singh Indraprastha University, Delhi
              </h1>
              <p className="mt-1.5 text-[13px] font-semibold tracking-[0.06em] uppercase">
                SEMESTER GRADE SHEET
              </p>
              <p className="mt-0.5 text-[9px] tracking-[0.14em] text-neutral-600 uppercase">
                PROVISIONAL COMPUTER-GENERATED SUMMARY
              </p>
              <p className="mt-1.5 text-[11px] font-bold tracking-[0.02em] uppercase">
                {(student.programmeName || student.programmeShort || 'GGSIPU PROGRAMME').toUpperCase()}
              </p>
            </div>

            <div />
          </div>

          {/* Student Particulars Block */}
          <div className="mt-4 space-y-1.5 text-[10.5px] leading-snug">
            <div className="grid grid-cols-12 gap-x-3">
              <div className="col-span-7 flex gap-2">
                <span className="w-[105px] shrink-0 text-neutral-700">Name :</span>
                <span className="font-bold uppercase">{student.name}</span>
              </div>
              <div className="col-span-5 flex gap-2">
                <span className="w-[95px] shrink-0 text-neutral-700">Year/Semester :</span>
                <span className="font-bold uppercase">
                  {getSemesterOrdinalLabel(semesterRecord.semester)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-12 gap-x-3">
              <div className="col-span-7 flex gap-2">
                <span className="w-[105px] shrink-0 text-neutral-700">Father&apos;s Name :</span>
                <span className="font-bold uppercase">
                  {fatherName.trim() ? fatherName.trim().toUpperCase() : '—'}
                </span>
              </div>
              <div className="col-span-5 flex gap-2">
                <span className="w-[95px] shrink-0 text-neutral-700">Admission Year :</span>
                <span className="font-bold">{student.batchYear || '—'}</span>
              </div>
            </div>

            <div className="grid grid-cols-12 gap-x-3">
              <div className="col-span-7 flex gap-2">
                <span className="w-[105px] shrink-0 text-neutral-700">Enrollment No. :</span>
                <span className="font-bold tracking-wide">{student.enrollmentNo}</span>
              </div>
              <div className="col-span-5 flex gap-2">
                <span className="w-[95px] shrink-0 text-neutral-700">Institute Code :</span>
                <span className="font-bold">{student.collegeCode || '—'}</span>
              </div>
            </div>

            <div className="flex gap-2 pt-0.5">
              <span className="w-[105px] shrink-0 text-neutral-700">School/Institution :</span>
              <span className="font-bold uppercase">
                {(student.collegeName || student.collegeShort || 'AFFILIATED GGSIPU INSTITUTE').toUpperCase()}
              </span>
            </div>
          </div>

          {/* Exam Metadata Bar */}
          <div className="mt-3.5 flex items-center justify-between gap-2 text-[10px] font-bold">
            <span>
              Examination: <span className="font-bold">{examLabel}</span>
            </span>
            <span>
              Generated On: <span className="font-bold">{printDate}</span>
            </span>
            <span>
              Result Type: <span className="font-bold">{resultType}</span>
            </span>
          </div>

          {/* Official-Style 9-Column Marks Table */}
          <table className="mt-1.5 w-full border-collapse border border-black text-[10px]">
            <thead>
              <tr className="bg-neutral-100 font-bold">
                <th className="w-[12%] border border-black px-1.5 py-1.5 text-left">
                  Paper Code
                </th>
                <th className="w-[44%] border border-black px-2 py-1.5 text-center">
                  Paper
                </th>
                <th className="w-[7%] border border-black px-1 py-1.5 text-center">
                  Credit
                </th>
                <th className="w-[6%] border border-black px-1 py-1.5 text-center">
                  INT
                </th>
                <th className="w-[6%] border border-black px-1 py-1.5 text-center">
                  EXT
                </th>
                <th className="w-[7%] border border-black px-1 py-1.5 text-center">
                  Total
                </th>
                <th className="w-[5%] border border-black px-1 py-1.5 text-center">
                  CS
                </th>
                <th className="w-[7%] border border-black px-1 py-1.5 text-center">
                  Grade
                </th>
                <th className="w-[6%] border border-black px-1 py-1.5 text-center">
                  GP
                </th>
              </tr>
            </thead>
            <tbody>
              {semesterRecord.subjects.map((sub) => {
                const total = sub.internal + sub.external;
                const gradeInfo = getGGSIPUGrade(total);
                const creditsSecured = gradeInfo.passed ? sub.credits : 0;
                return (
                  <tr key={`${semesterRecord.semester}-${sub.paperCode}`}>
                    <td className="border border-black px-1.5 py-1.5 font-semibold uppercase">
                      {sub.paperCode}
                    </td>
                    <td className="border border-black px-2 py-1.5 uppercase">
                      {sub.subjectName}
                    </td>
                    <td className="border border-black px-1 py-1.5 text-center">
                      {sub.credits}
                    </td>
                    <td className="border border-black px-1 py-1.5 text-center">
                      {sub.internal}
                    </td>
                    <td className="border border-black px-1 py-1.5 text-center">
                      {sub.external}
                    </td>
                    <td className="border border-black px-1 py-1.5 text-center font-semibold">
                      {total}
                    </td>
                    <td className="border border-black px-1 py-1.5 text-center">
                      {creditsSecured}
                    </td>
                    <td className="border border-black px-1 py-1.5 text-center font-semibold">
                      {gradeInfo.grade}
                    </td>
                    <td className="border border-black px-1 py-1.5 text-center">
                      {gradeInfo.points}
                    </td>
                  </tr>
                );
              })}

              {/* Current Semester Record + Cumulative Record Summary Block */}
              <tr className="bg-neutral-50 font-bold">
                <td colSpan={4} className="border border-black px-2 py-1.5 text-center tracking-wide uppercase">
                  CURRENT SEMESTER RECORD
                </td>
                <td colSpan={5} className="border border-black px-2 py-1.5 text-center tracking-wide uppercase">
                  CUMULATIVE RECORD
                </td>
              </tr>
              <tr className="font-bold">
                <td colSpan={2} className="border border-black px-2 py-1.5 text-center">
                  TOTAL CREDITS={summary.earnedCredits}
                  {summary.earnedCredits !== summary.totalCredits
                    ? `/${summary.totalCredits}`
                    : ''}
                </td>
                <td colSpan={2} className="border border-black px-2 py-1.5 text-center">
                  SGPA={summary.sgpa.toFixed(3)}
                </td>
                <td colSpan={3} className="border border-black px-2 py-1.5 text-center">
                  TOTAL CREDITS={cumulativeStats.earnedCredits}
                  {cumulativeStats.earnedCredits !== cumulativeStats.totalCredits
                    ? `/${cumulativeStats.totalCredits}`
                    : ''}
                </td>
                <td colSpan={2} className="border border-black px-2 py-1.5 text-center">
                  CGPA={cumulativeStats.cgpa.toFixed(3)}
                </td>
              </tr>
            </tbody>
          </table>

          {/* Abbreviations & Passing Rules Legend */}
          <div className="mt-2.5 space-y-1 text-[8.8px] leading-snug text-neutral-800">
            <p>
              INT: Internal Marks; EXT: External Marks; CS: Credits Secured; GP: Grade Point;
              F: Reappear; DET: Detained; ABS: Absent; CAN: Cancel; RL: Result Later.
            </p>
            <div className="flex items-center justify-between pt-0.5">
              <span>
                Maximum marks in each paper is 100. Minimum passing marks in each paper is 40.
              </span>
              <span className="font-semibold">Date of Print: {printDate}</span>
            </div>
          </div>
        </div>

        {/* Clean Unofficial Disclaimer Footer (no forged signatures) */}
        <div className="mt-14 flex items-end justify-between border-t border-black/30 pt-3 text-[9.5px]">
          <div>
            <p className="font-bold">Place: Delhi, India</p>
            <p className="mt-0.5 text-[8.5px] text-neutral-600">
              Generated via IPU Result Finder
            </p>
          </div>
          <div className="text-right">
            <p className="font-bold uppercase tracking-wide">
              Computer-Generated Provisional Copy
            </p>
            <p className="mt-0.5 text-[8.5px] text-neutral-600">
              For personal academic reference only. Verify against official university transcript.
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}

export function PrintMarksheetModal({
  open,
  onClose,
  student,
  defaultSemester = 'ALL',
}) {
  const sortedSemesters = useMemo(
    () =>
      (student?.semesters || [])
        .slice()
        .sort((a, b) => a.semester - b.semester),
    [student]
  );

  // 'ALL' or array of selected semester numbers
  const [selectedSemesters, setSelectedSemesters] = useState(() => {
    if (defaultSemester !== 'ALL' && typeof defaultSemester === 'number') {
      return [defaultSemester];
    }
    return sortedSemesters.map((s) => s.semester);
  });

  const [fatherName, setFatherName] = useState('');
  const printDate = useMemo(() => formatPrintDate(new Date()), []);

  // Sync default selection whenever modal opens or active semester filter changes
  useEffect(() => {
    if (defaultSemester !== 'ALL' && typeof defaultSemester === 'number') {
      const exists = sortedSemesters.some((s) => s.semester === defaultSemester);
      setSelectedSemesters(
        exists ? [defaultSemester] : sortedSemesters.map((s) => s.semester)
      );
    } else {
      setSelectedSemesters(sortedSemesters.map((s) => s.semester));
    }
  }, [defaultSemester, sortedSemesters, open]);

  // Mark body so Ctrl+P or button click prints the clean marksheet portal instead of the dark UI
  useEffect(() => {
    document.body.classList.add('has-marksheet-portal');
    return () => {
      document.body.classList.remove('has-marksheet-portal');
    };
  }, []);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  // Precompute cumulative credits & CGPA up to each semester N
  const cumulativeBySemester = useMemo(() => {
    const map = new Map();
    let totalCredits = 0;
    let earnedCredits = 0;
    let weightedPoints = 0;

    for (const sem of sortedSemesters) {
      for (const sub of sem.subjects) {
        const total = sub.internal + sub.external;
        const gradeInfo = getGGSIPUGrade(total);
        totalCredits += sub.credits;
        weightedPoints += gradeInfo.points * sub.credits;
        if (gradeInfo.passed) {
          earnedCredits += sub.credits;
        }
      }
      map.set(sem.semester, {
        totalCredits,
        earnedCredits,
        cgpa: totalCredits > 0 ? weightedPoints / totalCredits : 0,
      });
    }
    return map;
  }, [sortedSemesters]);

  const allSelected =
    sortedSemesters.length > 0 &&
    selectedSemesters.length === sortedSemesters.length;

  const semestersToPrint = useMemo(() => {
    const set = new Set(selectedSemesters);
    const list = sortedSemesters.filter((s) => set.has(s.semester));
    return list.length > 0 ? list : sortedSemesters;
  }, [sortedSemesters, selectedSemesters]);

  const selectAll = () => {
    setSelectedSemesters(sortedSemesters.map((s) => s.semester));
  };

  const selectSingleSemester = (semNum) => {
    setSelectedSemesters([semNum]);
  };

  const toggleSemesterMulti = (semNum) => {
    setSelectedSemesters((prev) => {
      if (prev.includes(semNum)) {
        if (prev.length === 1) return prev; // keep at least one selected
        return prev.filter((n) => n !== semNum);
      }
      return [...prev, semNum].sort((a, b) => a - b);
    });
  };

  const handlePrintNow = () => {
    window.print();
  };

  if (!student || sortedSemesters.length === 0) return null;

  const printPortal =
    typeof document !== 'undefined'
      ? createPortal(
          <div id="marksheet-print-portal" aria-hidden="true">
            {semestersToPrint.map((semRecord, idx) => (
              <MarksheetPage
                key={semRecord.semester}
                student={student}
                semesterRecord={semRecord}
                cumulativeStats={
                  cumulativeBySemester.get(semRecord.semester) || {
                    totalCredits: 0,
                    earnedCredits: 0,
                    cgpa: 0,
                  }
                }
                fatherName={fatherName}
                printDate={printDate}
                isLastPage={idx === semestersToPrint.length - 1}
              />
            ))}
          </div>,
          document.body
        )
      : null;

  return (
    <>
      {printPortal}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14 }}
            role="dialog"
            aria-modal="true"
            aria-label="Print Semester Grade Sheet"
            onClick={onClose}
            className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-xs sm:p-5"
          >
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.985 }}
              transition={{ duration: 0.16 }}
              onClick={(e) => e.stopPropagation()}
              data-lenis-prevent
              className="signal-corner-frame flex max-h-[92vh] w-full max-w-4xl flex-col border border-[var(--t-border-strong)] bg-[var(--t-surface)] shadow-2xl"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between gap-4 border-b border-[var(--t-border)] px-5 py-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center border border-[var(--t-accent)]/40 bg-[var(--t-accent-soft)] text-[var(--t-accent)]">
                    <FileText className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="font-display text-[15px] font-bold text-[var(--t-masthead)]">
                      Print Semester Marksheet
                    </h2>
                    <p className="font-mono text-[11px] text-[var(--t-text-muted)]">
                      A4 Grade Sheet Format · {semestersToPrint.length}{' '}
                      {semestersToPrint.length === 1 ? 'page' : 'pages'} ready
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close print preview"
                  className="inline-flex h-8 w-8 items-center justify-center border border-[var(--t-border)] text-[var(--t-text-muted)] transition-colors hover:border-[var(--t-accent)] hover:text-[var(--t-accent)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Semester Selector & Optional Father's Name Bar */}
              <div className="border-b border-[var(--t-border)] bg-[var(--t-bg)] px-5 py-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.14em] text-[var(--t-text-muted)] uppercase">
                      Select Semesters to Print
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={selectAll}
                        className={`inline-flex h-8 items-center gap-1.5 border px-3 font-mono text-[11px] font-semibold transition-colors ${
                          allSelected
                            ? 'border-[var(--t-accent)] bg-[var(--t-accent)] text-[var(--t-accent-text)]'
                            : 'border-[var(--t-border)] bg-[var(--t-surface)] text-[var(--t-text-secondary)] hover:border-[var(--t-border-strong)] hover:text-[var(--t-text)]'
                        }`}
                      >
                        {allSelected && <Check className="h-3 w-3" aria-hidden="true" />}
                        <span>All Semesters ({sortedSemesters.length})</span>
                      </button>

                      {sortedSemesters.map((sem) => {
                        const isSelected = selectedSemesters.includes(sem.semester);
                        const isOnlyThis =
                          isSelected && selectedSemesters.length === 1;
                        return (
                          <div key={sem.semester} className="inline-flex">
                            <button
                              type="button"
                              onClick={() => selectSingleSemester(sem.semester)}
                              onContextMenu={(e) => {
                                e.preventDefault();
                                toggleSemesterMulti(sem.semester);
                              }}
                              title="Click to print only this semester"
                              className={`inline-flex h-8 items-center gap-1.5 border px-3 font-mono text-[11px] font-semibold transition-colors ${
                                isOnlyThis
                                  ? 'border-[var(--t-accent)] bg-[var(--t-accent)] text-[var(--t-accent-text)]'
                                  : isSelected && !allSelected
                                    ? 'border-[var(--t-accent)] bg-[var(--t-accent-soft)] text-[var(--t-accent)]'
                                    : 'border-[var(--t-border)] bg-[var(--t-surface)] text-[var(--t-text-secondary)] hover:border-[var(--t-border-strong)] hover:text-[var(--t-text)]'
                              }`}
                            >
                              <span>Sem {sem.semester}</span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="w-full sm:w-56">
                    <label
                      htmlFor="marksheet-father-name"
                      className="block font-mono text-[10px] tracking-[0.12em] text-[var(--t-text-muted)] uppercase"
                    >
                      Father&apos;s Name (Optional)
                    </label>
                    <input
                      id="marksheet-father-name"
                      type="text"
                      value={fatherName}
                      onChange={(e) => setFatherName(e.target.value)}
                      placeholder="Leave blank if not needed"
                      className="mt-1.5 h-8 w-full border border-[var(--t-border)] bg-[var(--t-surface)] px-2.5 text-[12px] text-[var(--t-text)] placeholder:text-[var(--t-text-muted)] focus:border-[var(--t-accent)] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Live White-Paper Marksheet Preview */}
              <div
                data-lenis-prevent
                className="flex-1 overflow-y-auto bg-neutral-900/80 p-4 sm:p-6"
              >
                <div className="mx-auto max-w-[740px] space-y-6">
                  {semestersToPrint.map((semRecord, idx) => (
                    <div
                      key={semRecord.semester}
                      className="overflow-x-auto bg-white p-6 shadow-xl sm:p-9"
                    >
                      <div className="min-w-[600px]">
                        <MarksheetPage
                          student={student}
                          semesterRecord={semRecord}
                          cumulativeStats={
                            cumulativeBySemester.get(semRecord.semester) || {
                              totalCredits: 0,
                              earnedCredits: 0,
                              cgpa: 0,
                            }
                          }
                          fatherName={fatherName}
                          printDate={printDate}
                          isLastPage={idx === semestersToPrint.length - 1}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--t-border)] bg-[var(--t-surface)] px-5 py-3.5">
                <p className="font-mono text-[11px] text-[var(--t-text-muted)]">
                  Tip: Choose &ldquo;Save as PDF&rdquo; in your print dialog · A4 Portrait
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="h-9 border border-[var(--t-border)] px-4 text-[12px] font-medium text-[var(--t-text-secondary)] transition-colors hover:border-[var(--t-border-strong)] hover:text-[var(--t-text)]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handlePrintNow}
                    className="signal-cta inline-flex h-9 items-center gap-2 px-5 text-[12px] font-semibold"
                  >
                    <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      Print{' '}
                      {allSelected
                        ? `All (${sortedSemesters.length} Sems)`
                        : semestersToPrint.map((s) => `Sem ${s.semester}`).join(', ')}
                    </span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
