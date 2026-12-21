/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { initializeApp } from "firebase/app";
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  initializeFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where
} from "firebase/firestore";
import firebaseConfig from "../../../firebase-applet-config.json";
import { resolveCollegeInfo } from "../../../shared/ipuColleges";
import { resolveProgrammeInfo } from "../../../shared/ipuProgrammes";
import { computeStudentMetrics } from "../../../shared/ipuEngine";
import { MAX_AVATAR_ID, deterministicAvatarId } from "./avatars";

const app = initializeApp(firebaseConfig);
let db;
try {
  db = initializeFirestore(
    app,
    { experimentalForceLongPolling: true },
    firebaseConfig.firestoreDatabaseId
  );
} catch {
  db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
}

const OperationType = {
  CREATE: "create",
  UPDATE: "update",
  DELETE: "delete",
  LIST: "list",
  GET: "get",
  WRITE: "write"
};

function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error) {
    if (error instanceof Error && error.message.includes("the client is offline")) {
      console.error("Please check your Firebase configuration.");
    }
  }
}
if (typeof import.meta !== "undefined" && import.meta.env?.DEV) {
  void testConnection();
}

function deterministicAvatarIndex(enrollmentNo, name) {
  return deterministicAvatarId(enrollmentNo, name);
}

function clampString(val, minLen, maxLen, fallback) {
  const clean = String(val || "").trim().slice(0, maxLen);
  if (clean.length < minLen) return fallback.slice(0, maxLen);
  return clean;
}

function clampNumber(val, min, max) {
  const num = Number(val);
  if (!Number.isFinite(num)) return min;
  return Math.min(max, Math.max(min, Number(num.toFixed(2))));
}

function sanitizeSemestersForCloud(semesters) {
  if (!Array.isArray(semesters)) return [];
  return semesters.slice(0, 12).map((sem, idx) => ({
    semester: Math.min(12, Math.max(1, Math.round(Number(sem?.semester) || idx + 1))),
    examSession: clampString(sem?.examSession, 2, 48, "GGSIPU Exam"),
    subjects: (Array.isArray(sem?.subjects) ? sem.subjects : []).slice(0, 20).map((sub, subIdx) => ({
      paperCode: clampString(sub?.paperCode, 2, 24, `P${subIdx + 1}`),
      subjectName: clampString(sub?.subjectName, 2, 120, "Subject"),
      credits: clampNumber(sub?.credits ?? 4, 0, 12),
      creditsExplicit: Boolean(sub?.creditsExplicit),
      type: clampString(sub?.type, 2, 24, "Theory"),
      internal: Math.round(clampNumber(sub?.internal ?? 0, 0, 100)),
      external: Math.round(clampNumber(sub?.external ?? 0, 0, 100))
    }))
  }));
}

function buildSemesterSummariesForCloud(metrics) {
  const list = Array.isArray(metrics?.semesterSummaries) ? metrics.semesterSummaries : [];
  return list.slice(0, 12).map((s) => ({
    semester: Math.min(12, Math.max(1, Math.round(Number(s.semester) || 1))),
    examSession: clampString(s.examSession, 2, 48, "GGSIPU Exam"),
    sgpa: clampNumber(s.sgpa, 0, 10),
    percentage: clampNumber(s.percentage, 0, 100),
    earnedCredits: clampNumber(s.earnedCredits, 0, 60),
    totalCredits: clampNumber(s.totalCredits, 0, 60),
    subjectCount: Math.min(20, Math.max(0, Math.round(Number(s.subjectCount) || 0)))
  }));
}

function buildTopSubjectsForCloud(semesters) {
  const all = [];
  for (const sem of Array.isArray(semesters) ? semesters : []) {
    for (const sub of Array.isArray(sem?.subjects) ? sem.subjects : []) {
      const internal = Math.round(clampNumber(sub?.internal ?? 0, 0, 100));
      const external = Math.round(clampNumber(sub?.external ?? 0, 0, 100));
      const total = Math.min(100, internal + external);
      all.push({
        paperCode: clampString(sub?.paperCode, 2, 24, "SUB"),
        subjectName: clampString(sub?.subjectName, 2, 100, "Subject"),
        semester: Math.min(12, Math.max(1, Math.round(Number(sem?.semester) || 1))),
        credits: clampNumber(sub?.credits ?? 4, 0, 12),
        internal,
        external,
        total
      });
    }
  }
  return all.sort((a, b) => b.total - a.total).slice(0, 6);
}

function cloudEntryToStudent(entry) {
  if (!entry || !Array.isArray(entry.semesters) || entry.semesters.length === 0) {
    return null;
  }
  const batchYear = parseInt(String(entry.batch || "").slice(0, 4), 10) || 2024;
  const collegeInfo = resolveCollegeInfo({
    collegeCode: entry.instituteCode,
    enrollmentNo: entry.enrollmentNo,
    collegeShort: entry.instituteShort,
    collegeName: entry.instituteName,
  });
  const progInfo = resolveProgrammeInfo({
    programmeCode: entry.programCode,
    enrollmentNo: entry.enrollmentNo,
    programmeShort: entry.programName,
    programmeName: entry.programName,
  });
  return {
    enrollmentNo: entry.enrollmentNo,
    name: entry.displayName || "GGSIPU Student",
    collegeCode: collegeInfo.code,
    collegeShort: collegeInfo.short,
    collegeName: collegeInfo.name,
    programmeCode: progInfo.code,
    programmeShort: progInfo.short,
    programmeName: progInfo.name,
    batchYear,
    avatarId:
      typeof entry.avatarId === "number" &&
      Number.isFinite(entry.avatarId) &&
      entry.avatarId >= 0 &&
      entry.avatarId <= MAX_AVATAR_ID
        ? Math.round(entry.avatarId)
        : deterministicAvatarIndex(entry.enrollmentNo, entry.displayName),
    avatarCustom: Boolean(entry.avatarCustom),
    semesters: entry.semesters
  };
}

const LEADERBOARD_CACHE_KEY = "semcheck_leaderboard_cache_v1";
const LEADERBOARD_CACHE_TTL_MS = 5 * 60 * 1000;
let memoryLeaderboardCache = null;

function readCachedLeaderboardEntries() {
  const now = Date.now();
  if (memoryLeaderboardCache && Array.isArray(memoryLeaderboardCache.entries)) {
    return {
      entries: memoryLeaderboardCache.entries,
      fetchedAt: memoryLeaderboardCache.fetchedAt,
      isFresh: now - memoryLeaderboardCache.fetchedAt < LEADERBOARD_CACHE_TTL_MS
    };
  }
  if (typeof window === "undefined") {
    return { entries: [], fetchedAt: 0, isFresh: false };
  }
  try {
    const raw = window.localStorage.getItem(LEADERBOARD_CACHE_KEY);
    if (!raw) return { entries: [], fetchedAt: 0, isFresh: false };
    const parsed = JSON.parse(raw);
    const entries = Array.isArray(parsed?.entries) ? parsed.entries : [];
    const fetchedAt = Number(parsed?.fetchedAt) || 0;
    memoryLeaderboardCache = { entries, fetchedAt };
    return {
      entries,
      fetchedAt,
      isFresh: fetchedAt > 0 && now - fetchedAt < LEADERBOARD_CACHE_TTL_MS
    };
  } catch {
    return { entries: [], fetchedAt: 0, isFresh: false };
  }
}

function writeCachedLeaderboardEntries(entries, fetchedAt = Date.now()) {
  const safeEntries = Array.isArray(entries) ? entries : [];
  memoryLeaderboardCache = { entries: safeEntries, fetchedAt };
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      LEADERBOARD_CACHE_KEY,
      JSON.stringify({ entries: safeEntries, fetchedAt })
    );
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

function updateCachedLeaderboardAvatar(enrollmentNo, avatarId) {
  const cached = readCachedLeaderboardEntries();
  if (cached.entries.length === 0) return;
  const next = cached.entries.map((entry) =>
    entry?.enrollmentNo === enrollmentNo
      ? { ...entry, avatarId, avatarCustom: true }
      : entry
  );
  writeCachedLeaderboardEntries(next, cached.fetchedAt);
}

async function fetchCloudLeaderboardEntries({ force = false } = {}) {
  const cached = readCachedLeaderboardEntries();
  if (!force && cached.isFresh) {
    return cached.entries;
  }

  const path = "leaderboard_entries";
  try {
    const q = query(
      collection(db, path),
      where("isPublic", "==", true),
      limit(100)
    );
    const snap = await getDocs(q);
    const entries = snap.docs.map((d) => d.data());
    writeCachedLeaderboardEntries(entries);
    return entries;
  } catch (error) {
    if (cached.entries.length > 0) {
      return cached.entries;
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

async function syncStudentToCloudLeaderboard(student) {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return false;
  }
  const cleanEnrollment = String(student?.enrollmentNo || "").trim();
  if (!/^[a-zA-Z0-9_-]{6,20}$/.test(cleanEnrollment)) return false;
  if (!Array.isArray(student.semesters) || student.semesters.length === 0) return false;

  const metrics = computeStudentMetrics(student);
  const path = `leaderboard_entries/${cleanEnrollment}`;
  const docRef = doc(db, "leaderboard_entries", cleanEnrollment);
  const latestSgpa =
    metrics.semesterSummaries[metrics.semesterSummaries.length - 1]?.sgpa ?? metrics.cgpa;
  const safeSemesters = sanitizeSemestersForCloud(student.semesters);

  const collegeInfo = resolveCollegeInfo({
    collegeCode: student.collegeCode,
    enrollmentNo: cleanEnrollment,
    collegeShort: student.collegeShort,
    collegeName: student.collegeName,
  });
  const progInfo = resolveProgrammeInfo({
    programmeCode: student.programmeCode,
    enrollmentNo: cleanEnrollment,
    programmeShort: student.programmeShort,
    programmeName: student.programmeName,
  });

  const hasExplicitAvatar =
    Boolean(student.avatarCustom) &&
    typeof student.avatarId === "number" &&
    Number.isFinite(student.avatarId) &&
    student.avatarId >= 0 &&
    student.avatarId <= MAX_AVATAR_ID;
  const fallbackAvatarId = hasExplicitAvatar
    ? Math.round(student.avatarId)
    : deterministicAvatarIndex(cleanEnrollment, student.name);

  const sharedPayload = {
    displayName: clampString(student.name, 2, 80, "GGSIPU Student"),
    instituteCode: clampString(collegeInfo.code, 1, 16, "000"),
    instituteShort: clampString(collegeInfo.short, 2, 32, "GGSIPU"),
    instituteName: clampString(
      collegeInfo.name,
      2,
      160,
      "Affiliated GGSIPU Institute"
    ),
    programCode: clampString(progInfo.code, 1, 16, "027"),
    programName: clampString(
      progInfo.short || progInfo.name,
      2,
      80,
      "GGSIPU Programme"
    ),
    batch: clampString(String(student.batchYear || 2024), 4, 16, "2024"),
    cgpa: clampNumber(metrics.cgpa, 0, 10),
    latestSgpa: clampNumber(latestSgpa, 0, 10),
    percentage: clampNumber(metrics.ipuPercentage, 0, 100),
    totalCredits: clampNumber(metrics.earnedCredits, 0, 400),
    semesterCount: Math.min(12, Math.max(1, safeSemesters.length)),
    semesterSummaries: buildSemesterSummariesForCloud(metrics),
    topSubjects: buildTopSubjectsForCloud(safeSemesters),
    semesters: safeSemesters,
    avatarId: fallbackAvatarId,
    avatarCustom: hasExplicitAvatar,
    isPublic: true,
    updatedAt: serverTimestamp()
  };

  try {
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists()) {
      const existingData = existingSnap.data();
      const existingCustom = Boolean(existingData?.avatarCustom);
      const existingAvatar = existingData?.avatarId;
      const keepExistingCustom =
        !hasExplicitAvatar &&
        existingCustom &&
        typeof existingAvatar === "number" &&
        existingAvatar >= 0 &&
        existingAvatar <= MAX_AVATAR_ID;
      await updateDoc(docRef, {
        ...sharedPayload,
        avatarId: keepExistingCustom ? Math.round(existingAvatar) : fallbackAvatarId,
        avatarCustom: keepExistingCustom ? true : hasExplicitAvatar
      });
    } else {
      await setDoc(docRef, {
        enrollmentNo: cleanEnrollment,
        ownerUid: "portal",
        ...sharedPayload,
        createdAt: serverTimestamp()
      });
    }
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

async function updateCloudLeaderboardAvatar(enrollmentNo, avatarId) {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return false;
  }
  const cleanEnrollment = String(enrollmentNo || "").trim();
  if (!/^[a-zA-Z0-9_-]{6,20}$/.test(cleanEnrollment)) return false;
  const safeAvatarId = Math.min(
    MAX_AVATAR_ID,
    Math.max(0, Math.round(Number(avatarId) || 0))
  );
  const path = `leaderboard_entries/${cleanEnrollment}`;
  const docRef = doc(db, "leaderboard_entries", cleanEnrollment);
  try {
    await updateDoc(docRef, {
      avatarId: safeAvatarId,
      avatarCustom: true,
      updatedAt: serverTimestamp()
    });
    updateCachedLeaderboardAvatar(cleanEnrollment, safeAvatarId);
    return true;
  } catch (error) {
    if (
      error?.code === "not-found" ||
      String(error?.message || "").includes("No document to update")
    ) {
      return false;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

const PRESENCE_SESSION_KEY = "ipu_presence_session_v1";
const PRESENCE_HEARTBEAT_MS = 180000;
const PRESENCE_ACTIVE_WINDOW_MS = 240000;

function getOrCreatePresenceSessionId() {
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
  try {
    const existing = window.sessionStorage.getItem(PRESENCE_SESSION_KEY);
    if (existing && /^[a-z0-9]{16,32}$/.test(existing)) {
      return existing;
    }
  } catch {
    // sessionStorage unavailable
  }

  let id = "";
  try {
    if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
      const bytes = new Uint8Array(24);
      crypto.getRandomValues(bytes);
      for (let i = 0; i < bytes.length; i++) {
        id += alphabet[bytes[i] % alphabet.length];
      }
    }
  } catch {
    // fallback below
  }

  if (id.length < 24) {
    id = "";
    for (let i = 0; i < 24; i++) {
      id += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
  }

  try {
    window.sessionStorage.setItem(PRESENCE_SESSION_KEY, id);
  } catch {
    // ignore storage quota/privacy restrictions
  }
  return id;
}

function startPresenceTracking(onCountChange) {
  if (typeof window === "undefined") {
    return () => {};
  }

  const sessionId = getOrCreatePresenceSessionId();
  const presenceRef = doc(db, "active_presence", sessionId);
  let disposed = false;
  let lastPingAt = Date.now();

  const sendHeartbeat = () => {
    if (disposed) return;
    lastPingAt = Date.now();
    void setDoc(presenceRef, {
      sessionId,
      active: true,
      lastSeen: serverTimestamp()
    }).catch(() => {
      // Offline or blocked — keep local fallback active
    });
  };

  const refreshActiveCount = async () => {
    if (disposed) return;
    try {
      const cutoffMs = Date.now() - PRESENCE_ACTIVE_WINDOW_MS;
      const presenceQuery = query(
        collection(db, "active_presence"),
        where("lastSeen", ">=", Timestamp.fromMillis(cutoffMs))
      );
      const countSnap = await getCountFromServer(presenceQuery);
      if (!disposed) {
        onCountChange(Math.max(1, countSnap.data().count || 1));
      }
    } catch {
      if (!disposed) onCountChange(1);
    }
  };

  const removePresence = () => {
    void deleteDoc(presenceRef).catch(() => {});
  };

  sendHeartbeat();
  void refreshActiveCount();

  const heartbeatTimer = window.setInterval(() => {
    if (document.visibilityState === "visible") {
      sendHeartbeat();
      void refreshActiveCount();
    }
  }, PRESENCE_HEARTBEAT_MS);

  const handleVisibilityChange = () => {
    if (
      document.visibilityState === "visible" &&
      Date.now() - lastPingAt >= 60000
    ) {
      sendHeartbeat();
      void refreshActiveCount();
    }
  };

  const handlePageHide = () => {
    removePresence();
  };

  document.addEventListener("visibilitychange", handleVisibilityChange);
  window.addEventListener("pagehide", handlePageHide);

  return () => {
    disposed = true;
    window.clearInterval(heartbeatTimer);
    document.removeEventListener("visibilitychange", handleVisibilityChange);
    window.removeEventListener("pagehide", handlePageHide);
    removePresence();
  };
}

export {
  OperationType,
  cloudEntryToStudent,
  db,
  deterministicAvatarIndex,
  fetchCloudLeaderboardEntries,
  handleFirestoreError,
  readCachedLeaderboardEntries,
  startPresenceTracking,
  syncStudentToCloudLeaderboard,
  updateCloudLeaderboardAvatar,
  writeCachedLeaderboardEntries
};
