/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  classifyGgsipuSubjectType,
  resolveGgsipuSubjectCredits,
} from "../shared/ggsipuCredits.js";
import { resolveCollegeInfo } from "../shared/ipuColleges.js";
import { resolveProgrammeInfo } from "../shared/ipuProgrammes.js";

export const GGSIPU_ORIGIN = "https://examweb.ggsipu.ac.in";
export const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36";
export const SESSION_TTL_MS = 10 * 60 * 1000;
const MAX_SESSIONS = 250;
const ATTEMPT_TTL_MS = 12 * 60 * 60 * 1000;
const MAX_ATTEMPT_TRACKS = 1000;
export const MAX_GGSIPU_PASSWORD_ATTEMPTS = 3;

export const ipuSessions = new Map();
export const liveLeaderboardStore = new Map();
export const failedPasswordAttempts = new Map();

export function pruneSessions() {
  const now = Date.now();
  for (const [key, value] of ipuSessions.entries()) {
    if (now - value.createdAt > SESSION_TTL_MS) {
      ipuSessions.delete(key);
    }
  }
  while (ipuSessions.size >= MAX_SESSIONS) {
    const oldestKey = ipuSessions.keys().next().value;
    if (!oldestKey) break;
    ipuSessions.delete(oldestKey);
  }
  for (const [key, value] of failedPasswordAttempts.entries()) {
    if (now - value.updatedAt > ATTEMPT_TTL_MS) {
      failedPasswordAttempts.delete(key);
    }
  }
  while (failedPasswordAttempts.size >= MAX_ATTEMPT_TRACKS) {
    const oldestKey = failedPasswordAttempts.keys().next().value;
    if (!oldestKey) break;
    failedPasswordAttempts.delete(oldestKey);
  }
}

export function recordFailedPasswordAttempt(username, forceLocked = false) {
  const key = String(username || "").trim().toUpperCase();
  if (!key) {
    return { attemptCount: 1, maxAttempts: MAX_GGSIPU_PASSWORD_ATTEMPTS, attemptsRemaining: 2 };
  }
  const now = Date.now();
  const existing = failedPasswordAttempts.get(key);
  const baseCount =
    existing && now - existing.updatedAt <= ATTEMPT_TTL_MS ? existing.count : 0;
  const attemptCount = forceLocked
    ? Math.max(MAX_GGSIPU_PASSWORD_ATTEMPTS, baseCount + 1)
    : baseCount + 1;
  failedPasswordAttempts.set(key, { count: attemptCount, updatedAt: now });
  return {
    attemptCount,
    maxAttempts: MAX_GGSIPU_PASSWORD_ATTEMPTS,
    attemptsRemaining: Math.max(0, MAX_GGSIPU_PASSWORD_ATTEMPTS - attemptCount),
  };
}

export function clearFailedPasswordAttempts(username) {
  const key = String(username || "").trim().toUpperCase();
  if (key) failedPasswordAttempts.delete(key);
}

export function withJSessionId(urlStr, jsessionId) {
  if (!jsessionId) return urlStr;
  try {
    const parsed = new URL(urlStr, GGSIPU_ORIGIN);
    if (parsed.origin !== GGSIPU_ORIGIN) return urlStr;
    if (/;jsessionid=/i.test(parsed.pathname)) return parsed.toString();
    parsed.pathname = `${parsed.pathname};jsessionid=${encodeURIComponent(jsessionId)}`;
    return parsed.toString();
  } catch {
    return urlStr;
  }
}

export function extractJSessionId(headers, htmlBody, locationHeader) {
  const setCookies =
    typeof headers.getSetCookie === "function"
      ? headers.getSetCookie()
      : headers.get("set-cookie")
        ? [headers.get("set-cookie")]
        : [];
  let cookieSession = null;
  for (const cookie of setCookies) {
    const match = cookie.match(/JSESSIONID=([^;,\s]+)/i);
    if (match?.[1] && !/max-age=0/i.test(cookie)) {
      cookieSession = match[1];
    }
  }
  if (cookieSession) return cookieSession;
  if (locationHeader) {
    const locMatch = locationHeader.match(/;jsessionid=([A-Za-z0-9._-]+)/i);
    if (locMatch?.[1]) return locMatch[1];
  }
  if (htmlBody) {
    const urlMatch = htmlBody.match(/jsessionid=([A-Za-z0-9._-]+)/i);
    if (urlMatch?.[1]) return urlMatch[1];
  }
  return null;
}

export function readCookieValue(cookieHeader, name) {
  if (typeof cookieHeader !== "string" || !cookieHeader) return null;
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const idx = part.indexOf("=");
    if (idx < 0) continue;
    const key = part.slice(0, idx).trim();
    if (key === name) {
      try {
        return decodeURIComponent(part.slice(idx + 1).trim());
      } catch {
        return part.slice(idx + 1).trim();
      }
    }
  }
  return null;
}

export function buildCookieHeader(name, value, maxAgeSeconds, isHttps) {
  const attrs = [
    `${name}=${encodeURIComponent(value)}`,
    "HttpOnly",
    "SameSite=Lax",
    "Path=/api/ipu",
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (isHttps) attrs.push("Secure");
  return attrs.join("; ");
}

function parseLeadingNumber(raw) {
  if (typeof raw === "number" && Number.isFinite(raw)) return Math.max(0, Math.round(raw));
  if (typeof raw !== "string") return 0;
  const trimmed = raw.trim();
  if (!trimmed || /^(ab|a|absent|-|--|na|n\/a)$/i.test(trimmed)) return 0;
  const match = trimmed.match(/\d+(?:\.\d+)?/);
  if (!match) return 0;
  const parsed = Number.parseFloat(match[0]);
  return Number.isFinite(parsed) ? Math.max(0, Math.round(parsed)) : 0;
}

function stripTags(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

export function extractPortalSystemMessage(html) {
  const msgMatch = html.match(
    /<div[^>]*class="(?:[^"]*\s)?message(?:\s[^"]*)?"[^>]*>([\s\S]*?)<\/div>/i
  );
  const typeMatch = html.match(
    /<div[^>]*class="[^"]*\bmessage-type\b[^"]*"[^>]*>([\s\S]*?)<\/div>/i
  );
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const msgText = msgMatch ? stripTags(msgMatch[1]) : "";
  const typeText = typeMatch ? stripTags(typeMatch[1]).toLowerCase() : "";
  const titleText = titleMatch ? stripTags(titleMatch[1]).toLowerCase() : "";
  if (
    msgText &&
    (typeText.includes("error") ||
      titleText.includes("system message") ||
      titleText.includes("error message"))
  ) {
    return { isError: true, message: msgText };
  }
  return null;
}

export function classifyGgsipuLoginError(portalSysError, html, location = "") {
  const inlineCandidates = [];
  if (portalSysError?.message) inlineCandidates.push(portalSysError.message);

  const alertRegex =
    /<(?:div|p|span|label)[^>]*(?:class|id)=["'][^"']*(?:alert|error|danger|msg|feedback|invalid)[^"']*["'][^>]*>([\s\S]*?)<\/(?:div|p|span|label)>/gi;
  let m;
  while ((m = alertRegex.exec(html || "")) !== null) {
    const cleaned = stripTags(m[1]);
    if (cleaned && cleaned.length >= 4 && cleaned.length <= 240) {
      inlineCandidates.push(cleaned);
    }
  }

  let locText = "";
  if (location) {
    try {
      const u = new URL(location, GGSIPU_ORIGIN);
      locText = [u.searchParams.get("error"), u.searchParams.get("msg"), u.searchParams.get("message")]
        .filter(Boolean)
        .join(" ");
    } catch {
      locText = location;
    }
  }

  const combined = [...inlineCandidates, locText].filter(Boolean).join(" · ");

  if (/\b(captcha|security\s*code|verification\s*code)\b/i.test(combined)) {
    return {
      errorCode: "CAPTCHA_INVALID",
      portalMessage: portalSysError?.message || "Invalid captcha code.",
    };
  }

  if (/\b(session\s*expired|login\s*again)\b/i.test(combined)) {
    return {
      errorCode: "SESSION_EXPIRED",
      portalMessage: portalSysError?.message || "Session expired. Please refresh the captcha and try again.",
    };
  }

  if (
    /\b(locked|lockout|blocked|suspend(?:ed)?|too\s*many\s*(?:failed\s*)?attempts|max(?:imum)?\s*attempts)\b/i.test(
      combined
    )
  ) {
    return {
      errorCode: "ACCOUNT_LOCKED",
      portalMessage:
        portalSysError?.message ||
        "Your GGSIPU portal account is temporarily locked due to failed login attempts.",
    };
  }

  return {
    errorCode: "INVALID_CREDENTIALS",
    portalMessage: portalSysError?.message || "",
  };
}

export function resolveSameOriginUrl(rawPath) {
  try {
    const resolved = new URL(rawPath, GGSIPU_ORIGIN);
    if (resolved.origin !== GGSIPU_ORIGIN) return null;
    if (resolved.protocol !== "https:") return null;
    return resolved.toString();
  } catch {
    return null;
  }
}

export function extractSelectOptionValues(html, selectId) {
  const selectRegex = new RegExp(
    `<select[^>]*id=["']${selectId}["'][^>]*>([\\s\\S]*?)<\\/select>`,
    "i"
  );
  const selectMatch = html.match(selectRegex);
  if (!selectMatch?.[1]) return [];
  const values = [];
  const optionRegex = /<option[^>]*value=["']([^"']*)["'][^>]*>/gi;
  let optMatch;
  while ((optMatch = optionRegex.exec(selectMatch[1])) !== null) {
    const val = optMatch[1].trim();
    if (val && val !== "0" && !values.includes(val)) {
      values.push(val);
    }
  }
  return values;
}

export function parseTupleResultPayload(payload, defaultSemester) {
  const header = Array.isArray(payload.header)
    ? payload.header.map((h) => String(h ?? "").trim().toLowerCase())
    : [];
  const rows = Array.isArray(payload.stresult) ? payload.stresult : [];
  const findCol = (patterns, exclude = []) => {
    for (const pat of patterns) {
      const idx = header.findIndex((h, i) => !exclude.includes(i) && pat.test(h));
      if (idx >= 0) return idx;
    }
    return -1;
  };
  const semCol = findCol([/\bsem\b/, /semester/, /\beuno\b/, /\bpart\b/]);
  const codeCol = findCol([/paper\s*code/, /sub.*code/, /\bcode\b/, /paper\s*id/]);
  const nameCol = findCol([/paper\s*name/, /subject/, /title/, /\bname\b/]);
  const creditCol = findCol([/credit/, /\bcr\b/]);
  const intCol = findCol([/internal/, /minor/, /\bint\b/]);
  const extCol = findCol([/external/, /major/, /\bext\b/]);
  const totalCol = findCol([/total/, /moderated/, /marks/, /score/], [intCol, extCol]);
  const sessionCol = findCol([/exam/, /session/, /month/, /year/, /declared/]);
  const resolvedCodeCol = codeCol >= 0 ? codeCol : 1;
  const resolvedNameCol = nameCol >= 0 ? nameCol : 2;
  const subjects = [];

  for (const row of rows) {
    if (!Array.isArray(row) || row.length < 3) continue;
    const rawCode = String(row[resolvedCodeCol] ?? "").trim();
    const rawName = String(row[resolvedNameCol] ?? rawCode).trim();
    if (!rawCode && !rawName) continue;

    let semester = defaultSemester;
    if (semCol >= 0 && row[semCol] !== undefined && row[semCol] !== null) {
      const parsedSem = parseLeadingNumber(String(row[semCol]));
      if (parsedSem >= 1 && parsedSem <= 12) {
        semester = parsedSem;
      }
    }

    let internal = intCol >= 0 ? parseLeadingNumber(row[intCol]) : 0;
    let external = extCol >= 0 ? parseLeadingNumber(row[extCol]) : 0;
    const total = totalCol >= 0 ? parseLeadingNumber(row[totalCol]) : 0;

    if (intCol < 0 && extCol < 0 && totalCol < 0) {
      const numericCells = [];
      for (let j = 3; j < row.length; j++) {
        if (j === 6) continue;
        const cellStr = String(row[j] ?? "").trim();
        if (/^\d{1,3}(?:\.\d+)?(?:\s*\(|$)/.test(cellStr)) {
          numericCells.push(parseLeadingNumber(cellStr));
        }
      }
      if (numericCells.length >= 2) {
        internal = numericCells[0];
        external = numericCells[1];
      } else if (numericCells.length === 1) {
        external = numericCells[0];
      }
    } else if (internal === 0 && external === 0 && total > 0) {
      external = total;
    } else if (total > 0 && internal + external === 0) {
      external = total;
    }

    if (internal + external > 100 && total > 0 && total <= 100) {
      internal = Math.min(internal, total);
      external = Math.max(0, total - internal);
    }

    const parenCreditMatch =
      rawCode.match(/[\[(]\s*(\d{1,2})\s*(?:cr(?:edit)?s?)?\s*[\])]/i) ||
      rawName.match(/[\[(]\s*(\d{1,2})\s*(?:cr(?:edit)?s?)?\s*[\])]\s*$/i);
    const explicitCredit =
      creditCol >= 0
        ? parseLeadingNumber(row[creditCol])
        : parenCreditMatch
          ? Number.parseInt(parenCreditMatch[1], 10)
          : 0;
    const hasExplicitCredit = explicitCredit >= 1 && explicitCredit <= 12;
    const credits = resolveGgsipuSubjectCredits(
      rawCode,
      rawName,
      hasExplicitCredit ? explicitCredit : null
    );
    const subjectType = classifyGgsipuSubjectType(rawCode, rawName);
    const examSession =
      sessionCol >= 0 && row[sessionCol]
        ? String(row[sessionCol]).trim()
        : `Semester ${semester}`;

    subjects.push({
      semester,
      examSession,
      paperCode: rawCode || `SUB-${subjects.length + 1}`,
      subjectName: rawName || rawCode,
      credits,
      creditsExplicit: hasExplicitCredit,
      internal,
      external,
      type: subjectType,
    });
  }

  return {
    profile: payload.stprofile,
    subjects,
    hasExplicitSemesterCol: semCol >= 0,
  };
}

export function buildStudentRecordFromGgsipu(profile, subjects, fallbackEnrollment) {
  const enrollmentNo =
    String(profile?.nrollno ?? fallbackEnrollment).replace(/\D/g, "") || fallbackEnrollment;
  const collegeCode = enrollmentNo.length >= 6 ? enrollmentNo.slice(3, 6) : "000";
  const programmeCode = enrollmentNo.length >= 9 ? enrollmentNo.slice(6, 9) : "000";
  const batchSuffix = enrollmentNo.length === 11 ? Number(enrollmentNo.slice(9, 11)) : NaN;
  const batchYear =
    parseLeadingNumber(profile?.byoa ?? profile?.yoa) ||
    (Number.isFinite(batchSuffix) ? 2000 + batchSuffix : new Date().getFullYear());
  const collegeInfo = resolveCollegeInfo({
    collegeCode,
    enrollmentNo,
    collegeName: profile?.iname ?? profile?.instname,
  });
  const progInfo = resolveProgrammeInfo({
    programmeCode,
    enrollmentNo,
    programmeName: profile?.prgname,
  });
  const instName = collegeInfo.name;
  const prgName = progInfo.name;
  const studentName = String(profile?.stname ?? `Student ${enrollmentNo}`)
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());

  const semMap = new Map();
  for (const sub of subjects) {
    if (!semMap.has(sub.semester)) {
      semMap.set(sub.semester, {
        semester: sub.semester,
        examSession: sub.examSession,
        subjects: [],
      });
    }
    const bucket = semMap.get(sub.semester);
    const existingIdx = bucket.subjects.findIndex((s) => s.paperCode === sub.paperCode);
    const entry = {
      paperCode: sub.paperCode,
      subjectName: sub.subjectName,
      credits: sub.credits,
      creditsExplicit: sub.creditsExplicit,
      internal: sub.internal,
      external: sub.external,
      type: sub.type,
    };
    if (existingIdx >= 0) {
      const prevTotal =
        bucket.subjects[existingIdx].internal + bucket.subjects[existingIdx].external;
      if (entry.internal + entry.external >= prevTotal) {
        bucket.subjects[existingIdx] = entry;
      }
    } else {
      bucket.subjects.push(entry);
    }
  }

  return {
    enrollmentNo,
    name: studentName,
    collegeCode: collegeInfo.code,
    collegeShort: collegeInfo.short,
    collegeName: instName,
    programmeCode: progInfo.code,
    programmeShort: progInfo.short,
    programmeName: prgName,
    batchYear,
    shift: "Morning",
    isCustom: true,
    semesters: Array.from(semMap.values()).sort((a, b) => a.semester - b.semester),
  };
}

export async function fetchGgsipuSearch(flag, euno, jsessionId) {
  const url = withJSessionId(
    `${GGSIPU_ORIGIN}/web/student/search?flag=${encodeURIComponent(
      flag
    )}&euno=${encodeURIComponent(euno)}`,
    jsessionId
  );
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: {
        "User-Agent": BROWSER_UA,
        Accept: "application/json, text/plain, */*",
        "X-Requested-With": "XMLHttpRequest",
        Referer: `${GGSIPU_ORIGIN}/web/student/studenthome`,
        Cookie: `JSESSIONID=${jsessionId}`,
      },
      signal: AbortSignal.timeout(10000),
    });
    const text = await res.text();
    if (!text.trim()) return { status: "EMPTY" };
    const data = JSON.parse(text);
    const statusUpper = String(data.status ?? "").toUpperCase();
    if (statusUpper === "ERROR") {
      const errMsg = String(data.message ?? "");
      if (errMsg.toLowerCase().includes("session expired")) {
        return { status: "EXPIRED", errorMessage: errMsg };
      }
      return { status: "ERROR", errorMessage: errMsg };
    }
    if (statusUpper === "OK" && data.message) {
      const parsed =
        typeof data.message === "string" ? JSON.parse(data.message) : data.message;
      if (Array.isArray(parsed.stresult) && parsed.stresult.length > 0) {
        return { status: "OK", payload: parsed };
      }
      return { status: "EMPTY", payload: parsed };
    }
    return { status: "EMPTY" };
  } catch {
    return { status: "ERROR" };
  }
}
