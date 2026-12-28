import { initializeApp } from "firebase/app";
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  documentId,
  getCountFromServer,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  initializeFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  startAfter,
  updateDoc,
  where,
} from "firebase/firestore";
import firebaseConfig from "../../../firebase-applet-config.json";
import { resolveCollegeInfo } from "../../../shared/ipuColleges.js";
import { resolveProgrammeInfo } from "../../../shared/ipuProgrammes.js";
import { computeStudentMetrics } from "../../../shared/ipuEngine.js";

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

export const OperationType = {
  CREATE: "create",
  UPDATE: "update",
  DELETE: "delete",
  LIST: "list",
  GET: "get",
  WRITE: "write",
};

export function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: null,
      email: null,
      emailVerified: null,
      isAnonymous: null,
      tenantId: null,
      providerInfo: [],
    },
  };
  console.error("Firestore Error:", JSON.stringify(errInfo));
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

const LEADERBOARD_CACHE_KEY = "yyy_firestore_leaderboard_cache_v2";
const LEADERBOARD_CACHE_TTL_MS = 5 * 60 * 1000;
let memoryLeaderboardCache = null;

export function readCachedLeaderboardEntries() {
  const now = Date.now();
  if (memoryLeaderboardCache && Array.isArray(memoryLeaderboardCache.entries)) {
    return {
      entries: memoryLeaderboardCache.entries,
      fetchedAt: memoryLeaderboardCache.fetchedAt,
      isFresh: now - memoryLeaderboardCache.fetchedAt < LEADERBOARD_CACHE_TTL_MS,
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
      meta: parsed?.meta || null,
      isFresh: fetchedAt > 0 && now - fetchedAt < LEADERBOARD_CACHE_TTL_MS,
    };
  } catch {
    return { entries: [], fetchedAt: 0, meta: null, isFresh: false };
  }
}

function writeCachedLeaderboardEntries(entries, fetchedAt = Date.now(), meta = null) {
  const safeEntries = Array.isArray(entries) ? entries : [];
  memoryLeaderboardCache = { entries: safeEntries, fetchedAt, meta };
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      LEADERBOARD_CACHE_KEY,
      JSON.stringify({ entries: safeEntries, fetchedAt, meta })
    );
  } catch {
    // Ignore storage quota errors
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
  writeCachedLeaderboardEntries(next, cached.fetchedAt, cached.meta);
}

function upsertCachedLeaderboardEntry(entry) {
  if (!entry?.enrollmentNo) return;
  const cached = readCachedLeaderboardEntries();
  const rest = cached.entries.filter((e) => e?.enrollmentNo !== entry.enrollmentNo);
  const next = [entry, ...rest].sort((a, b) => Number(b?.cgpa || 0) - Number(a?.cgpa || 0));
  writeCachedLeaderboardEntries(next, Date.now(), null);
}

const clampStr = (v, min, max, fb) => {
  const s = String(v || "").trim().slice(0, max);
  return s.length < min ? fb.slice(0, max) : s;
};
const clampNum = (v, min, max) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Number(n.toFixed(2)))) : min;
};
const hashAvatarId = (seed = "") => {
  let h = 0;
  for (const ch of String(seed)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % 17;
};

export function buildCloudLeaderboardEntry(student) {
  const enrollmentNo = String(student?.enrollmentNo || "").trim();
  const metrics = computeStudentMetrics(student);
  const college = resolveCollegeInfo({
    collegeCode: student.collegeCode,
    enrollmentNo,
    collegeShort: student.collegeShort,
    collegeName: student.collegeName,
  });
  const prog = resolveProgrammeInfo({
    programmeCode: student.programmeCode,
    enrollmentNo,
    programmeShort: student.programmeShort,
    programmeName: student.programmeName,
  });

  const semesters = (Array.isArray(student.semesters) ? student.semesters : [])
    .slice(0, 12)
    .map((sem, i) => ({
      semester: Math.min(12, Math.max(1, Math.round(Number(sem?.semester) || i + 1))),
      examSession: clampStr(sem?.examSession, 2, 48, "GGSIPU Exam"),
      subjects: (Array.isArray(sem?.subjects) ? sem.subjects : []).slice(0, 20).map((sub, j) => ({
        paperCode: clampStr(sub?.paperCode || sub?.code, 2, 24, `P${j + 1}`),
        subjectName: clampStr(sub?.subjectName || sub?.name, 2, 120, "Subject"),
        credits: clampNum(sub?.credits ?? 4, 0, 12),
        creditsExplicit: Boolean(sub?.creditsExplicit),
        type: clampStr(sub?.type, 2, 24, "Theory"),
        internal: Math.round(clampNum(sub?.internal ?? 0, 0, 100)),
        external: Math.round(clampNum(sub?.external ?? 0, 0, 100)),
      })),
    }));

  const semesterSummaries = (metrics.semesterSummaries || []).slice(0, 12).map((s) => ({
    semester: Math.min(12, Math.max(1, Math.round(Number(s.semester) || 1))),
    examSession: clampStr(s.examSession, 2, 48, "GGSIPU Exam"),
    sgpa: clampNum(s.sgpa, 0, 10),
    percentage: clampNum(s.percentage, 0, 100),
    earnedCredits: clampNum(s.earnedCredits, 0, 60),
    totalCredits: clampNum(s.totalCredits, 0, 60),
    subjectCount: Math.min(20, Math.max(0, Math.round(Number(s.subjectCount) || 0))),
  }));

  const topSubjects = semesters
    .flatMap((sem) =>
      sem.subjects.map((sub) => ({
        paperCode: sub.paperCode,
        subjectName: sub.subjectName,
        semester: sem.semester,
        credits: sub.credits,
        internal: sub.internal,
        external: sub.external,
        total: Math.min(100, sub.internal + sub.external),
      }))
    )
    .sort((a, b) => b.total - a.total)
    .slice(0, 6);

  const latestSgpa = semesterSummaries[semesterSummaries.length - 1]?.sgpa ?? metrics.cgpa;

  return {
    enrollmentNo,
    displayName: clampStr(student.name, 2, 80, "GGSIPU Student"),
    instituteCode: clampStr(college.code, 1, 16, "000"),
    instituteShort: clampStr(college.short, 2, 32, "GGSIPU"),
    instituteName: clampStr(college.name, 2, 160, "Affiliated GGSIPU Institute"),
    programCode: clampStr(prog.code, 1, 16, "027"),
    programName: clampStr(prog.short || prog.name, 2, 80, "GGSIPU Programme"),
    batch: clampStr(String(student.batchYear || 2024), 4, 16, "2024"),
    cgpa: clampNum(metrics.cgpa, 0, 10),
    latestSgpa: clampNum(latestSgpa, 0, 10),
    percentage: clampNum(metrics.ipuPercentage, 0, 100),
    totalCredits: clampNum(metrics.earnedCredits, 0, 400),
    semesterCount: Math.min(12, Math.max(1, semesters.length)),
    semesterSummaries,
    topSubjects,
    semesters,
    avatarId: hashAvatarId(enrollmentNo || student.name),
    avatarCustom: false,
    isPublic: true,
  };
}

export async function syncStudentToCloudLeaderboard(student) {
  const entry = buildCloudLeaderboardEntry(student);
  if (!/^[a-zA-Z0-9_-]{6,20}$/.test(entry.enrollmentNo) || entry.semesters.length === 0) {
    return entry;
  }
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return entry;
  }

  const path = `leaderboard_entries/${entry.enrollmentNo}`;
  const docRef = doc(db, "leaderboard_entries", entry.enrollmentNo);
  try {
    const existing = await getDoc(docRef);
    let finalAvatarId = entry.avatarId;
    let finalAvatarCustom = false;

    if (existing.exists()) {
      const prev = existing.data();
      if (prev?.avatarCustom && typeof prev.avatarId === "number" && prev.avatarId >= 0 && prev.avatarId <= 16) {
        finalAvatarId = Math.round(prev.avatarId);
        finalAvatarCustom = true;
      }
      const { enrollmentNo: _omit, ...updatable } = entry;
      await updateDoc(docRef, {
        ...updatable,
        avatarId: finalAvatarId,
        avatarCustom: finalAvatarCustom,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        ...entry,
        ownerUid: "portal",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    const synced = { ...entry, avatarId: finalAvatarId, avatarCustom: finalAvatarCustom };
    upsertCachedLeaderboardEntry(synced);
    return synced;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export const LEADERBOARD_PAGE_SIZE = 25;

export async function fetchLeaderboardPage({
  pageSize = LEADERBOARD_PAGE_SIZE,
  cursor = null,
  college = "ALL",
  program = "ALL",
  force = false,
} = {}) {
  const isDefaultFirstPage = !cursor && college === "ALL" && program === "ALL";
  const cached = isDefaultFirstPage ? readCachedLeaderboardEntries() : null;
  if (isDefaultFirstPage && !force && cached?.isFresh && cached.entries.length > 0) {
    const sliced = cached.entries.slice(0, pageSize);
    const last = sliced[sliced.length - 1];
    return {
      entries: sliced,
      cursor: cached.meta?.cursor ?? (last ? { cgpa: Number(last.cgpa || 0), id: last.enrollmentNo } : null),
      hasMore: Boolean(cached.meta?.hasMore ?? cached.entries.length >= pageSize),
      totalCount: typeof cached.meta?.totalCount === "number" ? cached.meta.totalCount : null,
      usedFallback: Boolean(cached.meta?.usedFallback),
    };
  }

  const path = "leaderboard_entries";
  const filters = [where("isPublic", "==", true)];
  if (college && college !== "ALL") filters.push(where("instituteShort", "==", college));
  if (program && program !== "ALL") filters.push(where("programName", "==", program));

  try {
    const constraints = [
      ...filters,
      orderBy("cgpa", "desc"),
      orderBy(documentId()),
      ...(cursor ? [startAfter(cursor.cgpa, cursor.id)] : []),
      limit(pageSize + 1),
    ];

    const [snap, countSnap] = await Promise.all([
      getDocs(query(collection(db, path), ...constraints)),
      !cursor ? getCountFromServer(query(collection(db, path), ...filters)).catch(() => null) : Promise.resolve(null),
    ]);

    const hasMore = snap.docs.length > pageSize;
    const docs = hasMore ? snap.docs.slice(0, pageSize) : snap.docs;
    const entries = docs.map((d) => d.data());
    const lastDoc = docs[docs.length - 1];
    const nextCursor = lastDoc
      ? { cgpa: Number(lastDoc.data()?.cgpa || 0), id: lastDoc.id }
      : null;

    const totalCount = countSnap ? countSnap.data().count : null;
    if (isDefaultFirstPage) {
      writeCachedLeaderboardEntries(entries, Date.now(), {
        cursor: nextCursor,
        hasMore,
        totalCount,
        usedFallback: false,
      });
    }

    return {
      entries,
      cursor: nextCursor,
      hasMore,
      totalCount,
      usedFallback: false,
    };
  } catch (error) {
    const isMissingIndex =
      error?.code === "failed-precondition" ||
      String(error?.message || "").toLowerCase().includes("index");

    if (isMissingIndex) {
      const snap = await getDocs(query(collection(db, path), ...filters, limit(100)));
      const sorted = snap.docs
        .map((d) => d.data())
        .sort((a, b) => Number(b.cgpa || 0) - Number(a.cgpa || 0));
      if (isDefaultFirstPage) writeCachedLeaderboardEntries(sorted);
      return {
        entries: sorted,
        cursor: null,
        hasMore: false,
        totalCount: sorted.length,
        usedFallback: true,
      };
    }

    if (isDefaultFirstPage && cached?.entries.length > 0) {
      return {
        entries: cached.entries,
        cursor: null,
        hasMore: false,
        totalCount: null,
        usedFallback: true,
      };
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchCloudLeaderboardEntries({ force = false } = {}) {
  const res = await fetchLeaderboardPage({ pageSize: 100, force });
  return res.entries;
}

export async function fetchStudentByEnrollment(enrollmentNo) {
  const cleanEnrollment = String(enrollmentNo || "").trim();
  if (!/^[a-zA-Z0-9_-]{6,20}$/.test(cleanEnrollment)) return null;

  const path = `leaderboard_entries/${cleanEnrollment}`;
  try {
    const snap = await getDoc(doc(db, "leaderboard_entries", cleanEnrollment));
    if (!snap.exists()) return null;
    return snap.data();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function updateCloudLeaderboardAvatar(enrollmentNo, avatarId) {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return false;
  }
  const cleanEnrollment = String(enrollmentNo || "").trim();
  if (!/^[a-zA-Z0-9_-]{6,20}$/.test(cleanEnrollment)) return false;

  const safeAvatarId = Math.min(16, Math.max(0, Math.round(Number(avatarId) || 0)));
  const path = `leaderboard_entries/${cleanEnrollment}`;
  try {
    await updateDoc(doc(db, "leaderboard_entries", cleanEnrollment), {
      avatarId: safeAvatarId,
      avatarCustom: true,
      updatedAt: serverTimestamp(),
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

const PRESENCE_SESSION_KEY = "yyy_presence_session_v1";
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
    // Ignore storage errors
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
    // Fallback below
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
    // Ignore storage errors
  }
  return id;
}

export function startPresenceTracking(onCountChange) {
  if (typeof window === "undefined") {
    return () => {};
  }

  const sessionId = getOrCreatePresenceSessionId();
  const presenceRef = doc(db, "active_presence", sessionId);
  let disposed = false;
  let lastPingAt = Date.now();

  const PRESENCE_TTL_MS = 10 * 60 * 1000;

  const sendHeartbeat = () => {
    if (disposed) return;
    lastPingAt = Date.now();
    void setDoc(presenceRef, {
      sessionId,
      active: true,
      lastSeen: serverTimestamp(),
      expiresAt: Timestamp.fromMillis(Date.now() + PRESENCE_TTL_MS),
    }).catch(() => {
      // Offline or blocked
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

export { db };
