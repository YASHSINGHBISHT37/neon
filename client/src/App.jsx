/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import {
  buildRankedStudents,
  normalizeStudentCredits,
} from '../../shared/ipuEngine';
import {
  applyThemeToDocument,
  getThemeEdition,
} from './lib/themes';
import {
  cloudEntryToStudent,
  fetchCloudLeaderboardEntries,
  startPresenceTracking,
  subscribeToCloudLeaderboard,
  syncStudentToCloudLeaderboard,
  updateCloudLeaderboardAvatar,
} from './lib/firebase';
import { MobileLiquidDock, TopNav } from './components/layout/TopNav.jsx';
import { Footer } from './components/layout/Footer.jsx';
import { LoginView } from './components/views/LoginView.jsx';
import { ResultDashboardView } from './components/views/ResultDashboardView.jsx';
import { StudyResourcesView } from './components/views/StudyResourcesView.jsx';
import { LeaderboardView } from './components/views/LeaderboardView.jsx';
import { CommandPalette } from './components/ui/CommandPalette.jsx';
import { ErrorBoundary } from './components/ui/ErrorBoundary.jsx';
import { OfflineIndicator } from './components/ui/OfflineIndicator.jsx';

const STORAGE_STUDENTS_KEY = 'ipu_result_finder_students_v3';
const STORAGE_BOOKMARKS_KEY = 'ipu_result_finder_bookmarks_v2';
const STORAGE_RECENT_KEY = 'ipu_result_finder_recent_v2';
const STORAGE_THEME_KEY = 'ipu_result_finder_theme_v5';

// Purge legacy cached user records from earlier sessions
if (typeof window !== 'undefined') {
  try {
    window.localStorage.removeItem('ipu_result_finder_students_v2');
    window.localStorage.removeItem('ipu_result_finder_bookmarks_v1');
    window.localStorage.removeItem('ipu_result_finder_recent_v1');
    window.localStorage.removeItem('ipu_learned_credits_v1');
  } catch {
    // Ignore storage access errors
  }
}

function safeJsonParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function mergeStudents(existing, incomingList) {
  const map = new Map();
  for (const s of existing) {
    if (s?.enrollmentNo) map.set(s.enrollmentNo, normalizeStudentCredits(s));
  }
  for (const s of incomingList) {
    if (s?.enrollmentNo) map.set(s.enrollmentNo, normalizeStudentCredits(s));
  }
  return Array.from(map.values());
}

export function App() {
  const [themeId, setThemeId] = useState(() => {
    const saved = localStorage.getItem(STORAGE_THEME_KEY);
    return getThemeEdition(saved).id;
  });

  const activeTheme = useMemo(() => getThemeEdition(themeId), [themeId]);

  useEffect(() => {
    applyThemeToDocument(activeTheme);
    localStorage.setItem(STORAGE_THEME_KEY, activeTheme.id);
  }, [activeTheme]);

  const handleToggleDarkMode = useCallback(() => {
    setThemeId((prev) => {
      const current = getThemeEdition(prev);
      return current.isDark ? 'ios-light' : 'ios-dark';
    });
  }, []);

  const [students, setStudents] = useState(() => {
    const stored = safeJsonParse(localStorage.getItem(STORAGE_STUDENTS_KEY), []);
    return Array.isArray(stored) ? stored.map(normalizeStudentCredits) : [];
  });

  const [bookmarks, setBookmarks] = useState(() => {
    const stored = safeJsonParse(localStorage.getItem(STORAGE_BOOKMARKS_KEY), []);
    return Array.isArray(stored) ? stored : [];
  });

  const [recentEnrollments, setRecentEnrollments] = useState(() => {
    const stored = safeJsonParse(localStorage.getItem(STORAGE_RECENT_KEY), []);
    return Array.isArray(stored) ? stored : [];
  });

  const [selectedEnrollment, setSelectedEnrollment] = useState(() => {
    const stored = safeJsonParse(localStorage.getItem(STORAGE_STUDENTS_KEY), []);
    return Array.isArray(stored) && stored[0]?.enrollmentNo
      ? stored[0].enrollmentNo
      : '';
  });

  const [activeTab, setActiveTab] = useState(() => {
    const stored = safeJsonParse(localStorage.getItem(STORAGE_STUDENTS_KEY), []);
    return Array.isArray(stored) && stored.length > 0 ? 'result' : 'login';
  });

  const [cloudEntries, setCloudEntries] = useState([]);
  const [cloudLoaded, setCloudLoaded] = useState(false);
  const syncedOnceRef = useRef(new Set());
  const [onlineCount, setOnlineCount] = useState(1);
  const [commandOpen, setCommandOpen] = useState(false);
  const [legalModal, setLegalModal] = useState(null);
  const [resourceDeepLink, setResourceDeepLink] = useState(null);
  const lenisRef = useRef(null);

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.0,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      autoRaf: true,
      allowNestedScroll: true,
    });

    lenisRef.current = lenis;
    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (commandOpen || legalModal) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [commandOpen, legalModal]);

  useEffect(() => {
    const titles = {
      login: 'IPU Result — GGSIPU Results & Analytics',
      result: 'Analytics · IPU Result',
      leaderboard: 'Leaderboard · IPU Result',
      resources: 'Study Resources · IPU Result',
    };
    document.title = titles[activeTab] || 'IPU Result';

    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [activeTab]);

  useEffect(() => {
    localStorage.setItem(STORAGE_STUDENTS_KEY, JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem(STORAGE_BOOKMARKS_KEY, JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_RECENT_KEY, JSON.stringify(recentEnrollments));
  }, [recentEnrollments]);

  const refreshCloudLeaderboard = useCallback(async () => {
    try {
      const list = await fetchCloudLeaderboardEntries();
      setCloudEntries(list);
    } catch {
      // Offline or rules unavailable — continue gracefully with local records
    }
  }, []);

  useEffect(() => {
    const unsub = subscribeToCloudLeaderboard(setCloudEntries, (connected) => {
      if (connected) setCloudLoaded(true);
    });
    return () => unsub();
  }, []);

  // Automatically backfill locally saved students that aren't in the cloud leaderboard yet
  useEffect(() => {
    if (!cloudLoaded || students.length === 0) return;
    const cloudMap = new Map(cloudEntries.map((c) => [c.enrollmentNo, c]));
    const toSync = students.filter((s) => {
      if (!s?.enrollmentNo || syncedOnceRef.current.has(s.enrollmentNo)) {
        return false;
      }
      const existing = cloudMap.get(s.enrollmentNo);
      return !existing || !Array.isArray(existing.semesters) || existing.semesters.length === 0;
    });
    if (toSync.length === 0) return;

    for (const student of toSync.slice(0, 5)) {
      syncedOnceRef.current.add(student.enrollmentNo);
      void syncStudentToCloudLeaderboard(student).catch((err) => {
        console.warn('Auto leaderboard sync failed:', err);
      });
    }
  }, [cloudLoaded, students, cloudEntries]);

  useEffect(() => {
    return startPresenceTracking(setOnlineCount);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      } else if (
        e.key === '/' &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes(
          document.activeElement?.tagName || ''
        )
      ) {
        e.preventDefault();
        setCommandOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const rankedStudents = useMemo(
    () => buildRankedStudents(students),
    [students]
  );

  const currentStudent = useMemo(() => {
    return (
      students.find((s) => s.enrollmentNo === selectedEnrollment) ||
      students[0] ||
      null
    );
  }, [students, selectedEnrollment]);

  const recordRecent = useCallback((enrollmentNo) => {
    if (!enrollmentNo) return;
    setRecentEnrollments((prev) =>
      [enrollmentNo, ...prev.filter((id) => id !== enrollmentNo)].slice(0, 8)
    );
  }, []);

  const handleSelectStudent = useCallback(
    (enrollmentNo) => {
      if (!students.some((s) => s.enrollmentNo === enrollmentNo)) {
        const cloudMatch = cloudEntries.find(
          (c) => c.enrollmentNo === enrollmentNo
        );
        const hydrated = cloudEntryToStudent(cloudMatch);
        if (hydrated) {
          setStudents((prev) =>
            mergeStudents(prev, [normalizeStudentCredits(hydrated)])
          );
        }
      }
      setSelectedEnrollment(enrollmentNo);
      recordRecent(enrollmentNo);
      setActiveTab('result');
    },
    [students, cloudEntries, recordRecent]
  );

  const handleStudentFetched = useCallback(
    async (rawStudent) => {
      const normalized = normalizeStudentCredits(rawStudent);
      setStudents((prev) => mergeStudents(prev, [normalized]));
      setSelectedEnrollment(normalized.enrollmentNo);
      recordRecent(normalized.enrollmentNo);
      setActiveTab('result');
      try {
        syncedOnceRef.current.add(normalized.enrollmentNo);
        const synced = await syncStudentToCloudLeaderboard(normalized);
        if (synced) void refreshCloudLeaderboard();
      } catch (err) {
        console.warn('Leaderboard sync failed:', err);
      }
    },
    [recordRecent, refreshCloudLeaderboard]
  );

  const handleToggleBookmark = useCallback((enrollmentNo) => {
    setBookmarks((prev) =>
      prev.includes(enrollmentNo)
        ? prev.filter((id) => id !== enrollmentNo)
        : [enrollmentNo, ...prev].slice(0, 20)
    );
  }, []);

  const handleOpenResource = useCallback((target) => {
    setResourceDeepLink(target);
    setActiveTab('resources');
  }, []);

  const handleUpdateSubjectCredits = useCallback(
    (enrollmentNo, semester, paperCode, nextCredits) => {
      const clampedCredits = Math.min(
        12,
        Math.max(1, Math.round(Number(nextCredits) || 1))
      );
      const target = students.find((s) => s.enrollmentNo === enrollmentNo);
      if (!target) return;
      const updatedStudent = normalizeStudentCredits({
        ...target,
        semesters: target.semesters.map((sem) => {
          if (sem.semester !== semester) return sem;
          return {
            ...sem,
            subjects: sem.subjects.map((sub) =>
              sub.paperCode === paperCode
                ? { ...sub, credits: clampedCredits, creditsExplicit: true }
                : sub
            ),
          };
        }),
      });
      setStudents((prev) =>
        prev.map((student) =>
          student.enrollmentNo === enrollmentNo ? updatedStudent : student
        )
      );
      void syncStudentToCloudLeaderboard(updatedStudent)
        .then((synced) => {
          if (synced) void refreshCloudLeaderboard();
        })
        .catch(() => {});
    },
    [students, refreshCloudLeaderboard]
  );

  const handleUpdateAvatar = useCallback(
    (enrollmentNo, avatarId) => {
      const safeAvatarId = Math.min(
        16,
        Math.max(0, Math.round(Number(avatarId) || 0))
      );
      const target = students.find((s) => s.enrollmentNo === enrollmentNo);
      if (!target) return;
      const updatedStudent = {
        ...target,
        avatarId: safeAvatarId,
        avatarCustom: true,
      };
      setStudents((prev) =>
        prev.map((student) =>
          student.enrollmentNo === enrollmentNo ? updatedStudent : student
        )
      );
      setCloudEntries((prev) =>
        prev.map((entry) =>
          entry.enrollmentNo === enrollmentNo
            ? { ...entry, avatarId: safeAvatarId, avatarCustom: true }
            : entry
        )
      );
      void updateCloudLeaderboardAvatar(enrollmentNo, safeAvatarId)
        .then((updated) => {
          if (updated) {
            void refreshCloudLeaderboard();
          } else {
            return syncStudentToCloudLeaderboard(updatedStudent).then(
              (synced) => {
                if (synced) void refreshCloudLeaderboard();
              }
            );
          }
        })
        .catch(() => {});
    },
    [students, refreshCloudLeaderboard]
  );

  const handleLogout = useCallback(() => {
    setStudents([]);
    setSelectedEnrollment('');
    setBookmarks([]);
    setRecentEnrollments([]);
    syncedOnceRef.current.clear();
    try {
      window.localStorage.removeItem(STORAGE_STUDENTS_KEY);
      window.localStorage.removeItem(STORAGE_BOOKMARKS_KEY);
      window.localStorage.removeItem(STORAGE_RECENT_KEY);
    } catch {
      // Ignore storage access errors
    }
    setActiveTab('login');
  }, []);

  const totalIndexedStudents = useMemo(() => {
    const ids = new Set(students.map((s) => s.enrollmentNo));
    for (const c of cloudEntries) ids.add(c.enrollmentNo);
    return ids.size;
  }, [students, cloudEntries]);

  return (
    <ErrorBoundary>
      <div className="ios-canvas flex min-h-screen flex-col text-[var(--t-text)]">
        <TopNav
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          activeTheme={activeTheme}
          onSelectTheme={setThemeId}
          onToggleDarkMode={handleToggleDarkMode}
          onOpenCommandPalette={() => setCommandOpen(true)}
          onlineCount={onlineCount}
          isLoggedIn={students.length > 0}
          onLogout={handleLogout}
        />

        <main className="flex-1 pt-[62px] md:pt-[84px]">
          {activeTab === 'login' && (
            <LoginView
              onLiveStudentFetched={handleStudentFetched}
              onOpenLegal={setLegalModal}
              rankedStudents={rankedStudents}
              onSelectStudent={handleSelectStudent}
            />
          )}

          {activeTab === 'result' && (
            <ResultDashboardView
              rankedStudents={rankedStudents}
              selectedEnrollment={selectedEnrollment}
              onSelectStudent={handleSelectStudent}
              bookmarkedEnrollments={bookmarks}
              onToggleBookmark={handleToggleBookmark}
              recentEnrollments={recentEnrollments}
              onImportStudent={handleStudentFetched}
              onOpenLogin={() => setActiveTab('login')}
              onLogout={handleLogout}
              onUpdateSubjectCredits={handleUpdateSubjectCredits}
              onOpenResourceForSubject={handleOpenResource}
              activeTheme={activeTheme}
            />
          )}

          {activeTab === 'resources' && (
            <StudyResourcesView
              currentStudent={currentStudent}
              deepLinkTarget={resourceDeepLink}
              onClearDeepLink={() => setResourceDeepLink(null)}
            />
          )}

          {activeTab === 'leaderboard' && (
            <LeaderboardView
              rankedStudents={rankedStudents}
              cloudEntries={cloudEntries}
              currentUserEnrollment={selectedEnrollment}
              onInspectStudent={handleSelectStudent}
              onUpdateAvatar={handleUpdateAvatar}
              onOpenLogin={() => setActiveTab('login')}
              activeTheme={activeTheme}
            />
          )}
        </main>

        <Footer
          onOpenLegal={setLegalModal}
          onChangeTab={setActiveTab}
          totalStudents={totalIndexedStudents}
          editionName={activeTheme.name}
        />

        <MobileLiquidDock activeTab={activeTab} onChangeTab={setActiveTab} />

        <OfflineIndicator />

        <CommandPalette
          open={commandOpen}
          onClose={() => setCommandOpen(false)}
          rankedStudents={rankedStudents}
          activeTheme={activeTheme}
          onSelectTab={setActiveTab}
          onSelectStudent={handleSelectStudent}
          onSelectTheme={setThemeId}
          onOpenResource={handleOpenResource}
        />

        <AnimatePresence>
          {legalModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              role="dialog"
              aria-modal="true"
              aria-label={
                legalModal === 'terms' ? 'Terms of Service' : 'Privacy Policy'
              }
              onClick={() => setLegalModal(null)}
              className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-3 backdrop-blur-md sm:items-center sm:p-4"
            >
              <motion.div
                initial={{ opacity: 0, y: 24, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 16, scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                onClick={(e) => e.stopPropagation()}
                data-lenis-prevent
                className="ios-liquid-glass w-full max-w-lg rounded-[28px] p-6"
              >
                <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[var(--t-border-strong)] sm:hidden" />

                <div className="flex items-start justify-between gap-4 border-b border-[var(--t-border)] pb-4">
                  <div>
                    <h2 className="font-display text-[19px] font-bold text-[var(--t-masthead)]">
                      {legalModal === 'terms'
                        ? 'Terms of Service'
                        : 'Privacy Policy'}
                    </h2>
                    <p className="mt-0.5 text-[12px] text-[var(--t-text-muted)]">
                      IPU Result Finder · Independent Student Utility
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLegalModal(null)}
                    aria-label="Close dialog"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--t-surface-alt)] text-[var(--t-text-secondary)] transition-colors hover:bg-[var(--t-surface-hover)] hover:text-[var(--t-masthead)]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-4 space-y-3 text-[14px] leading-relaxed text-[var(--t-text-secondary)]">
                  {legalModal === 'terms' ? (
                    <>
                      <p>
                        IPU Result Finder is an independent academic analytics
                        tool for GGSIPU students and is not officially
                        affiliated with Guru Gobind Singh Indraprastha
                        University.
                      </p>
                      <p>
                        All marks, credits, SGPA, and CGPA values are derived
                        from your official university result sheet or live
                        portal session. Always verify official transcripts with
                        your college examination cell.
                      </p>
                    </>
                  ) : (
                    <>
                      <p>
                        Your portal password is SHA-256 hashed locally inside
                        your browser before forwarding a single session request
                        to{' '}
                        <span className="font-mono text-[12px] text-[var(--t-text)]">
                          examweb.ggsipu.ac.in
                        </span>
                        . Passwords are never stored or logged.
                      </p>
                      <p>
                        When you fetch a result via the portal or upload a
                        transcript, your academic details (name, enrollment
                        number, institute, programme, semester marks, SGPA, and
                        CGPA) are synced automatically to the shared cohort
                        leaderboard so peers can view rankings and compare
                        progress. Passwords and personal credentials are never
                        stored or shared.
                      </p>
                    </>
                  )}
                </div>

                <div className="mt-6 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setLegalModal(null)}
                    className="pro-btn-primary h-10 px-6 text-[13px] font-semibold"
                  >
                    Done
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ErrorBoundary>
  );
}

export default App;
