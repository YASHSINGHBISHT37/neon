/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import {
  buildRankedStudents,
  normalizeStudentCredits,
} from '../../shared/ipuEngine';
import {
  applyThemeToDocument,
  applyThemeWithTransition,
  getThemeEdition,
} from './lib/themes';
import {
  cloudEntryToStudent,
  fetchCloudLeaderboardEntries,
  readCachedLeaderboardEntries,
  startPresenceTracking,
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
import { LegalModal } from './components/ui/LegalModal.jsx';
import { ErrorBoundary } from './components/ui/ErrorBoundary.jsx';
import { OfflineIndicator } from './components/ui/OfflineIndicator.jsx';
import { PageTransition } from './components/ui/PageTransition.jsx';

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
  const themeMountedRef = useRef(false);

  useEffect(() => {
    if (!themeMountedRef.current) {
      themeMountedRef.current = true;
      applyThemeToDocument(activeTheme);
    } else {
      applyThemeWithTransition(activeTheme);
    }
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

  const [cloudEntries, setCloudEntries] = useState(
    () => readCachedLeaderboardEntries().entries
  );
  const [cloudLoaded, setCloudLoaded] = useState(false);
  const [cloudLoading, setCloudLoading] = useState(false);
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
      login: 'SemCheck — GGSIPU Results & Analytics',
      result: 'Analytics · SemCheck',
      leaderboard: 'Leaderboard · SemCheck',
      resources: 'Study Resources · SemCheck',
    };
    document.title = titles[activeTab] || 'SemCheck';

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

  const refreshCloudLeaderboard = useCallback(async ({ force = false } = {}) => {
    setCloudLoading(true);
    try {
      const list = await fetchCloudLeaderboardEntries({ force });
      setCloudEntries(list);
      setCloudLoaded(true);
    } catch {
      // Offline or rules unavailable — continue gracefully with local records
    } finally {
      setCloudLoading(false);
    }
  }, []);

  // Load leaderboard lazily only when the user opens the Leaderboard tab (uses 5-min cache)
  useEffect(() => {
    if (activeTab !== 'leaderboard') return;
    void refreshCloudLeaderboard({ force: false });
  }, [activeTab, refreshCloudLeaderboard]);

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
        await syncStudentToCloudLeaderboard(normalized);
      } catch (err) {
        console.warn('Leaderboard sync failed:', err);
      }
    },
    [recordRecent]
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
      void syncStudentToCloudLeaderboard(updatedStudent).catch(() => {});
    },
    [students]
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
          if (!updated) {
            return syncStudentToCloudLeaderboard(updatedStudent);
          }
        })
        .catch(() => {});
    },
    [students]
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
          <PageTransition pageKey={activeTab}>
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
                isLoading={cloudLoading}
              />
            )}
          </PageTransition>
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

        <LegalModal
          mode={legalModal}
          onChangeMode={setLegalModal}
          onClose={() => setLegalModal(null)}
        />
      </div>
    </ErrorBoundary>
  );
}

export default App;
