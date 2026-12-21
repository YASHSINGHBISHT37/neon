/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';

const TERMS_SECTIONS = [
  {
    number: '01',
    title: 'Independent Student Utility',
    points: [
      'SemCheck is an independent academic analytics tool built for GGSIPU students.',
      'It is not officially affiliated with, operated by, or endorsed by Guru Gobind Singh Indraprastha University.',
    ],
  },
  {
    number: '02',
    title: 'Accuracy & Official Verification',
    points: [
      'All marks, credits, SGPA, CGPA, and percentage values are derived directly from your live examweb.ggsipu.ac.in session.',
      'Printable marksheets and share cards are provisional reference copies only and should always be verified against official university transcripts.',
    ],
  },
  {
    number: '03',
    title: 'Responsible Account Use',
    points: [
      'Use SemCheck strictly to fetch results for accounts you are authorized to access.',
      'GGSIPU may temporarily lock an account after 3 consecutive wrong password attempts; always double-check credentials before submitting.',
    ],
  },
  {
    number: '04',
    title: 'Leaderboard & Study Resources',
    points: [
      'Fetched academic results are published to the shared cohort leaderboard for peer rankings and semester comparison.',
      'Study syllabi, notes, lab lists, and PYQs are provided strictly for personal exam preparation and academic reference.',
    ],
  },
  {
    number: '05',
    title: 'Service Availability & Liability',
    points: [
      'Live fetching depends on the uptime and response format of the official GGSIPU examination portal.',
      'SemCheck is provided “as is” without warranty for university server outages, delayed declarations, or upstream formatting changes.',
    ],
  },
  {
    number: '06',
    title: 'Updates to These Terms',
    points: [
      'These terms may be updated as features or university portal requirements change.',
      'Continued use of SemCheck after updates constitutes acceptance of the revised terms.',
    ],
  },
];

const PRIVACY_SECTIONS = [
  {
    number: '01',
    title: 'Client-Side Password Security',
    points: [
      'Your portal password is SHA-256 hashed locally inside your browser using the captcha salt before a single request is forwarded to examweb.ggsipu.ac.in.',
      'Plaintext passwords are never stored, logged, cached, or transmitted to our database.',
    ],
  },
  {
    number: '02',
    title: 'Academic Data We Process',
    points: [
      'When you fetch your result, SemCheck processes your name, enrollment number, institute, programme, batch year, semester-wise marks, credits, SGPA, and CGPA.',
      'Profile pictures on the leaderboard use predefined avatars only; personal photo uploads are not collected.',
    ],
  },
  {
    number: '03',
    title: 'Shared Leaderboard Visibility',
    points: [
      'Your fetched academic summary and selected predefined avatar are synced to the shared cohort leaderboard so classmates can view rankings and compare progress.',
      'Passwords, phone numbers, email addresses, and login credentials are never stored or displayed publicly.',
    ],
  },
  {
    number: '04',
    title: 'Local Storage & Session Cookies',
    points: [
      'Saved result snapshots, theme preferences, and password-attempt safety counters are kept locally in your browser storage.',
      'Temporary portal JSESSIONID cookies are used solely for the active lookup request and cleared immediately afterward (max 10-minute expiry).',
    ],
  },
  {
    number: '05',
    title: 'Anonymous Active Counter',
    points: [
      'Each open tab creates a random anonymous session token to keep an ephemeral heartbeat for the live online visitor count.',
      'No personal identity, IP address, or browsing history is attached to this counter.',
    ],
  },
  {
    number: '06',
    title: 'No Data Selling or Ad Tracking',
    points: [
      'SemCheck does not sell student information, inject third-party advertising trackers, or share credentials with external services.',
      'You may clear your locally saved results anytime by clearing site data in your browser settings.',
    ],
  },
];

export function LegalModal({ mode, onChangeMode, onClose }) {
  const isTerms = mode === 'terms';
  const sections = isTerms ? TERMS_SECTIONS : PRIVACY_SECTIONS;

  return (
    <AnimatePresence>
      {mode && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          role="dialog"
          aria-modal="true"
          aria-label={isTerms ? 'Terms of Service' : 'Privacy Policy'}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-3 backdrop-blur-md sm:items-center sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            data-lenis-prevent
            className="ios-liquid-glass flex max-h-[86vh] w-full max-w-xl flex-col overflow-hidden rounded-[28px]"
          >
            {/* Sticky Header */}
            <div className="shrink-0 border-b border-[var(--t-border)] px-6 pt-5 pb-4">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[var(--t-border-strong)] sm:hidden" />

              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-[20px] font-bold tracking-[-0.025em] text-[var(--t-masthead)]">
                    {isTerms ? 'Terms of Service' : 'Privacy Policy'}
                  </h2>
                  <p className="mt-0.5 text-[12px] text-[var(--t-text-muted)]">
                    SemCheck · Independent Student Utility · Updated December 2026
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close dialog"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--t-surface-alt)] text-[var(--t-text-secondary)] transition-colors hover:bg-[var(--t-surface-hover)] hover:text-[var(--t-masthead)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Terms / Privacy Switcher */}
              <div className="mt-4 inline-flex w-full rounded-full bg-[var(--t-surface-alt)] p-1 sm:w-auto">
                <button
                  type="button"
                  onClick={() => onChangeMode('terms')}
                  className={`flex-1 rounded-full px-4 py-1.5 text-[12px] font-semibold whitespace-nowrap transition-all sm:flex-initial ${
                    isTerms
                      ? 'bg-[var(--t-surface)] text-[var(--t-masthead)] shadow-xs'
                      : 'text-[var(--t-text-secondary)] hover:text-[var(--t-masthead)]'
                  }`}
                >
                  Terms of Service
                </button>
                <button
                  type="button"
                  onClick={() => onChangeMode('privacy')}
                  className={`flex-1 rounded-full px-4 py-1.5 text-[12px] font-semibold whitespace-nowrap transition-all sm:flex-initial ${
                    !isTerms
                      ? 'bg-[var(--t-surface)] text-[var(--t-masthead)] shadow-xs'
                      : 'text-[var(--t-text-secondary)] hover:text-[var(--t-masthead)]'
                  }`}
                >
                  Privacy Policy
                </button>
              </div>
            </div>

            {/* Structured Numbered List Body */}
            <div
              className="flex-1 overflow-y-auto px-6 py-5"
              data-lenis-prevent
            >
              <p className="mb-5 text-[13px] leading-relaxed text-[var(--t-text-secondary)]">
                {isTerms
                  ? 'Please review these terms before using SemCheck to look up results, explore study resources, or view cohort rankings.'
                  : 'Your privacy matters. Below is a clear summary of how SemCheck handles credentials, academic records, and browser storage.'}
              </p>

              <ol className="divide-y divide-[var(--t-border)]">
                {sections.map((section) => (
                  <li key={section.number} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-mono text-[11px] font-bold tracking-wider text-[var(--t-accent)] tabular-nums">
                        {section.number}
                      </span>
                      <h3 className="font-display text-[14.5px] font-bold tracking-[-0.015em] text-[var(--t-masthead)]">
                        {section.title}
                      </h3>
                    </div>
                    <ul className="mt-2 space-y-1.5 pl-6">
                      {section.points.map((point, idx) => (
                        <li
                          key={idx}
                          className="list-disc text-[13px] leading-relaxed text-[var(--t-text-secondary)] marker:text-[var(--t-border-strong)]"
                        >
                          {point}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            </div>

            {/* Footer */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[var(--t-border)] px-6 py-4">
              <p className="text-[11.5px] text-[var(--t-text-muted)]">
                Provisional academic reference · Not official GGSIPU portal
              </p>
              <button
                type="button"
                onClick={onClose}
                className="pro-btn-primary h-9 shrink-0 px-5 text-[12.5px] font-semibold"
              >
                Done
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
