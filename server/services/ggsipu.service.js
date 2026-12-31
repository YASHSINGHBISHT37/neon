import crypto from "node:crypto";
import {
  GGSIPU_ORIGIN,
  SESSION_TTL_MS,
  buildStudentRecord,
  classifyLoginError,
  clearFailedAttempts,
  createPortalClient,
  extractGenderFromProfileHtml,
  extractHtmlTitle,
  extractPortalSystemMessage,
  extractProfileDiagnostics,
  extractSelectOptions,
  getJSessionId,
  inspectSearchForm,
  ipuSessions,
  liveLeaderboardStore,
  parseResultPayload,
  pruneSessions,
  recordFailedAttempt,
  withJSessionId,
} from "../ggsipuClient.js";

export const getPortalOrigin = () => GGSIPU_ORIGIN;
export const getLiveLeaderboard = () => Array.from(liveLeaderboardStore.values());

export function consumeSession(sessionId, fallbackCookieSession) {
  const session = ipuSessions.get(sessionId);
  ipuSessions.delete(sessionId);
  if (session && Date.now() - session.createdAt <= SESSION_TTL_MS) {
    return { jsessionId: session.jsessionId, cookies: session.cookies || { JSESSIONID: session.jsessionId } };
  }
  if (fallbackCookieSession && /^[A-Za-z0-9._-]{6,128}$/.test(fallbackCookieSession)) {
    return { jsessionId: fallbackCookieSession, cookies: { JSESSIONID: fallbackCookieSession } };
  }
  return null;
}

export async function fetchCaptchaSession() {
  pruneSessions();
  const { client, cookies, updateCookies, getCookieHeader, getCookieObject } = createPortalClient();

  const pageRes = await client.get("/web/login.jsp", {
    headers: {
      Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Sec-Fetch-Dest": "document",
      "Sec-Fetch-Mode": "navigate",
      "Sec-Fetch-Site": "none",
    },
  });
  updateCookies(pageRes.headers);
  let jsessionId = getJSessionId(cookies, pageRes.headers, String(pageRes.data || ""));

  const captchaRes = await client.get(`/web/captcha?${Date.now()}`, {
    responseType: "arraybuffer",
    headers: {
      Accept: "image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8",
      Referer: `${GGSIPU_ORIGIN}/web/login.jsp`,
      "Sec-Fetch-Dest": "image",
      "Sec-Fetch-Mode": "no-cors",
      "Sec-Fetch-Site": "same-origin",
      ...(getCookieHeader() ? { Cookie: getCookieHeader() } : {}),
    },
  });
  updateCookies(captchaRes.headers);

  if (captchaRes.status < 200 || captchaRes.status >= 300) {
    return {
      ok: false,
      status: captchaRes.status === 429 ? 429 : 502,
      body: {
        error:
          captchaRes.status === 429
            ? "GGSIPU portal rate-limited captcha requests. Please wait a few seconds and try again."
            : "GGSIPU examination portal did not return a captcha image. Please try again.",
      },
    };
  }

  jsessionId = getJSessionId(cookies, captchaRes.headers) || jsessionId;
  if (!jsessionId || !/^[A-Za-z0-9._-]{6,128}$/.test(jsessionId)) {
    return { ok: false, status: 502, body: { error: "Could not initialize a GGSIPU portal session." } };
  }

  const rawType = String(captchaRes.headers["content-type"] || "image/png").split(";")[0].trim().toLowerCase();
  const safeType = /^image\/(png|jpeg|jpg|gif|webp)$/.test(rawType) ? rawType : "image/png";
  const sessionId = crypto.randomBytes(24).toString("hex");
  ipuSessions.set(sessionId, { jsessionId, cookies: getCookieObject(), createdAt: Date.now() });

  return {
    ok: true,
    jsessionId,
    sessionId,
    captchaImage: `data:${safeType};base64,${Buffer.from(captchaRes.data).toString("base64")}`,
  };
}

async function fetchSemesterResult(portal, searchBasePath, flag, euno, jsessionId, refererUrl) {
  const { client, updateCookies, getCookieHeader } = portal;
  const qs = new URLSearchParams({ flag: String(flag), euno: String(euno) }).toString();
  const queryPath = `${searchBasePath}?${qs}`;
  const urls = [queryPath, withJSessionId(queryPath, jsessionId)];
  let lastMeta = { status: "ERROR", httpStatus: 0, message: "", usedUrl: queryPath };

  for (const url of urls) {
    try {
      const res = await client.get(url, {
        headers: {
          Accept: "*/*",
          Referer: refererUrl || `${GGSIPU_ORIGIN}/web/student/studenthome`,
          "Sec-Fetch-Dest": "empty",
          "Sec-Fetch-Mode": "cors",
          "Sec-Fetch-Site": "same-origin",
          Cookie: getCookieHeader() || `JSESSIONID=${jsessionId}`,
        },
      });
      const rotated = updateCookies(res.headers);
      if (res.status === 429) {
        return { status: "RATE_LIMIT", httpStatus: 429, message: "Rate limited by GGSIPU portal." };
      }
      const data = typeof res.data === "string" ? JSON.parse(res.data || "{}") : res.data || {};
      const status = String(data.status || "").toUpperCase();
      const message = String(data.message || "");
      const hasSetCookie = Boolean(res.headers?.["set-cookie"]);
      if (status === "ERROR") {
        const expired = message.toLowerCase().includes("session expired");
        lastMeta = {
          status: expired ? "EXPIRED" : "ERROR",
          httpStatus: res.status,
          message,
          usedUrl: url === queryPath ? "plain" : "jsid",
          hasSetCookie,
          rotated,
        };
        if (expired && url === queryPath) continue;
        return lastMeta;
      }
      if (status === "OK" && data.message) {
        const parsed = typeof data.message === "string" ? JSON.parse(data.message) : data.message;
        return Array.isArray(parsed.stresult) && parsed.stresult.length > 0
          ? { status: "OK", payload: parsed, httpStatus: res.status }
          : { status: "EMPTY", httpStatus: res.status };
      }
      return { status: "EMPTY", httpStatus: res.status, message };
    } catch (err) {
      lastMeta = {
        status: "ERROR",
        httpStatus: 0,
        message: err instanceof Error ? err.message : "parse_error",
        usedUrl: url === queryPath ? "plain" : "jsid",
      };
    }
  }
  return lastMeta;
}

export async function loginAndFetchStudent({ username, hashedPassword, captcha, jsessionId, cookies: initialCookies }) {
  const portal = createPortalClient(initialCookies || jsessionId);
  const { client, cookies, updateCookies, getCookieHeader } = portal;
  const params = new URLSearchParams({ username, passwd: hashedPassword, captcha });

  const loginRes = await client.post("/web/login", params.toString(), {
    maxRedirects: 0,
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
      Origin: GGSIPU_ORIGIN,
      Referer: `${GGSIPU_ORIGIN}/web/login.jsp`,
      "Sec-Fetch-Dest": "document",
      "Sec-Fetch-Mode": "navigate",
      "Sec-Fetch-Site": "same-origin",
      "Sec-Fetch-User": "?1",
      "Upgrade-Insecure-Requests": "1",
      Cookie: getCookieHeader() || `JSESSIONID=${jsessionId}`,
    },
  });

  updateCookies(loginRes.headers);
  const location = String(loginRes.headers.location || "");
  const loginHtml = typeof loginRes.data === "string" ? loginRes.data : "";
  let activeSession = getJSessionId(cookies, loginRes.headers, loginHtml, location) || jsessionId;
  if (activeSession) cookies.set("JSESSIONID", activeSession);

  if (loginRes.status >= 400 || loginHtml.toLowerCase().includes("whitelabel error page")) {
    return {
      ok: false,
      status: 502,
      body: { errorCode: "PORTAL_REJECTED", error: `GGSIPU portal rejected login (HTTP ${loginRes.status}).` },
    };
  }

  const portalError = extractPortalSystemMessage(loginHtml);
  const loginFailed =
    Boolean(portalError?.isError) ||
    /\/login|error/i.test(location) ||
    loginHtml.toLowerCase().includes('id="loginform"');

  if (loginFailed) {
    const { errorCode, portalMessage } = classifyLoginError(portalError, loginHtml, location);
    if (errorCode === "CAPTCHA_INVALID") {
      return { ok: false, status: 401, body: { errorCode, error: "Wrong captcha code. Please try the new captcha." } };
    }
    if (errorCode === "SESSION_EXPIRED") {
      return {
        ok: false,
        status: 401,
        body: {
          errorCode,
          error: portalMessage || "GGSIPU session expired. Please try the new captcha.",
        },
      };
    }
    if (errorCode === "ACCOUNT_LOCKED") {
      const info = recordFailedAttempt(username, true);
      return { ok: false, status: 401, body: { errorCode, ...info, error: portalMessage || "Account temporarily locked." } };
    }
    const info = recordFailedAttempt(username, false);
    const ordinal = ["", "1st", "2nd", "3rd"][info.attemptCount] || `${info.attemptCount}th`;
    const suffix = info.attemptsRemaining > 0
      ? `${info.attemptsRemaining} attempt${info.attemptsRemaining > 1 ? "s" : ""} left before account lock.`
      : "Account may now be temporarily locked.";
    return { ok: false, status: 401, body: { errorCode, ...info, error: `Wrong password (${ordinal}/${info.maxAttempts}) — ${suffix}` } };
  }

  clearFailedAttempts(username);

  let homeHtml = loginHtml;
  let cleanHomeReferer = `${GGSIPU_ORIGIN}/web/student/studenthome`;
  if (location || !loginHtml.toLowerCase().includes("searchform")) {
    let nextUrl = "/web/student/studenthome";
    if (location) {
      try {
        const resolved = new URL(location, `${GGSIPU_ORIGIN}/web/`);
        if (resolved.origin === GGSIPU_ORIGIN) {
          nextUrl = resolved.pathname.replace(/;jsessionid=[^/?#]+/i, "") + resolved.search;
        }
      } catch {
        nextUrl = "/web/student/studenthome";
      }
    }

    for (let hop = 0; hop < 3; hop++) {
      cleanHomeReferer = `${GGSIPU_ORIGIN}${nextUrl}`;
      const homeRes = await client.get(nextUrl, {
        maxRedirects: 0,
        headers: {
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
          Referer: `${GGSIPU_ORIGIN}/web/login.jsp`,
          "Sec-Fetch-Dest": "document",
          "Sec-Fetch-Mode": "navigate",
          "Sec-Fetch-Site": "same-origin",
          "Sec-Fetch-User": "?1",
          "Upgrade-Insecure-Requests": "1",
          Cookie: getCookieHeader() || `JSESSIONID=${activeSession}`,
        },
      });
      updateCookies(homeRes.headers);
      homeHtml = typeof homeRes.data === "string" ? homeRes.data : "";
      activeSession = getJSessionId(cookies, homeRes.headers, homeHtml, String(homeRes.headers.location || "")) || activeSession;
      if (activeSession) cookies.set("JSESSIONID", activeSession);

      const hopLoc =
        String(homeRes.headers.location || "") ||
        (homeHtml.match(/<meta[^>]*http-equiv=["']?refresh["']?[^>]*content=["'][^"']*url=([^"'>;\s]+)/i)?.[1] || "") ||
        (homeHtml.match(/(?:window\.)?location(?:\.href)?\s*=\s*["']([^"']+)["']/i)?.[1] || "");

      if (hopLoc && (homeRes.status >= 300 || !homeHtml.toLowerCase().includes("searchform"))) {
        if (/\/login/i.test(hopLoc)) {
          console.warn("[ipu] SESSION_EXPIRED at step=studenthome", { status: homeRes.status, hop });
          return {
            ok: false,
            status: 401,
            body: {
              errorCode: "SESSION_EXPIRED",
              step: "studenthome",
              error: "GGSIPU redirected back to login [studenthome]. Please try the new captcha.",
            },
          };
        }
        try {
          const resolved = new URL(hopLoc, `${GGSIPU_ORIGIN}/web/`);
          const stripped = resolved.pathname.replace(/;jsessionid=[^/?#]+/i, "") + resolved.search;
          if (resolved.origin === GGSIPU_ORIGIN && stripped !== nextUrl) {
            nextUrl = stripped;
            continue;
          }
        } catch {
          break;
        }
      }
      break;
    }

    const homeErr = extractPortalSystemMessage(homeHtml);
    if (homeErr?.isError) return { ok: false, status: 401, body: { error: `GGSIPU Portal: ${homeErr.message}` } };
  }

  const homeTitle = extractHtmlTitle(homeHtml);
  const hasSearchForm = homeHtml.toLowerCase().includes("searchform");
  const formInfo = inspectSearchForm(homeHtml);
  const eunos = extractSelectOptions(homeHtml, "euno");
  const flags = formInfo.flagOptions;
  const candidateFlags = Array.from(new Set([...flags, "2", "1", "0"]));
  const semList = eunos.filter((v) => v !== "100" && /^\d+$/.test(v) && Number(v) >= 1 && Number(v) <= 12);
  const semsToQuery = semList.length ? semList : ["1", "2", "3", "4", "5", "6", "7", "8"];

  let searchBasePath = "/web/student/search";
  const matchedSearchUrl = formInfo.inlineUrls.find((u) => /\/search(?:$|\?)/i.test(u.replace(/^["']|["']$/g, "")));
  if (matchedSearchUrl) {
    const cleaned = matchedSearchUrl.replace(/^["']|["']$/g, "").split("?")[0];
    if (cleaned.startsWith("/web/") && !/\/IM$/i.test(cleaned)) searchBasePath = cleaned;
  }

  let profile;
  let subjects = [];
  let sawExpired = false;
  let rateLimited = false;

  for (const flag of candidateFlags) {
    if (subjects.length || rateLimited) break;
    if (eunos.includes("100")) {
      const all = await fetchSemesterResult(portal, searchBasePath, flag, "100", activeSession, cleanHomeReferer);
      if (all.status === "RATE_LIMIT") {
        rateLimited = true;
        break;
      }
      if (all.status === "EXPIRED") {
        sawExpired = true;
        continue;
      }
      if (all.status === "OK") {
        const parsed = parseResultPayload(all.payload, 1);
        profile ||= parsed.profile;
        if (parsed.subjects.length && (parsed.hasExplicitSemesterCol || !semList.length)) {
          subjects = parsed.subjects;
          break;
        }
      }
    }
    let flagExpired = false;
    for (const euno of semsToQuery) {
      const res = await fetchSemesterResult(portal, searchBasePath, flag, euno, activeSession, cleanHomeReferer);
      if (res.status === "RATE_LIMIT") {
        rateLimited = true;
        break;
      }
      if (res.status === "EXPIRED") {
        sawExpired = true;
        flagExpired = true;
        break;
      }
      if (res.status === "OK") {
        const parsed = parseResultPayload(res.payload, Number(euno) || 1);
        profile ||= parsed.profile;
        subjects.push(...parsed.subjects);
      }
    }
    if (flagExpired) continue;
  }

  if (rateLimited) {
    return {
      ok: false,
      status: 429,
      body: { error: "GGSIPU portal temporarily rate-limited result requests. Please wait a few seconds and try again." },
    };
  }

  let extraGender = "";
  const profileKeys = profile && typeof profile === "object" ? Object.keys(profile) : [];
  const hasProfileGender = Boolean(
    profile?.gender || profile?.sex || profile?.sgender || profile?.stgender || profile?.gen || profile?.ssex
  );
  if (subjects.length > 0 && !hasProfileGender) {
    extraGender = extractGenderFromProfileHtml(homeHtml);
  }
  if (subjects.length > 0 && !hasProfileGender && !extraGender) {
    try {
      let profilePath = "/web/student/profile";
      let profileHtml = "";
      let profileResData = null;
      let profileStatus = 0;
      let profileLocation = "";

      for (let hop = 0; hop < 3; hop++) {
        const profileRes = await client.get(profilePath, {
          timeout: 5000,
          maxRedirects: 0,
          headers: {
            Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            Referer: cleanHomeReferer || `${GGSIPU_ORIGIN}/web/student/studenthome`,
            "Sec-Fetch-Dest": "document",
            "Sec-Fetch-Mode": "navigate",
            "Sec-Fetch-Site": "same-origin",
            "Sec-Fetch-User": "?1",
            "Upgrade-Insecure-Requests": "1",
            Cookie: getCookieHeader() || `JSESSIONID=${activeSession}`,
          },
        });
        updateCookies(profileRes.headers);
        profileStatus = profileRes.status;
        profileLocation = String(profileRes.headers.location || "");
        profileResData = profileRes.data;
        profileHtml = typeof profileRes.data === "string" ? profileRes.data : "";
        activeSession = getJSessionId(cookies, profileRes.headers, profileHtml, profileLocation) || activeSession;
        if (activeSession) cookies.set("JSESSIONID", activeSession);

        if (profileLocation && profileRes.status >= 300 && profileRes.status < 400) {
          if (/\/login/i.test(profileLocation)) break;
          try {
            const resolved = new URL(profileLocation, `${GGSIPU_ORIGIN}/web/`);
            const next = resolved.pathname.replace(/;jsessionid=[^/?#]+/i, "") + resolved.search;
            if (resolved.origin === GGSIPU_ORIGIN && next !== profilePath) {
              profilePath = next;
              continue;
            }
          } catch {
            break;
          }
        }
        break;
      }

      if (profileStatus >= 200 && profileStatus < 300) {
        if (profileHtml) {
          extraGender = extractGenderFromProfileHtml(profileHtml);
        }
        if (!extraGender && profileResData && typeof profileResData === "object") {
          extraGender =
            profileResData.gender ||
            profileResData.sex ||
            profileResData.sgender ||
            profileResData.stgender ||
            profileResData.gen ||
            profileResData.ssex ||
            "";
        }
      }

      if (!extraGender) {
        console.warn("[ipu][gender] not found", {
          profileKeys,
          profileStatus,
          profileLocation,
          profileDiag: extractProfileDiagnostics(profileHtml),
        });
      }
    } catch (err) {
      extraGender = "";
      console.warn("[ipu][gender] profile fetch error", {
        profileKeys,
        error: err instanceof Error ? err.message : "unknown",
      });
    }
  }

  client.get("/web/logout", {
    timeout: 4000,
    headers: { Cookie: getCookieHeader() || `JSESSIONID=${activeSession}` },
  }).catch(() => undefined);

  if (!subjects.length && sawExpired) {
    return {
      ok: false,
      status: 401,
      body: {
        errorCode: "SESSION_EXPIRED",
        error: "GGSIPU session expired while loading results. Please try the new captcha.",
      },
    };
  }
  if (!subjects.length) {
    return {
      ok: false,
      status: 404,
      body: {
        error: !hasSearchForm
          ? `Signed in, but portal opened "${homeTitle || "unknown page"}" instead of results page.`
          : "Signed in, but no declared semester results were found yet.",
      },
    };
  }

  const student = buildStudentRecord(profile, subjects, username, extraGender);
  liveLeaderboardStore.set(student.enrollmentNo, student);
  if (liveLeaderboardStore.size > 500) liveLeaderboardStore.delete(liveLeaderboardStore.keys().next().value);

  return { ok: true, body: { source: "ggsipu-live", autoPublishedToLeaderboard: true, student } };
}
