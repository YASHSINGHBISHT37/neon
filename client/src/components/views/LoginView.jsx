/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Eye,
  EyeOff,
  HelpCircle,
  Loader2,
  Lock,
  RefreshCw,
  X,
} from 'lucide-react';
import { decodeEnrollmentNumber } from '../../../../shared/ipuEngine';

function sha256BytesFallback(inputBytes) {
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));

  const bitLen = inputBytes.length * 8;
  const paddedLen = Math.ceil((inputBytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(inputBytes);
  padded[inputBytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);
  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  const out = new Uint8Array(32);
  const outView = new DataView(out.buffer);
  outView.setUint32(0, h0, false);
  outView.setUint32(4, h1, false);
  outView.setUint32(8, h2, false);
  outView.setUint32(12, h3, false);
  outView.setUint32(16, h4, false);
  outView.setUint32(20, h5, false);
  outView.setUint32(24, h6, false);
  outView.setUint32(28, h7, false);
  return out;
}

async function computeGgsipuPasswordHash(password, captcha) {
  const raw = new TextEncoder().encode(password + captcha);
  let bytes;
  if (typeof crypto !== 'undefined' && crypto.subtle && typeof crypto.subtle.digest === 'function') {
    const digest = await crypto.subtle.digest('SHA-256', raw);
    bytes = new Uint8Array(digest);
  } else {
    bytes = sha256BytesFallback(raw);
  }
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

const SUBMIT_STEPS = [
  'Hashing credentials locally',
  'Connecting to examweb.ggsipu.ac.in',
  'Extracting semester records',
  'Matching official GGSIPU credits',
];

const ATTEMPTS_STORAGE_KEY = 'ipu_pwd_attempts_v1';
const ATTEMPT_TTL_MS = 12 * 60 * 60 * 1000;
const MAX_PASSWORD_ATTEMPTS = 3;

function loadAttemptRecord(enrollmentNo) {
  const key = String(enrollmentNo || '').trim().toUpperCase();
  if (!key || typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(ATTEMPTS_STORAGE_KEY);
    if (!raw) return 0;
    const map = JSON.parse(raw);
    const entry = map?.[key];
    if (!entry || Date.now() - entry.updatedAt > ATTEMPT_TTL_MS) return 0;
    return Number(entry.count) || 0;
  } catch {
    return 0;
  }
}

function saveAttemptRecord(enrollmentNo, count) {
  const key = String(enrollmentNo || '').trim().toUpperCase();
  if (!key || typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(ATTEMPTS_STORAGE_KEY);
    const map = raw ? JSON.parse(raw) : {};
    if (count <= 0) {
      delete map[key];
    } else {
      map[key] = { count, updatedAt: Date.now() };
    }
    window.localStorage.setItem(ATTEMPTS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

function formatOrdinalAttempt(count) {
  if (count === 1) return '1st';
  if (count === 2) return '2nd';
  if (count === 3) return '3rd';
  return `${count}th`;
}

export function LoginView({
  onLiveStudentFetched,
  onOpenLegal,
  rankedStudents = [],
  onSelectStudent,
}) {
  const [enrollmentNo, setEnrollmentNo] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Floating fixed Password Help popover state (supports both hover and click-to-pin)
  const [helpHover, setHelpHover] = useState(false);
  const [helpPinned, setHelpPinned] = useState(false);
  const [helpPos, setHelpPos] = useState({ top: 0, left: 0, placeAbove: true });
  const helpBtnRef = useRef(null);
  const helpPopRef = useRef(null);
  const helpCloseTimerRef = useRef(null);

  const [captchaInput, setCaptchaInput] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(true);

  const [captcha, setCaptcha] = useState({
    sessionId: '',
    captchaImage: '',
    loading: true,
    error: null,
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitStep, setSubmitStep] = useState(0);
  const [submitError, setSubmitError] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(null);
  const [failedAttempts, setFailedAttempts] = useState(0);

  const captchaInputRef = useRef(null);

  useEffect(() => {
    setFailedAttempts(loadAttemptRecord(enrollmentNo));
  }, [enrollmentNo]);

  const helpOpen = helpHover || helpPinned;

  const updateHelpPosition = useCallback(() => {
    const btn = helpBtnRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const popWidth = Math.min(316, window.innerWidth - 24);
    const estimatedHeight = 205;
    const placeAbove = rect.top > estimatedHeight + 72;
    const rawLeft = rect.right - popWidth;
    const left = Math.max(12, Math.min(rawLeft, window.innerWidth - popWidth - 12));
    const top = placeAbove ? rect.top - 10 : rect.bottom + 10;
    setHelpPos({ top, left, width: popWidth, placeAbove });
  }, []);

  useEffect(() => {
    if (!helpOpen) return;
    updateHelpPosition();
    window.addEventListener('scroll', updateHelpPosition, true);
    window.addEventListener('resize', updateHelpPosition);
    return () => {
      window.removeEventListener('scroll', updateHelpPosition, true);
      window.removeEventListener('resize', updateHelpPosition);
    };
  }, [helpOpen, updateHelpPosition]);

  useEffect(() => {
    if (!helpPinned) return;
    const onPointerDown = (e) => {
      if (
        helpBtnRef.current?.contains(e.target) ||
        helpPopRef.current?.contains(e.target)
      ) {
        return;
      }
      setHelpPinned(false);
      setHelpHover(false);
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setHelpPinned(false);
        setHelpHover(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [helpPinned]);

  useEffect(() => {
    return () => {
      if (helpCloseTimerRef.current) clearTimeout(helpCloseTimerRef.current);
    };
  }, []);

  const handleHelpEnter = () => {
    if (helpCloseTimerRef.current) clearTimeout(helpCloseTimerRef.current);
    updateHelpPosition();
    setHelpHover(true);
  };

  const handleHelpLeave = () => {
    if (helpCloseTimerRef.current) clearTimeout(helpCloseTimerRef.current);
    helpCloseTimerRef.current = setTimeout(() => {
      setHelpHover(false);
    }, 130);
  };

  const parseJsonSafe = async (res) => {
    const raw = await res.text();
    try {
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {
        error:
          res.status === 404
            ? 'Backend API (/api/ipu/*) was not found. Make sure the Node server or Vercel /api function is deployed.'
            : `Server returned an unexpected response (HTTP ${res.status}). Please retry.`,
      };
    }
  };

  const loadCaptcha = useCallback(async (focusAfter = false) => {
    setCaptcha((prev) => ({ ...prev, loading: true, error: null }));
    setCaptchaInput('');
    try {
      const res = await fetch('/api/ipu/captcha', {
        cache: 'no-store',
        credentials: 'same-origin',
      });
      const data = await parseJsonSafe(res);
      const img = data.captchaImage || data.imageDataUrl;
      if (!res.ok || !data.sessionId || !img) {
        throw new Error(
          data.error || 'Could not load captcha from examweb.ggsipu.ac.in'
        );
      }
      setCaptcha({
        sessionId: data.sessionId,
        captchaImage: img,
        loading: false,
        error: null,
      });
      if (focusAfter) {
        requestAnimationFrame(() => captchaInputRef.current?.focus());
      }
    } catch (err) {
      setCaptcha({
        sessionId: '',
        captchaImage: '',
        loading: false,
        error:
          err instanceof Error
            ? err.message
            : 'Unable to reach examweb.ggsipu.ac.in right now.',
      });
    }
  }, []);

  useEffect(() => {
    void loadCaptcha(false);
  }, [loadCaptcha]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.altKey && (e.key === 'r' || e.key === 'R')) {
        e.preventDefault();
        void loadCaptcha(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [loadCaptcha]);

  useEffect(() => {
    if (!submitting) {
      setSubmitStep(0);
      return;
    }
    const timers = [
      setTimeout(() => setSubmitStep(1), 350),
      setTimeout(() => setSubmitStep(2), 1400),
      setTimeout(() => setSubmitStep(3), 2600),
    ];
    return () => timers.forEach(clearTimeout);
  }, [submitting]);

  const decodedEnrollment = useMemo(() => {
    const clean = enrollmentNo.replace(/\D/g, '');
    return clean.length >= 6 ? decodeEnrollmentNumber(clean) : null;
  }, [enrollmentNo]);

  const handlePortalSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(null);

    const cleanEnrollment = enrollmentNo.trim();
    if (!/^[a-zA-Z0-9_-]{4,24}$/.test(cleanEnrollment)) {
      setSubmitError({
        message: 'Enter your valid 11-digit GGSIPU Enrollment Number.',
      });
      return;
    }
    if (!password.trim()) {
      setSubmitError({ message: 'Enter your GGSIPU portal password.' });
      return;
    }
    if (!captchaInput.trim() || !captcha.sessionId) {
      setSubmitError({ message: 'Enter the captcha code shown in the image.' });
      return;
    }
    if (!acceptedTerms) {
      setSubmitError({
        message:
          'Please accept the Terms of Service & Privacy Policy to continue.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const hashedPassword = await computeGgsipuPasswordHash(
        password,
        captchaInput.trim()
      );
      const res = await fetch('/api/ipu/fetch-result', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: captcha.sessionId,
          username: cleanEnrollment,
          hashedPassword,
          captcha: captchaInput.trim(),
        }),
      });
      const data = await parseJsonSafe(res);
      if (!res.ok || !data.student) {
        if (data.errorCode === 'CAPTCHA_INVALID') {
          setSubmitError({
            errorCode: 'CAPTCHA_INVALID',
            message:
              'Wrong captcha code — password attempt count was not affected. Enter the new captcha below.',
          });
          void loadCaptcha(true);
          return;
        }

        if (
          data.errorCode === 'INVALID_CREDENTIALS' ||
          data.errorCode === 'ACCOUNT_LOCKED'
        ) {
          const prevCount = loadAttemptRecord(cleanEnrollment);
          const serverCount = Number(data.attemptCount) || 0;
          const nextCount =
            data.errorCode === 'ACCOUNT_LOCKED'
              ? Math.max(MAX_PASSWORD_ATTEMPTS, serverCount, prevCount + 1)
              : Math.max(serverCount, prevCount + 1);
          saveAttemptRecord(cleanEnrollment, nextCount);
          setFailedAttempts(nextCount);

          const remaining = Math.max(0, MAX_PASSWORD_ATTEMPTS - nextCount);
          const ordinal = formatOrdinalAttempt(nextCount);
          const message =
            data.errorCode === 'ACCOUNT_LOCKED' || nextCount >= MAX_PASSWORD_ATTEMPTS
              ? `Wrong password (${ordinal} attempt of ${MAX_PASSWORD_ATTEMPTS}) — Your GGSIPU account may now be temporarily locked. Wait or contact your college exam cell before trying again.`
              : nextCount === 2
                ? `Wrong password (${ordinal} attempt of ${MAX_PASSWORD_ATTEMPTS}) — Final warning: only 1 attempt left before GGSIPU locks your account!`
                : `Wrong password (${ordinal} attempt of ${MAX_PASSWORD_ATTEMPTS}) — ${remaining} attempts remaining. Check Father’s Name in ALL CAPS.`;

          setSubmitError({
            errorCode: data.errorCode,
            attemptCount: nextCount,
            maxAttempts: MAX_PASSWORD_ATTEMPTS,
            message,
          });
          void loadCaptcha(true);
          return;
        }

        throw new Error(
          data.error || 'Failed to fetch result from examweb.ggsipu.ac.in.'
        );
      }
      saveAttemptRecord(cleanEnrollment, 0);
      setFailedAttempts(0);
      setSubmitSuccess(
        `Fetched ${data.student.name} and updated the dashboard.`
      );
      onLiveStudentFetched(data.student);
    } catch (err) {
      setSubmitError({
        message:
          err instanceof Error
            ? err.message
            : 'Unexpected error communicating with examweb.ggsipu.ac.in.',
      });
      void loadCaptcha(true);
    } finally {
      setSubmitting(false);
    }
  };

  // Fixed Floating Portal for Password Help (always above navbar & never clipped)
  const passwordHelpPortal =
    typeof document !== 'undefined'
      ? createPortal(
          <AnimatePresence>
            {helpOpen && (
              <motion.div
                ref={helpPopRef}
                id="password-info-popover"
                role="tooltip"
                onMouseEnter={handleHelpEnter}
                onMouseLeave={handleHelpLeave}
                initial={{
                  opacity: 0,
                  y: helpPos.placeAbove ? 6 : -6,
                  scale: 0.97,
                }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{
                  opacity: 0,
                  y: helpPos.placeAbove ? 4 : -4,
                  scale: 0.97,
                }}
                transition={{ duration: 0.14 }}
                style={{
                  position: 'fixed',
                  top: `${helpPos.top}px`,
                  left: `${helpPos.left}px`,
                  width: `${helpPos.width || 316}px`,
                  transform: helpPos.placeAbove ? 'translateY(-100%)' : 'none',
                }}
                className="ios-liquid-glass z-[70] rounded-[18px] p-4 text-[12.5px] leading-relaxed text-[var(--t-text-secondary)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display text-[13px] font-semibold text-[var(--t-masthead)]">
                    GGSIPU Portal Password
                  </p>
                  {helpPinned && (
                    <button
                      type="button"
                      onClick={() => {
                        setHelpPinned(false);
                        setHelpHover(false);
                      }}
                      aria-label="Close password help"
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--t-surface-alt)] text-[var(--t-text-muted)] hover:text-[var(--t-masthead)]"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
                <ul className="mt-2.5 space-y-2">
                  <li>
                    Default password is your father&apos;s full name in{' '}
                    <strong className="font-semibold text-[var(--t-masthead)]">
                      CAPITAL LETTERS
                    </strong>{' '}
                    with spaces.
                  </li>
                  <li>
                    Match spacing exactly as registered on university records.
                  </li>
                  <li className="font-medium text-[var(--t-danger)]">
                    3 wrong attempts temporarily lock your portal account. Contact your college exam cell if locked.
                  </li>
                </ul>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )
      : null;

  return (
    <>
      {passwordHelpPortal}

      <div className="mx-auto max-w-[520px] px-4 py-7 sm:px-6 lg:py-10">
        {/* Clean, Restrained Native Header */}
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16 }}
          className="text-center"
        >
          <h1 className="font-display text-[28px] leading-[1.15] font-bold tracking-[-0.03em] text-[var(--t-masthead)] sm:text-[34px]">
            GGSIPU Result Portal
          </h1>
          <p className="mt-2 text-[14.5px] leading-relaxed text-[var(--t-text-secondary)]">
            Fetch your semester results directly from{' '}
            <span className="font-mono text-[13px] text-[var(--t-masthead)]">
              examweb.ggsipu.ac.in
            </span>
            .
          </p>
        </motion.div>

        {/* Primary Native Card */}
        <motion.section
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          className="pro-card mt-6 p-5 sm:p-7"
        >
          <form onSubmit={handlePortalSubmit} className="space-y-4">
              {/* Enrollment Number + Inline Live Decoder */}
              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="ipu-enrollment-input"
                    className="text-[13px] font-medium text-[var(--t-masthead)]"
                  >
                    Enrollment Number
                  </label>
                  <span className="font-mono text-[11px] text-[var(--t-text-muted)] tabular-nums">
                    {enrollmentNo.length}/11
                  </span>
                </div>
                <input
                  id="ipu-enrollment-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={11}
                  value={enrollmentNo}
                  onChange={(e) => setEnrollmentNo(e.target.value.replace(/\D/g, ''))}
                  placeholder="03990302024"
                  autoComplete="username"
                  className="pro-input mt-1.5 h-11 w-full px-3.5 font-mono text-[14.5px] placeholder-[var(--t-text-muted)]"
                />

                {decodedEnrollment && (
                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-[10px] bg-[var(--t-surface-alt)] px-3 py-1.5 text-[12px] text-[var(--t-text-secondary)]">
                    <span className="font-semibold text-[var(--t-masthead)]">
                      {decodedEnrollment.collegeShort}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{decodedEnrollment.programmeShort}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      Roll {decodedEnrollment.rollNumber}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      Batch {decodedEnrollment.batchYear}
                    </span>
                  </div>
                )}
              </div>

              {/* Password Field + Fixed Floating Help Trigger */}
              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="ipu-password-input"
                    className="text-[13px] font-medium text-[var(--t-masthead)]"
                  >
                    Password
                  </label>
                  <button
                    ref={helpBtnRef}
                    type="button"
                    onMouseEnter={handleHelpEnter}
                    onMouseLeave={handleHelpLeave}
                    onFocus={handleHelpEnter}
                    onBlur={() => {
                      if (!helpPinned) setHelpHover(false);
                    }}
                    onClick={() => {
                      updateHelpPosition();
                      setHelpPinned((prev) => !prev);
                    }}
                    aria-expanded={helpOpen}
                    aria-describedby="password-info-popover"
                    className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--t-accent)] transition-opacity hover:opacity-80"
                  >
                    <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Password help</span>
                  </button>
                </div>

                <div className="relative mt-1.5">
                  <input
                    id="ipu-password-input"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter portal password"
                    autoComplete="current-password"
                    className="pro-input h-11 w-full pr-10 pl-3.5 text-[14.5px] placeholder-[var(--t-text-muted)]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-[var(--t-text-muted)] transition-colors hover:text-[var(--t-masthead)]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {/* Captcha Row */}
              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="ipu-captcha-input"
                    className="text-[13px] font-medium text-[var(--t-masthead)]"
                  >
                    Captcha
                  </label>
                  <span className="font-mono text-[11px] text-[var(--t-text-muted)]">
                    Alt+R to refresh
                  </span>
                </div>

                <div className="mt-1.5 flex items-center gap-2">
                  <div className="flex h-11 min-w-[132px] flex-1 items-center justify-center overflow-hidden rounded-[12px] border border-[var(--t-border)] bg-white px-2">
                    {captcha.loading ? (
                      <Loader2 className="h-4 w-4 animate-spin text-[var(--t-accent)]" />
                    ) : captcha.captchaImage ? (
                      <img
                        src={captcha.captchaImage}
                        alt="GGSIPU login captcha"
                        className="h-8 max-w-full object-contain select-none"
                      />
                    ) : (
                      <span className="text-[12px] font-medium text-[var(--t-danger)]">
                        Unavailable
                      </span>
                    )}
                  </div>

                  <input
                    ref={captchaInputRef}
                    id="ipu-captcha-input"
                    type="text"
                    value={captchaInput}
                    onChange={(e) => setCaptchaInput(e.target.value)}
                    placeholder="Code"
                    autoComplete="off"
                    className="pro-input h-11 min-w-[104px] flex-1 px-3.5 font-mono text-[14.5px] placeholder-[var(--t-text-muted)]"
                  />

                  <button
                    type="button"
                    onClick={() => void loadCaptcha(true)}
                    disabled={captcha.loading}
                    aria-label="Refresh captcha"
                    title="Refresh captcha (Alt+R)"
                    className="pro-btn-secondary inline-flex h-11 w-11 shrink-0 items-center justify-center disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`h-4 w-4 ${captcha.loading ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                {captcha.error && (
                  <p className="mt-1.5 text-[12px] font-medium text-[var(--t-danger)]">
                    {captcha.error}
                  </p>
                )}
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="space-y-2 rounded-[12px] border border-[var(--t-danger)]/25 bg-[var(--t-danger)]/8 px-3.5 py-2.5 text-[13px] font-medium text-[var(--t-danger)]"
                >
                  <div className="flex items-start gap-2">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{submitError.message}</span>
                  </div>

                  {(submitError.errorCode === 'INVALID_CREDENTIALS' ||
                    submitError.errorCode === 'ACCOUNT_LOCKED') && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pl-6 text-[11.5px]">
                      <div className="flex items-center gap-1.5">
                        {[1, 2, 3].map((step) => {
                          const used = step <= (submitError.attemptCount || failedAttempts);
                          return (
                            <span
                              key={step}
                              className={`inline-flex h-5 items-center rounded-full px-2 font-mono text-[11px] font-semibold tabular-nums ${
                                used
                                  ? 'bg-[var(--t-danger)] text-white'
                                  : 'border border-[var(--t-danger)]/35 text-[var(--t-danger)]/70'
                              }`}
                            >
                              {step}
                            </span>
                          );
                        })}
                        <span className="ml-1 font-mono text-[11px] text-[var(--t-danger)]/85 tabular-nums">
                          {Math.min(
                            submitError.attemptCount || failedAttempts,
                            MAX_PASSWORD_ATTEMPTS
                          )}
                          /{MAX_PASSWORD_ATTEMPTS} used
                        </span>
                      </div>
                      {(submitError.attemptCount || failedAttempts) >= MAX_PASSWORD_ATTEMPTS && (
                        <button
                          type="button"
                          onClick={() => {
                            saveAttemptRecord(enrollmentNo, 0);
                            setFailedAttempts(0);
                            setSubmitError(null);
                          }}
                          className="font-semibold underline underline-offset-2 hover:opacity-80"
                        >
                          Reset counter
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {!submitError && failedAttempts > 0 && enrollmentNo.trim().length >= 6 && (
                <div className="flex items-center justify-between gap-2 rounded-[10px] border border-[var(--t-warning)]/30 bg-[var(--t-warning)]/10 px-3 py-2 text-[12px] font-medium text-[var(--t-warning)]">
                  <span>
                    {failedAttempts >= MAX_PASSWORD_ATTEMPTS
                      ? `${failedAttempts} failed password attempts recorded for this enrollment — verify password before retrying.`
                      : `${formatOrdinalAttempt(failedAttempts)} wrong password attempt recorded (${MAX_PASSWORD_ATTEMPTS - failedAttempts} left before lock).`}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      saveAttemptRecord(enrollmentNo, 0);
                      setFailedAttempts(0);
                    }}
                    className="shrink-0 text-[11.5px] font-semibold underline underline-offset-2"
                  >
                    Clear
                  </button>
                </div>
              )}

              {submitSuccess && (
                <div className="flex items-start gap-2 rounded-[12px] border border-[var(--t-success)]/25 bg-[var(--t-success)]/8 px-3.5 py-2.5 text-[13px] font-medium text-[var(--t-success)]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{submitSuccess}</span>
                </div>
              )}

              <label className="flex cursor-pointer items-start gap-2.5 pt-1 text-[12px] leading-relaxed text-[var(--t-text-muted)]">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[var(--t-accent)]"
                />
                <span>
                  I accept the{' '}
                  <button
                    type="button"
                    onClick={() => onOpenLegal('terms')}
                    className="font-medium text-[var(--t-masthead)] underline underline-offset-2 hover:text-[var(--t-accent)]"
                  >
                    Terms
                  </button>{' '}
                  and{' '}
                  <button
                    type="button"
                    onClick={() => onOpenLegal('privacy')}
                    className="font-medium text-[var(--t-masthead)] underline underline-offset-2 hover:text-[var(--t-accent)]"
                  >
                    Privacy Policy
                  </button>
                  .
                </span>
              </label>

              {submitting && (
                <div className="rounded-[12px] bg-[var(--t-surface-alt)] px-3.5 py-2.5">
                  <div className="flex items-center justify-between text-[12px] font-medium text-[var(--t-text-secondary)]">
                    <span>{SUBMIT_STEPS[submitStep]}</span>
                    <span className="font-mono text-[var(--t-accent)] tabular-nums">
                      {submitStep + 1}/{SUBMIT_STEPS.length}
                    </span>
                  </div>
                  <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[var(--t-border)]">
                    <div
                      className="h-full rounded-full bg-[var(--t-accent)] transition-all duration-300"
                      style={{
                        width: `${((submitStep + 1) / SUBMIT_STEPS.length) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || captcha.loading}
                className="pro-btn-primary inline-flex h-11 w-full items-center justify-center gap-2 px-5 text-[14.5px] font-semibold disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>{SUBMIT_STEPS[submitStep]}…</span>
                  </>
                ) : (
                  <>
                    <span>Sign In &amp; Fetch Result</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </button>

              <p className="flex items-center justify-center gap-1.5 pt-1 text-[11.5px] text-[var(--t-text-muted)]">
                <Lock className="h-3 w-3 text-[var(--t-text-muted)]" aria-hidden="true" />
                <span>Hashed locally with SHA-256 · Password is never stored</span>
              </p>
            </form>
        </motion.section>

        {/* Native iOS Grouped Inset List for Saved Transcripts (Only rendered when real data exists) */}
        {rankedStudents.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: 0.04 }}
            className="mt-6"
          >
            <div className="mb-2 flex items-center justify-between px-1">
              <h2 className="text-[12.5px] font-semibold text-[var(--t-text-muted)]">
                Saved on this device
              </h2>
              <span className="font-mono text-[11px] text-[var(--t-text-muted)] tabular-nums">
                {rankedStudents.length}
              </span>
            </div>
            <div className="pro-card overflow-hidden divide-y divide-[var(--t-border)]">
              {rankedStudents.slice(0, 5).map((item) => (
                <button
                  key={item.student.enrollmentNo}
                  type="button"
                  onClick={() => onSelectStudent(item.student.enrollmentNo)}
                  className="group flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--t-surface-alt)]/60 active:scale-[0.99]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-semibold text-[var(--t-masthead)]">
                      {item.student.name}
                    </p>
                    <p className="mt-0.5 font-mono text-[11.5px] text-[var(--t-text-muted)] tabular-nums">
                      {item.student.enrollmentNo} · {item.student.collegeShort}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="font-mono text-[14px] font-semibold text-[var(--t-accent)] tabular-nums">
                      {item.metrics.cgpa.toFixed(2)}
                    </span>
                    <ChevronRight
                      className="h-4 w-4 text-[var(--t-text-muted)] transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              ))}
            </div>
          </motion.section>
        )}
      </div>
    </>
  );
}
