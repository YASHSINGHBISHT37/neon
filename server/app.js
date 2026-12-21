/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import crypto from "node:crypto";
import express from "express";
import {
  BROWSER_UA,
  GGSIPU_ORIGIN,
  SESSION_TTL_MS,
  buildCookieHeader,
  buildStudentRecordFromGgsipu,
  classifyGgsipuLoginError,
  clearFailedPasswordAttempts,
  extractJSessionId,
  extractPortalSystemMessage,
  extractSelectOptionValues,
  fetchGgsipuSearch,
  ipuSessions,
  liveLeaderboardStore,
  parseTupleResultPayload,
  pruneSessions,
  readCookieValue,
  recordFailedPasswordAttempt,
  resolveSameOriginUrl,
  withJSessionId,
} from "./ggsipuClient.js";

export function createApiApp() {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "16kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", portal: GGSIPU_ORIGIN });
  });

  app.get("/api/ipu/captcha", async (req, res) => {
    try {
      pruneSessions();
      const loginPageRes = await fetch(`${GGSIPU_ORIGIN}/web/login.jsp`, {
        method: "GET",
        headers: {
          "User-Agent": BROWSER_UA,
          Accept: "text/html,application/xhtml+xml",
        },
        signal: AbortSignal.timeout(10000),
      });
      const loginHtml = await loginPageRes.text();
      let jsessionId = extractJSessionId(loginPageRes.headers, loginHtml);

      const captchaUrl = jsessionId
        ? `${GGSIPU_ORIGIN}/web/captcha;jsessionid=${encodeURIComponent(jsessionId)}?${Date.now()}`
        : `${GGSIPU_ORIGIN}/web/captcha?${Date.now()}`;
      const captchaRes = await fetch(captchaUrl, {
        method: "GET",
        headers: {
          "User-Agent": BROWSER_UA,
          Accept: "image/png,image/*;q=0.8",
          Referer: `${GGSIPU_ORIGIN}/web/login.jsp`,
          ...(jsessionId ? { Cookie: `JSESSIONID=${jsessionId}` } : {}),
        },
        signal: AbortSignal.timeout(10000),
      });

      if (!captchaRes.ok) {
        res.status(502).json({
          error:
            "GGSIPU examination portal did not return a captcha image. Please try again in a moment.",
        });
        return;
      }

      const refreshedSession = extractJSessionId(captchaRes.headers);
      if (refreshedSession) {
        jsessionId = refreshedSession;
      }
      if (!jsessionId || !/^[A-Za-z0-9._-]{6,128}$/.test(jsessionId)) {
        res.status(502).json({
          error: "Could not initialize a GGSIPU portal session. Please retry.",
        });
        return;
      }

      const pngBuffer = Buffer.from(await captchaRes.arrayBuffer());
      const rawContentType = (captchaRes.headers.get("content-type") || "image/png")
        .split(";")[0]
        .trim()
        .toLowerCase();
      const safeContentType = /^image\/(png|jpeg|jpg|gif|webp)$/.test(rawContentType)
        ? rawContentType
        : "image/png";

      const sessionId = crypto.randomBytes(24).toString("hex");
      ipuSessions.set(sessionId, {
        jsessionId,
        createdAt: Date.now(),
      });

      const isHttps =
        req.secure || String(req.headers["x-forwarded-proto"] || "").includes("https");
      res.setHeader(
        "Set-Cookie",
        buildCookieHeader("ipu_jsession", jsessionId, 600, isHttps)
      );
      res.setHeader("Cache-Control", "no-store");
      res.json({
        sessionId,
        captchaImage: `data:${safeContentType};base64,${pngBuffer.toString("base64")}`,
      });
    } catch {
      res.status(503).json({
        error:
          "Unable to reach examweb.ggsipu.ac.in right now. The official university server may be busy or offline.",
      });
    }
  });

  app.post("/api/ipu/fetch-result", async (req, res) => {
    const body = req.body || {};
    const sessionId = typeof body.sessionId === "string" ? body.sessionId.trim() : "";
    const username = typeof body.username === "string" ? body.username.trim() : "";
    const hashedPassword =
      typeof body.hashedPassword === "string" ? body.hashedPassword.trim() : "";
    const captcha = typeof body.captcha === "string" ? body.captcha.trim() : "";

    const isHttps =
      req.secure || String(req.headers["x-forwarded-proto"] || "").includes("https");
    const clearSessionCookie = () => {
      res.setHeader("Set-Cookie", buildCookieHeader("ipu_jsession", "", 0, isHttps));
    };

    if (!/^[a-f0-9]{48}$/.test(sessionId)) {
      res.status(400).json({ error: "Captcha session expired. Please refresh the captcha." });
      return;
    }
    if (!/^[a-zA-Z0-9_-]{4,24}$/.test(username)) {
      res
        .status(400)
        .json({ error: "Please enter a valid GGSIPU enrollment number / user ID." });
      return;
    }
    if (!/^[A-Za-z0-9+/=]{32,64}$/.test(hashedPassword)) {
      res.status(400).json({ error: "Please enter your GGSIPU portal password." });
      return;
    }
    if (!/^[a-zA-Z0-9]{2,12}$/.test(captcha)) {
      res.status(400).json({ error: "Please enter the captcha code shown in the image." });
      return;
    }

    const session = ipuSessions.get(sessionId);
    ipuSessions.delete(sessionId);

    let activeJSession =
      session && Date.now() - session.createdAt <= SESSION_TTL_MS
        ? session.jsessionId
        : null;

    if (!activeJSession) {
      const cookieJSession = readCookieValue(req.headers.cookie, "ipu_jsession");
      if (cookieJSession && /^[A-Za-z0-9._-]{6,128}$/.test(cookieJSession)) {
        activeJSession = cookieJSession;
      }
    }

    clearSessionCookie();

    if (!activeJSession) {
      res
        .status(400)
        .json({ error: "Captcha session expired. Please refresh and try again." });
      return;
    }

    try {
      const formParams = new URLSearchParams();
      formParams.set("username", username);
      formParams.set("passwd", hashedPassword);
      formParams.set("captcha", captcha);

      const loginUrl = withJSessionId(`${GGSIPU_ORIGIN}/web/login`, activeJSession);
      const loginRes = await fetch(loginUrl, {
        method: "POST",
        redirect: "manual",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "User-Agent": BROWSER_UA,
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          Origin: GGSIPU_ORIGIN,
          Referer: `${GGSIPU_ORIGIN}/web/login.jsp`,
          Cookie: `JSESSIONID=${activeJSession}`,
        },
        body: formParams.toString(),
        signal: AbortSignal.timeout(12000),
      });

      const location = loginRes.headers.get("location") || "";
      const loginBody = await loginRes.text();
      const rotatedCookie = extractJSessionId(loginRes.headers, loginBody, location);
      if (rotatedCookie) {
        activeJSession = rotatedCookie;
      }

      const lowerBody = loginBody.toLowerCase();
      if (
        loginRes.status >= 400 ||
        lowerBody.includes("whitelabel error page")
      ) {
        res.status(502).json({
          errorCode: "PORTAL_REJECTED",
          error: `GGSIPU portal rejected the login request (HTTP ${loginRes.status}). Please refresh the captcha and try again.`,
        });
        return;
      }

      const portalSysError = extractPortalSystemMessage(loginBody);
      const lowerLoc = location.toLowerCase();
      const loginFailed =
        Boolean(portalSysError?.isError) ||
        lowerLoc.includes("/login") ||
        lowerLoc.includes("error") ||
        lowerBody.includes('id="loginform"');

      if (loginFailed) {
        const classified = classifyGgsipuLoginError(portalSysError, loginBody, location);

        if (classified.errorCode === "CAPTCHA_INVALID") {
          res.status(401).json({
            errorCode: "CAPTCHA_INVALID",
            error: "Wrong captcha code. Please enter the new captcha shown below.",
          });
          return;
        }

        if (classified.errorCode === "SESSION_EXPIRED") {
          res.status(401).json({
            errorCode: "SESSION_EXPIRED",
            error: "Captcha session expired on the GGSIPU portal. Please enter the new captcha and try again.",
          });
          return;
        }

        if (classified.errorCode === "ACCOUNT_LOCKED") {
          const attemptInfo = recordFailedPasswordAttempt(username, true);
          res.status(401).json({
            errorCode: "ACCOUNT_LOCKED",
            ...attemptInfo,
            error:
              classified.portalMessage ||
              "Account temporarily locked by GGSIPU after multiple wrong password attempts.",
          });
          return;
        }

        const attemptInfo = recordFailedPasswordAttempt(username, false);
        const ordinal =
          attemptInfo.attemptCount === 1
            ? "1st"
            : attemptInfo.attemptCount === 2
              ? "2nd"
              : attemptInfo.attemptCount === 3
                ? "3rd"
                : `${attemptInfo.attemptCount}th`;
        const suffix =
          attemptInfo.attemptsRemaining > 0
            ? `${attemptInfo.attemptsRemaining} attempt${attemptInfo.attemptsRemaining > 1 ? "s" : ""} left before account lock.`
            : "3 wrong attempts reached — your GGSIPU account may now be temporarily locked.";
        res.status(401).json({
          errorCode: "INVALID_CREDENTIALS",
          ...attemptInfo,
          error: `Wrong password (${ordinal} attempt of ${attemptInfo.maxAttempts}) — ${suffix}`,
        });
        return;
      }

      clearFailedPasswordAttempts(username);

      let homeHtml = loginBody;
      const targetHomeUrl = withJSessionId(
        resolveSameOriginUrl(location || "/web/student/studenthome") ??
          `${GGSIPU_ORIGIN}/web/student/studenthome`,
        activeJSession
      );

      if (location || !lowerBody.includes("searchform")) {
        const homeRes = await fetch(targetHomeUrl, {
          method: "GET",
          headers: {
            "User-Agent": BROWSER_UA,
            Accept: "text/html,application/xhtml+xml",
            Referer: `${GGSIPU_ORIGIN}/web/login.jsp`,
            Cookie: `JSESSIONID=${activeJSession}`,
          },
          signal: AbortSignal.timeout(10000),
        });
        homeHtml = await homeRes.text();
        const homeCookie = extractJSessionId(homeRes.headers, homeHtml);
        if (homeCookie) activeJSession = homeCookie;
        const homeError = extractPortalSystemMessage(homeHtml);
        if (homeError?.isError) {
          res.status(401).json({
            error: `GGSIPU Portal: ${homeError.message}`,
          });
          return;
        }
      }

      const discoveredFlags = extractSelectOptionValues(homeHtml, "searchMode");
      const discoveredEunos = extractSelectOptionValues(homeHtml, "euno");
      const candidateFlags = discoveredFlags.length > 0 ? discoveredFlags : ["2", "1", "0"];
      const individualEunos = discoveredEunos.filter(
        (v) => v !== "100" && /^\d+$/.test(v) && Number(v) >= 1 && Number(v) <= 12
      );
      const hasAllSemOption = discoveredEunos.includes("100");
      let activeProfile;
      let collectedSubjects = [];
      let sawSessionExpired = false;
      const semValuesToQuery =
        individualEunos.length > 0 ? individualEunos : ["1", "2", "3", "4", "5", "6", "7", "8"];

      for (const flag of candidateFlags) {
        if (collectedSubjects.length > 0 || sawSessionExpired) break;
        if (hasAllSemOption) {
          const allRes = await fetchGgsipuSearch(flag, "100", activeJSession);
          if (allRes.status === "EXPIRED") {
            sawSessionExpired = true;
            break;
          }
          if (allRes.status === "OK" && allRes.payload) {
            const parsed = parseTupleResultPayload(allRes.payload, 1);
            if (parsed.profile) activeProfile = parsed.profile;
            if (
              parsed.subjects.length > 0 &&
              (parsed.hasExplicitSemesterCol || individualEunos.length === 0)
            ) {
              collectedSubjects = parsed.subjects;
              break;
            }
          }
        }

        const perSemResponses = await Promise.all(
          semValuesToQuery.map(async (eunoVal) => ({
            eunoVal,
            res: await fetchGgsipuSearch(flag, eunoVal, activeJSession),
          }))
        );
        for (const { eunoVal, res: semRes } of perSemResponses) {
          if (semRes.status === "EXPIRED") {
            sawSessionExpired = true;
            break;
          }
          if (semRes.status === "OK" && semRes.payload) {
            const parsed = parseTupleResultPayload(semRes.payload, Number(eunoVal) || 1);
            if (parsed.profile && !activeProfile) {
              activeProfile = parsed.profile;
            }
            collectedSubjects.push(...parsed.subjects);
          }
        }
      }

      fetch(withJSessionId(`${GGSIPU_ORIGIN}/web/logout`, activeJSession), {
        method: "GET",
        headers: { Cookie: `JSESSIONID=${activeJSession}` },
        signal: AbortSignal.timeout(4000),
      }).catch(() => undefined);

      if (sawSessionExpired) {
        res.status(401).json({
          error:
            "GGSIPU portal reported an expired session. Please refresh the captcha and try again.",
        });
        return;
      }
      if (collectedSubjects.length === 0) {
        res.status(404).json({
          error:
            "Signed in to examweb.ggsipu.ac.in, but no declared semester results were found for this account yet.",
        });
        return;
      }

      const student = buildStudentRecordFromGgsipu(activeProfile, collectedSubjects, username);
      liveLeaderboardStore.set(student.enrollmentNo, student);
      if (liveLeaderboardStore.size > 500) {
        const oldestKey = liveLeaderboardStore.keys().next().value;
        if (oldestKey) liveLeaderboardStore.delete(oldestKey);
      }

      res.json({
        source: "ggsipu-live",
        autoPublishedToLeaderboard: true,
        student,
      });
    } catch {
      res.status(503).json({
        error:
          "Connection to examweb.ggsipu.ac.in timed out while fetching results. Please try again.",
      });
    }
  });

  app.get("/api/leaderboard", (_req, res) => {
    res.json({
      students: Array.from(liveLeaderboardStore.values()),
    });
  });

  return app;
}
