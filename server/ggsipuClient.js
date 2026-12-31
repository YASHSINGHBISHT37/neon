import axios from "axios";
import * as cheerio from "cheerio";
import { classifyGgsipuSubjectType, resolveGgsipuSubjectCredits } from "../shared/ggsipuCredits.js";
import { resolveCollegeInfo } from "../shared/ipuColleges.js";
import { resolveProgrammeInfo } from "../shared/ipuProgrammes.js";

export const GGSIPU_ORIGIN = "https://examweb.ggsipu.ac.in";
export const SESSION_TTL_MS = 10 * 60 * 1000;
export const MAX_ATTEMPTS = 3;
const ATTEMPT_TTL_MS = 12 * 60 * 60 * 1000;

export const COMMON_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36",
  "Accept-Language": "en-US,en;q=0.9",
};

export const ipuSessions = new Map();
export const liveLeaderboardStore = new Map();
const failedAttempts = new Map();

export function createPortalClient(initialCookies) {
  const cookies = new Map();
  if (typeof initialCookies === "string" && initialCookies) {
    cookies.set("JSESSIONID", initialCookies);
  } else if (initialCookies && typeof initialCookies === "object") {
    for (const [k, v] of Object.entries(initialCookies)) {
      if (k && v) cookies.set(k, String(v));
    }
  }

  const updateCookies = (resHeaders = {}) => {
    const raw = resHeaders?.["set-cookie"];
    const list = Array.isArray(raw) ? raw : raw ? [raw] : [];
    let rotatedSession = false;
    for (const entry of list) {
      const str = String(entry || "");
      const pair = str.split(";")[0]?.trim();
      if (!pair) continue;
      const eq = pair.indexOf("=");
      if (eq <= 0) continue;
      const name = pair.slice(0, eq).trim();
      const val = pair.slice(eq + 1).trim();
      if (!name) continue;
      if (!val || /max-age=0/i.test(str)) {
        cookies.delete(name);
      } else {
        if (name.toUpperCase() === "JSESSIONID" && cookies.get(name) && cookies.get(name) !== val) {
          rotatedSession = true;
        }
        cookies.set(name, val);
      }
    }
    return rotatedSession;
  };

  const getCookieHeader = () =>
    Array.from(cookies.entries())
      .map(([k, v]) => `${k}=${v}`)
      .join("; ");

  const getCookieObject = () => Object.fromEntries(cookies.entries());

  const client = axios.create({
    baseURL: GGSIPU_ORIGIN,
    timeout: 12000,
    headers: COMMON_HEADERS,
    validateStatus: () => true,
  });

  return { client, cookies, updateCookies, getCookieHeader, getCookieObject };
}

export function getJSessionId(cookiesOrJar, resHeaders = {}, fallbackHtml = "", location = "") {
  const setCookieRaw = resHeaders?.["set-cookie"];
  const setCookies = Array.isArray(setCookieRaw) ? setCookieRaw : setCookieRaw ? [setCookieRaw] : [];
  let fromHeader = null;
  for (const cookie of setCookies) {
    const match = String(cookie).match(/JSESSIONID=([^;,\s]+)/i);
    if (match?.[1] && !/max-age=0/i.test(cookie)) fromHeader = match[1];
  }
  if (fromHeader) return fromHeader;
  if (cookiesOrJar instanceof Map) {
    for (const [k, v] of cookiesOrJar.entries()) {
      if (k.toUpperCase() === "JSESSIONID" && v) return v;
    }
  }
  const fromUrl = `${location} ${fallbackHtml}`.match(/jsessionid=([A-Za-z0-9._-]+)/i);
  return fromUrl?.[1] || null;
}

export function extractHtmlTitle(html = "") {
  const $ = cheerio.load(html);
  return $("title").first().text().replace(/\s+/g, " ").trim();
}

export function withJSessionId(urlPath, jsessionId) {
  if (!jsessionId || /;jsessionid=/i.test(urlPath)) return urlPath;
  const parsed = new URL(urlPath, GGSIPU_ORIGIN);
  if (parsed.origin !== GGSIPU_ORIGIN) return urlPath;
  parsed.pathname = `${parsed.pathname};jsessionid=${encodeURIComponent(jsessionId)}`;
  return parsed.toString();
}

export function pruneSessions() {
  const now = Date.now();
  for (const [k, v] of ipuSessions) if (now - v.createdAt > SESSION_TTL_MS) ipuSessions.delete(k);
  for (const [k, v] of failedAttempts) if (now - v.updatedAt > ATTEMPT_TTL_MS) failedAttempts.delete(k);
  while (ipuSessions.size > 250) ipuSessions.delete(ipuSessions.keys().next().value);
}

export function recordFailedAttempt(username, forceLocked = false) {
  const key = String(username || "").trim().toUpperCase();
  const prev = failedAttempts.get(key);
  const base = prev && Date.now() - prev.updatedAt <= ATTEMPT_TTL_MS ? prev.count : 0;
  const attemptCount = forceLocked ? Math.max(MAX_ATTEMPTS, base + 1) : base + 1;
  if (key) failedAttempts.set(key, { count: attemptCount, updatedAt: Date.now() });
  return { attemptCount, maxAttempts: MAX_ATTEMPTS, attemptsRemaining: Math.max(0, MAX_ATTEMPTS - attemptCount) };
}

export function clearFailedAttempts(username) {
  if (username) failedAttempts.delete(String(username).trim().toUpperCase());
}

export function readCookieValue(cookieHeader = "", name) {
  const part = cookieHeader.split(";").map((s) => s.trim()).find((s) => s.startsWith(`${name}=`));
  return part ? decodeURIComponent(part.slice(name.length + 1)) : null;
}

export function buildCookieHeader(name, value, maxAge, isHttps) {
  return [
    `${name}=${encodeURIComponent(value)}`,
    "HttpOnly",
    isHttps ? "SameSite=None" : "SameSite=Lax",
    "Path=/api/ipu",
    `Max-Age=${maxAge}`,
    isHttps ? "Secure" : "",
  ]
    .filter(Boolean)
    .join("; ");
}

export function extractPortalSystemMessage(html = "") {
  const $ = cheerio.load(html);
  const msg = $(".message").first().text().replace(/\s+/g, " ").trim();
  const type = $(".message-type").first().text().toLowerCase();
  const title = $("title").first().text().toLowerCase();
  if (msg && (type.includes("error") || title.includes("system message") || title.includes("error message"))) {
    return { isError: true, message: msg };
  }
  return null;
}

export function classifyLoginError(portalError, html = "", location = "") {
  const $ = cheerio.load(html);
  const texts = [portalError?.message || ""];
  $(".alert, .error, .danger, .msg, .feedback, .invalid, [id*='error'], [id*='msg']").each((_, el) => {
    const t = $(el).text().replace(/\s+/g, " ").trim();
    if (t.length >= 4 && t.length <= 240) texts.push(t);
  });
  const combined = `${texts.join(" ")} ${location}`;

  if (/\b(captcha|security\s*code|verification\s*code)\b/i.test(combined)) {
    return { errorCode: "CAPTCHA_INVALID", portalMessage: portalError?.message || "Invalid captcha code." };
  }
  if (/\b(session\s*expired|login\s*again)\b/i.test(combined)) {
    return { errorCode: "SESSION_EXPIRED", portalMessage: portalError?.message || "Session expired. Please refresh captcha." };
  }
  if (/\b(locked|lockout|blocked|suspend(?:ed)?|too\s*many\s*(?:failed\s*)?attempts|max(?:imum)?\s*attempts)\b/i.test(combined)) {
    return { errorCode: "ACCOUNT_LOCKED", portalMessage: portalError?.message || "Account temporarily locked by GGSIPU." };
  }
  return { errorCode: "INVALID_CREDENTIALS", portalMessage: portalError?.message || "" };
}

export function extractSelectOptions(html = "", id) {
  const $ = cheerio.load(html);
  const values = [];
  $(`#${id} option`).each((_, el) => {
    const val = String($(el).attr("value") || "").trim();
    if (val && val !== "0" && !values.includes(val)) values.push(val);
  });
  return values;
}

export function inspectSearchForm(html = "") {
  const $ = cheerio.load(html);
  const form = $("#searchForm, form[id*='search' i]").first();
  const action = String(form.attr("action") || "").trim();
  const selects = [];
  $("select").each((_, el) => {
    const id = $(el).attr("id") || "";
    const name = $(el).attr("name") || "";
    const opts = [];
    $(el).find("option").each((__, opt) => {
      const v = String($(opt).attr("value") || "").trim();
      if (v) opts.push(v);
    });
    selects.push({ id, name, opts });
  });
  const inputs = [];
  $("input[name]").each((_, el) => {
    const name = $(el).attr("name") || "";
    const type = $(el).attr("type") || "text";
    if (type === "hidden" || /flag|mode|euno|csrf|token/i.test(name)) {
      inputs.push(`${type}:${name}=${type === "hidden" ? String($(el).attr("value") || "").slice(0, 20) : String($(el).attr("value") || "")}`);
    }
  });
  const scripts = [];
  $("script[src]").each((_, el) => {
    const src = String($(el).attr("src") || "").replace(/;jsessionid=[^?]+/i, "");
    if (src && !/jquery|bootstrap/i.test(src)) scripts.push(src);
  });
  const inlineUrls = Array.from(
    new Set(
      (html.match(/\/web\/student\/[a-zA-Z0-9/_-]+(?:\?[^"'`\s)]+)?/g) || []).concat(
        html.match(/["'](\.?\/?search(?:\?[^"'`\s]+)?|student\/search[^"'`\s]*)["']/gi) || []
      )
    )
  ).slice(0, 8);
  const flagOptions = [];
  const searchModeVal = String($("#searchMode").first().attr("value") || "").trim();
  if (searchModeVal) flagOptions.push(searchModeVal);
  for (const s of selects) {
    if (/flag|mode|search/i.test(`${s.id} ${s.name}`)) {
      for (const v of s.opts) if (!flagOptions.includes(v)) flagOptions.push(v);
    }
  }
  const hiddenParams = {};
  form.find("input[type='hidden'][name]").each((_, el) => {
    const n = String($(el).attr("name") || "").trim();
    if (n && n !== "searchMode") hiddenParams[n] = String($(el).attr("value") || "");
  });
  return { action, selects, inputs, scripts, inlineUrls, flagOptions, hiddenParams };
}

function toNum(raw) {
  if (typeof raw === "number" && Number.isFinite(raw)) return Math.max(0, Math.round(raw));
  const str = String(raw || "").trim();
  if (!str || /^(ab|a|absent|-|--|na|n\/a)$/i.test(str)) return 0;
  const match = str.match(/\d+(?:\.\d+)?/);
  return match ? Math.max(0, Math.round(Number.parseFloat(match[0]))) : 0;
}

export function normalizeGender(raw) {
  const cleaned = String(raw ?? "").replace(/\s+/g, " ").trim();
  if (!cleaned || /^(-|--|na|n\/a|null|undefined|unknown|none)$/i.test(cleaned)) return "";
  const upper = cleaned.toUpperCase();
  if (upper === "M" || upper === "MALE" || upper === "BOY") return "Male";
  if (upper === "F" || upper === "FEMALE" || upper === "GIRL") return "Female";
  if (upper === "O" || upper === "OTHER" || upper === "TRANSGENDER" || upper === "T") return "Other";
  if (cleaned.length > 24 || !/^[a-zA-Z\s-]+$/.test(cleaned)) return "";
  return cleaned.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

export function extractGenderFromProfileHtml(html = "") {
  if (!html || typeof html !== "string") return "";
  const $ = cheerio.load(html);
  const labelRe = /^(?:student\s*)?(?:gender|sex)\s*[:\-]?\s*$/i;

  const candidates = [];

  $("th, td").each((_, el) => {
    const label = $(el).text().replace(/\s+/g, " ").trim();
    if (labelRe.test(label)) {
      let next = $(el).next("td, th");
      while (next.length && /^[:\-–—]?$/.test(next.text().replace(/\s+/g, " ").trim())) {
        next = next.next("td, th");
      }
      const nextText = next.text().replace(/\s+/g, " ").trim();
      if (nextText) candidates.push(nextText);
    }
  });

  $("dt").each((_, el) => {
    const label = $(el).text().replace(/\s+/g, " ").trim();
    if (labelRe.test(label)) {
      const nextText = $(el).next("dd").text().replace(/\s+/g, " ").trim();
      if (nextText) candidates.push(nextText);
    }
  });

  $("label, strong, b, span, div, p, .info-label, .label, .field-label").each((_, el) => {
    if ($(el).children().length > 0) return;
    const label = $(el).text().replace(/\s+/g, " ").trim();
    if (!labelRe.test(label)) return;
    let next = $(el).next();
    while (next.length && /^[:\-–—]?$/.test(next.text().replace(/\s+/g, " ").trim())) {
      next = next.next();
    }
    const sibling = next.text().replace(/\s+/g, " ").trim();
    if (sibling) candidates.push(sibling);
    const parentText = $(el).parent().text().replace(/\s+/g, " ").trim();
    const afterLabel = parentText.replace(/^(?:student\s*)?(?:gender|sex)\s*[:\-–—]?\s*/i, "").trim();
    if (afterLabel && afterLabel !== parentText && afterLabel.length <= 24) {
      candidates.push(afterLabel);
    }
    const parentVal = $(el)
      .parent()
      .find(".info-value, .value, .field-value, span, p, div, td")
      .not(el)
      .first()
      .text()
      .replace(/\s+/g, " ")
      .trim();
    if (parentVal && !labelRe.test(parentVal)) candidates.push(parentVal);
  });

  $("input[type='radio'][name], input[type='radio'][id]").each((_, el) => {
    const key = `${$(el).attr("name") || ""} ${$(el).attr("id") || ""}`;
    if (/\b(gender|sex)\b/i.test(key) && $(el).attr("checked") !== undefined) {
      const val = String($(el).attr("value") || "").trim();
      if (val) candidates.push(val);
    }
  });

  $("input[name], input[id]").each((_, el) => {
    if (String($(el).attr("type") || "").toLowerCase() === "radio") return;
    const key = `${$(el).attr("name") || ""} ${$(el).attr("id") || ""}`;
    if (/\b(gender|sex|sgender|stgender)\b/i.test(key)) {
      const val = String($(el).attr("value") || "").trim();
      if (val) candidates.push(val);
    }
  });

  $("select[name], select[id]").each((_, el) => {
    const key = `${$(el).attr("name") || ""} ${$(el).attr("id") || ""}`;
    if (/\b(gender|sex|sgender|stgender)\b/i.test(key)) {
      const selected = $(el).find("option[selected]").first();
      const val = String(selected.text() || selected.attr("value") || "").trim();
      if (val) candidates.push(val);
    }
  });

  for (const raw of candidates) {
    const normalized = normalizeGender(raw);
    if (normalized) return normalized;
  }

  const scriptMatch = html.match(/["']?(?:gender|sex|sgender|stgender)["']?\s*[:=]\s*["']\s*(male|female|other|transgender|m|f|o)\s*["']/i);
  if (scriptMatch?.[1]) {
    const normalized = normalizeGender(scriptMatch[1]);
    if (normalized) return normalized;
  }

  const bodyText = $("body").text().replace(/\s+/g, " ").trim();
  const match = bodyText.match(/\b(?:gender|sex)\s*[:\-]\s*(male|female|other|transgender|m|f)\b/i);
  return match?.[1] ? normalizeGender(match[1]) : "";
}

export function extractProfileDiagnostics(html = "") {
  if (!html || typeof html !== "string") return { len: 0 };
  const $ = cheerio.load(html);
  const title = $("title").first().text().replace(/\s+/g, " ").trim();
  const hasGenderWord = /\b(gender|sex|sgender|stgender)\b/i.test(html);
  const scripts = [];
  $("script[src]").each((_, el) => {
    const src = String($(el).attr("src") || "").replace(/;jsessionid=[^?]+/i, "");
    if (src && !/jquery|bootstrap/i.test(src)) scripts.push(src);
  });
  const ajaxUrls = Array.from(
    new Set((html.match(/\/web\/student\/[a-zA-Z0-9/_-]+/g) || []).slice(0, 12))
  );
  const labels = [];
  $("th, dt, label, strong, b").each((_, el) => {
    const t = $(el).text().replace(/\s+/g, " ").trim();
    if (t && t.length <= 32 && !/\d{5,}/.test(t)) labels.push(t);
  });
  return {
    len: html.length,
    title,
    hasGenderWord,
    scripts: scripts.slice(0, 8),
    ajaxUrls,
    labels: Array.from(new Set(labels)).slice(0, 20),
  };
}

export function parseResultPayload(payload, defaultSemester) {
  const header = Array.isArray(payload.header) ? payload.header.map((h) => String(h ?? "").trim().toLowerCase()) : [];
  const rows = Array.isArray(payload.stresult) ? payload.stresult : [];
  const findCol = (patterns, exclude = []) => header.findIndex((h, i) => !exclude.includes(i) && patterns.some((p) => p.test(h)));

  const semCol = findCol([/\bsem\b/, /semester/, /\beuno\b/, /\bpart\b/]);
  const codeCol = findCol([/paper\s*code/, /sub.*code/, /\bcode\b/, /paper\s*id/]);
  const nameCol = findCol([/paper\s*name/, /subject/, /title/, /\bname\b/]);
  const creditCol = findCol([/credit/, /\bcr\b/]);
  const intCol = findCol([/internal/, /minor/, /\bint\b/]);
  const extCol = findCol([/external/, /major/, /\bext\b/]);
  const totalCol = findCol([/total/, /moderated/, /marks/, /score/], [intCol, extCol]);
  const sessionCol = findCol([/exam/, /session/, /month/, /year/, /declared/]);

  const subjects = [];
  for (const row of rows) {
    if (!Array.isArray(row) || row.length < 3) continue;
    const rawCode = String(row[codeCol >= 0 ? codeCol : 1] ?? "").trim();
    const rawName = String(row[nameCol >= 0 ? nameCol : 2] ?? rawCode).trim();
    if (!rawCode && !rawName) continue;

    const semVal = semCol >= 0 ? toNum(row[semCol]) : 0;
    const semester = semVal >= 1 && semVal <= 12 ? semVal : defaultSemester;
    let internal = intCol >= 0 ? toNum(row[intCol]) : 0;
    let external = extCol >= 0 ? toNum(row[extCol]) : 0;
    const total = totalCol >= 0 ? toNum(row[totalCol]) : 0;

    if (intCol < 0 && extCol < 0 && totalCol < 0) {
      const nums = row.slice(3).filter((v, i) => i !== 3 && /^\d{1,3}(?:\.\d+)?(?:\s*\(|$)/.test(String(v ?? "").trim())).map(toNum);
      if (nums.length >= 2) [internal, external] = nums;
      else if (nums.length === 1) external = nums[0];
    } else if (internal === 0 && external === 0 && total > 0) {
      external = total;
    }
    if (internal + external > 100 && total > 0 && total <= 100) {
      internal = Math.min(internal, total);
      external = Math.max(0, total - internal);
    }

    const parenCredit = `${rawCode} ${rawName}`.match(/[\[(]\s*(\d{1,2})\s*(?:cr(?:edit)?s?)?\s*[\])]/i);
    const explicitCredit = creditCol >= 0 ? toNum(row[creditCol]) : parenCredit ? Number(parenCredit[1]) : 0;
    const hasExplicitCredit = explicitCredit >= 1 && explicitCredit <= 12;

    subjects.push({
      semester,
      examSession: sessionCol >= 0 && row[sessionCol] ? String(row[sessionCol]).trim() : `Semester ${semester}`,
      paperCode: rawCode || `SUB-${subjects.length + 1}`,
      subjectName: rawName || rawCode,
      credits: resolveGgsipuSubjectCredits(rawCode, rawName, hasExplicitCredit ? explicitCredit : null),
      creditsExplicit: hasExplicitCredit,
      internal,
      external,
      type: classifyGgsipuSubjectType(rawCode, rawName),
    });
  }

  return { profile: payload.stprofile, subjects, hasExplicitSemesterCol: semCol >= 0 };
}

export function buildStudentRecord(profile, subjects, fallbackEnrollment, extraGender = "") {
  const enrollmentNo = String(profile?.nrollno ?? fallbackEnrollment).replace(/\D/g, "") || fallbackEnrollment;
  const collegeCode = enrollmentNo.length >= 6 ? enrollmentNo.slice(3, 6) : "000";
  const programmeCode = enrollmentNo.length >= 9 ? enrollmentNo.slice(6, 9) : "000";
  const batchSuffix = enrollmentNo.length === 11 ? Number(enrollmentNo.slice(9, 11)) : NaN;
  const batchYear = toNum(profile?.byoa ?? profile?.yoa) || (Number.isFinite(batchSuffix) ? 2000 + batchSuffix : new Date().getFullYear());
  const college = resolveCollegeInfo({ collegeCode, enrollmentNo, collegeName: profile?.iname ?? profile?.instname });
  const prog = resolveProgrammeInfo({ programmeCode, enrollmentNo, programmeName: profile?.prgname });
  const name = String(profile?.stname ?? `Student ${enrollmentNo}`).trim().toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
  const gender =
    normalizeGender(profile?.gender) ||
    normalizeGender(profile?.sex) ||
    normalizeGender(profile?.sgender) ||
    normalizeGender(profile?.stgender) ||
    normalizeGender(profile?.gen) ||
    normalizeGender(profile?.ssex) ||
    normalizeGender(extraGender);

  const semMap = new Map();
  for (const sub of subjects) {
    if (!semMap.has(sub.semester)) semMap.set(sub.semester, { semester: sub.semester, examSession: sub.examSession, subjects: [] });
    const list = semMap.get(sub.semester).subjects;
    const idx = list.findIndex((s) => s.paperCode === sub.paperCode);
    const entry = {
      paperCode: sub.paperCode,
      subjectName: sub.subjectName,
      credits: sub.credits,
      creditsExplicit: sub.creditsExplicit,
      internal: sub.internal,
      external: sub.external,
      type: sub.type,
    };
    if (idx < 0) list.push(entry);
    else if (entry.internal + entry.external >= list[idx].internal + list[idx].external) list[idx] = entry;
  }

  return {
    enrollmentNo,
    name,
    ...(gender ? { gender } : {}),
    collegeCode: college.code,
    collegeShort: college.short,
    collegeName: college.name,
    programmeCode: prog.code,
    programmeShort: prog.short,
    programmeName: prog.name,
    batchYear,
    shift: "Morning",
    isCustom: true,
    semesters: Array.from(semMap.values()).sort((a, b) => a.semester - b.semester),
  };
}
