import { buildCookieHeader, readCookieValue } from "../ggsipuClient.js";
import {
  consumeSession,
  fetchCaptchaSession,
  loginAndFetchStudent,
} from "../services/ggsipu.service.js";

function isHttpsRequest(req) {
  return req.secure || String(req.headers["x-forwarded-proto"] || "").includes("https");
}

export async function getCaptcha(req, res) {
  try {
    const result = await fetchCaptchaSession();
    if (!result.ok) {
      res.status(result.status).json(result.body);
      return;
    }

    res.setHeader(
      "Set-Cookie",
      buildCookieHeader("ipu_jsession", result.jsessionId, 600, isHttpsRequest(req))
    );
    res.setHeader("Cache-Control", "no-store");
    res.json({
      sessionId: result.sessionId,
      captchaImage: result.captchaImage,
    });
  } catch {
    res.status(503).json({
      error:
        "Unable to reach examweb.ggsipu.ac.in right now. The official university server may be busy or offline.",
    });
  }
}

export async function fetchResult(req, res) {
  const body = req.body || {};
  const sessionId = typeof body.sessionId === "string" ? body.sessionId.trim() : "";
  const username = typeof body.username === "string" ? body.username.trim() : "";
  const hashedPassword = typeof body.hashedPassword === "string" ? body.hashedPassword.trim() : "";
  const captcha = typeof body.captcha === "string" ? body.captcha.trim() : "";
  const isHttps = isHttpsRequest(req);

  const clearSessionCookie = () => {
    res.setHeader("Set-Cookie", buildCookieHeader("ipu_jsession", "", 0, isHttps));
  };

  if (!/^[a-f0-9]{48}$/.test(sessionId)) {
    console.warn("[ipu] SESSION_EXPIRED at step=token");
    res.status(400).json({ errorCode: "SESSION_EXPIRED", step: "token", error: "Captcha session expired [token]. Please try the new captcha." });
    return;
  }
  if (!/^[a-zA-Z0-9_-]{4,24}$/.test(username)) {
    res.status(400).json({ error: "Please enter a valid GGSIPU enrollment number / user ID." });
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

  const activeSession = consumeSession(
    sessionId,
    readCookieValue(req.headers.cookie, "ipu_jsession")
  );
  clearSessionCookie();

  if (!activeSession?.jsessionId) {
    console.warn("[ipu] SESSION_EXPIRED at step=server-session", { hasCookie: Boolean(readCookieValue(req.headers.cookie, "ipu_jsession")) });
    res.status(400).json({ errorCode: "SESSION_EXPIRED", step: "server-session", error: "Captcha session expired [server-session]. Please try the new captcha." });
    return;
  }

  try {
    const result = await loginAndFetchStudent({
      username,
      hashedPassword,
      captcha,
      jsessionId: activeSession.jsessionId,
      cookies: activeSession.cookies,
    });
    res.status(result.ok ? 200 : result.status).json(result.body);
  } catch {
    res.status(503).json({
      error:
        "Connection to examweb.ggsipu.ac.in timed out while fetching results. Please try again.",
    });
  }
}
