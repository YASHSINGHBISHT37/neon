/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion } from 'motion/react';
import {
  BarChart3,
  Calculator,
  GitCompare,
  Globe,
  LogOut,
  Plus,
} from 'lucide-react';
import { ResultLookupView } from './ResultLookupView.jsx';
import { CompareView } from './CompareView.jsx';
import { CalculatorImportView } from './CalculatorImportView.jsx';

export function ResultDashboardView({
  rankedStudents,
  selectedEnrollment,
  onSelectStudent,
  bookmarkedEnrollments,
  onToggleBookmark,
  recentEnrollments,
  onImportStudent,
  onOpenLogin,
  onLogout,
  onUpdateSubjectCredits,
  onOpenResourceForSubject,
  activeTheme,
}) {
  const [subTab, setSubTab] = useState('dashboard');
  const [calcMode, setCalcMode] = useState('calculator');
  const [prefillEnrollment, setPrefillEnrollment] = useState('');
  const [compareLeft, setCompareLeft] = useState(
    selectedEnrollment || rankedStudents[0]?.student.enrollmentNo || ''
  );
  const [compareRight, setCompareRight] = useState(
    rankedStudents.find((r) => r.student.enrollmentNo !== selectedEnrollment)
      ?.student.enrollmentNo || ''
  );

  const handleStartCompare = (enrollmentNo) => {
    setCompareLeft(enrollmentNo);
    const other = rankedStudents.find(
      (r) => r.student.enrollmentNo !== enrollmentNo
    );
    if (other) setCompareRight(other.student.enrollmentNo);
    setSubTab('compare');
  };

  const handleStartCustomImport = (enrollmentNo) => {
    setPrefillEnrollment(enrollmentNo);
    setCalcMode('import');
    setSubTab('calculator');
  };

  return (
    <div className="mx-auto max-w-[1120px] px-4 py-5 sm:px-6">
      {/* Native iOS Segmented Sub-Navigation */}
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-0.5 rounded-[12px] border border-[var(--t-border)] bg-[var(--t-surface-subtle)] p-1">
          <button
            type="button"
            onClick={() => setSubTab('dashboard')}
            className={`relative z-10 inline-flex h-8 items-center gap-1.5 rounded-[9px] px-3.5 text-[12.5px] font-medium whitespace-nowrap transition-colors duration-150 ${
              subTab === 'dashboard'
                ? 'font-semibold text-[var(--t-masthead)]'
                : 'text-[var(--t-text-secondary)] hover:text-[var(--t-masthead)]'
            }`}
          >
            {subTab === 'dashboard' && (
              <motion.span
                layoutId="result-subtab-pill"
                transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                className="absolute inset-0 -z-10 rounded-[9px] bg-[var(--t-surface)] shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
              />
            )}
            <BarChart3
              className={`h-3.5 w-3.5 ${
                subTab === 'dashboard' ? 'text-[var(--t-accent)]' : 'text-[var(--t-text-muted)]'
              }`}
              aria-hidden="true"
            />
            <span>Overview</span>
          </button>

          {rankedStudents.length >= 2 && (
            <button
              type="button"
              onClick={() => {
                if (!compareLeft && rankedStudents[0]) {
                  setCompareLeft(rankedStudents[0].student.enrollmentNo);
                }
                if (!compareRight && rankedStudents[1]) {
                  setCompareRight(rankedStudents[1].student.enrollmentNo);
                }
                setSubTab('compare');
              }}
              className={`relative z-10 inline-flex h-8 items-center gap-1.5 rounded-[9px] px-3.5 text-[12.5px] font-medium whitespace-nowrap transition-colors duration-150 ${
                subTab === 'compare'
                  ? 'font-semibold text-[var(--t-masthead)]'
                  : 'text-[var(--t-text-secondary)] hover:text-[var(--t-masthead)]'
              }`}
            >
              {subTab === 'compare' && (
                <motion.span
                  layoutId="result-subtab-pill"
                  transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                  className="absolute inset-0 -z-10 rounded-[9px] bg-[var(--t-surface)] shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
                />
              )}
              <GitCompare
                className={`h-3.5 w-3.5 ${
                  subTab === 'compare' ? 'text-[var(--t-accent)]' : 'text-[var(--t-text-muted)]'
                }`}
                aria-hidden="true"
              />
              <span>Compare</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setCalcMode('calculator');
              setSubTab('calculator');
            }}
            className={`relative z-10 inline-flex h-8 items-center gap-1.5 rounded-[9px] px-3.5 text-[12.5px] font-medium whitespace-nowrap transition-colors duration-150 ${
              subTab === 'calculator'
                ? 'font-semibold text-[var(--t-masthead)]'
                : 'text-[var(--t-text-secondary)] hover:text-[var(--t-masthead)]'
            }`}
          >
            {subTab === 'calculator' && (
              <motion.span
                layoutId="result-subtab-pill"
                transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                className="absolute inset-0 -z-10 rounded-[9px] bg-[var(--t-surface)] shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
              />
            )}
            <Calculator
              className={`h-3.5 w-3.5 ${
                subTab === 'calculator' ? 'text-[var(--t-accent)]' : 'text-[var(--t-text-muted)]'
              }`}
              aria-hidden="true"
            />
            <span>Calculator</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenLogin}
            className="pro-btn-secondary inline-flex h-9 items-center gap-1.5 px-3.5 text-[12.5px] font-semibold whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5 text-[var(--t-accent)]" aria-hidden="true" />
            <span>Add Result</span>
          </button>

          {rankedStudents.length > 0 && onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="pro-btn-secondary inline-flex h-9 items-center gap-1.5 px-3.5 text-[12.5px] font-semibold whitespace-nowrap text-[var(--t-text-secondary)] hover:border-[var(--t-danger)]/40 hover:text-[var(--t-danger)]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Log out</span>
            </button>
          )}
        </div>
      </div>

      {subTab === 'dashboard' &&
        (rankedStudents.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16 }}
            className="pro-card mx-auto max-w-xl px-6 py-14 text-center sm:px-10"
          >
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-[18px] bg-[var(--t-accent-soft)] text-[var(--t-accent)]">
              <BarChart3 className="h-6 w-6" aria-hidden="true" />
            </span>
            <h1 className="mt-4 font-display text-[24px] font-bold tracking-[-0.02em] text-[var(--t-masthead)]">
              No transcript loaded yet
            </h1>
            <p className="mx-auto mt-2 max-w-md text-[14px] leading-relaxed text-[var(--t-text-secondary)]">
              Sign in with your GGSIPU portal credentials to view semester
              progression, What-If SGPA simulation, and printable marksheets.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onOpenLogin}
                className="pro-btn-primary inline-flex h-10 items-center gap-2 px-5 text-[13px] font-semibold"
              >
                <Globe className="h-4 w-4" aria-hidden="true" />
                <span>Sign in to IPU Portal</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCalcMode('calculator');
                  setSubTab('calculator');
                }}
                className="pro-btn-secondary inline-flex h-10 items-center gap-2 px-5 text-[13px] font-semibold"
              >
                <Calculator className="h-4 w-4" aria-hidden="true" />
                <span>Open SGPA Calculator</span>
              </button>
            </div>
          </motion.div>
        ) : (
          <ResultLookupView
            rankedStudents={rankedStudents}
            selectedEnrollment={selectedEnrollment}
            onSelectStudent={onSelectStudent}
            bookmarkedEnrollments={bookmarkedEnrollments}
            onToggleBookmark={onToggleBookmark}
            recentEnrollments={recentEnrollments}
            onStartCompare={handleStartCompare}
            onStartCustomImport={handleStartCustomImport}
            onOpenLivePortal={onOpenLogin}
            onUpdateSubjectCredits={onUpdateSubjectCredits}
            onOpenResourceForSubject={onOpenResourceForSubject}
            activeTheme={activeTheme}
          />
        ))}

      {subTab === 'compare' && rankedStudents.length >= 2 && (
        <CompareView
          rankedStudents={rankedStudents}
          leftEnrollment={compareLeft || rankedStudents[0].student.enrollmentNo}
          rightEnrollment={compareRight || rankedStudents[1].student.enrollmentNo}
          onChangeLeft={setCompareLeft}
          onChangeRight={setCompareRight}
          onSwap={() => {
            setCompareLeft(compareRight);
            setCompareRight(compareLeft);
          }}
          onInspectStudent={(enr) => {
            onSelectStudent(enr);
            setSubTab('dashboard');
          }}
          activeTheme={activeTheme}
        />
      )}

      {subTab === 'calculator' && (
        <CalculatorImportView
          key={`${calcMode}-${prefillEnrollment}`}
          initialMode={calcMode}
          prefillEnrollment={prefillEnrollment}
          onImportStudent={(student) => {
            onImportStudent(student);
            setSubTab('dashboard');
          }}
        />
      )}
    </div>
  );
}
