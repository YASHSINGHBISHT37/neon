/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  RefreshCw,
} from 'lucide-react';
import { decodeEnrollmentNumber } from '../../../../shared/ipuEngine';
import { PasswordHelpButton } from './login/PasswordHelpPopover.jsx';
import {
  MAX_PASSWORD_ATTEMPTS,
  SUBMIT_STEPS,
  computeGgsipuPasswordHash,
  formatOrdinalAttempt,
  loadAttemptRecord,
  parseJsonSafe,
  saveAttemptRecord,
} from './login/loginUtils.js';

export function LoginView({
  onLiveStudentFetched,
  onOpenLegal,
  rankedStudents = [],
  onSelectStudent,
}) {
  const [enrollmentNo, setEnrollmentNo] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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

  const clearAttemptCounter = () => {
    saveAttemptRecord(enrollmentNo, 0);
    setFailedAttempts(0);
    setSubmitError(null);
  };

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
          data.errorCode === 'SESSION_EXPIRED' ||
          data.errorCode === 'PORTAL_REJECTED'
        ) {
          setSubmitError({
            errorCode: data.errorCode,
            message:
              data.error ||
              'Portal session expired — password attempt count was not affected. Enter the new captcha below.',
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
            data.errorCode === 'ACCOUNT_LOCKED' ||
            nextCount >= MAX_PASSWORD_ATTEMPTS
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

  const usedAttempts = submitError?.attemptCount || failedAttempts;

  return (
    <div className="mx-auto max-w-[520px] px-4 py-7 sm:px-6 lg:py-10">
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

      <motion.section
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18 }}
        className="pro-card mt-6 p-5 sm:p-7"
      >
        <form onSubmit={handlePortalSubmit} className="space-y-4">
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
              onChange={(e) =>
                setEnrollmentNo(e.target.value.replace(/\D/g, ''))
              }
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

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="ipu-password-input"
                className="text-[13px] font-medium text-[var(--t-masthead)]"
              >
                Password
              </label>
              <PasswordHelpButton />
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
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{submitError.message}</span>
              </div>

              {(submitError.errorCode === 'INVALID_CREDENTIALS' ||
                submitError.errorCode === 'ACCOUNT_LOCKED') && (
                <div className="flex flex-wrap items-center justify-between gap-2 pl-6 text-[11.5px]">
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3].map((step) => (
                      <span
                        key={step}
                        className={`inline-flex h-5 items-center rounded-full px-2 font-mono text-[11px] font-semibold tabular-nums ${
                          step <= usedAttempts
                            ? 'bg-[var(--t-danger)] text-white'
                            : 'border border-[var(--t-danger)]/35 text-[var(--t-danger)]/70'
                        }`}
                      >
                        {step}
                      </span>
                    ))}
                    <span className="ml-1 font-mono text-[11px] text-[var(--t-danger)]/85 tabular-nums">
                      {Math.min(usedAttempts, MAX_PASSWORD_ATTEMPTS)}/
                      {MAX_PASSWORD_ATTEMPTS} used
                    </span>
                  </div>
                  {usedAttempts >= MAX_PASSWORD_ATTEMPTS && (
                    <button
                      type="button"
                      onClick={clearAttemptCounter}
                      className="font-semibold underline underline-offset-2 hover:opacity-80"
                    >
                      Reset counter
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {!submitError &&
            failedAttempts > 0 &&
            enrollmentNo.trim().length >= 6 && (
              <div className="flex items-center justify-between gap-2 rounded-[10px] border border-[var(--t-warning)]/30 bg-[var(--t-warning)]/10 px-3 py-2 text-[12px] font-medium text-[var(--t-warning)]">
                <span>
                  {failedAttempts >= MAX_PASSWORD_ATTEMPTS
                    ? `${failedAttempts} failed password attempts recorded for this enrollment — verify password before retrying.`
                    : `${formatOrdinalAttempt(failedAttempts)} wrong password attempt recorded (${MAX_PASSWORD_ATTEMPTS - failedAttempts} left before lock).`}
                </span>
                <button
                  type="button"
                  onClick={clearAttemptCounter}
                  className="shrink-0 text-[11.5px] font-semibold underline underline-offset-2"
                >
                  Clear
                </button>
              </div>
            )}

          {submitSuccess && (
            <div className="flex items-start gap-2 rounded-[12px] border border-[var(--t-success)]/25 bg-[var(--t-success)]/8 px-3.5 py-2.5 text-[13px] font-medium text-[var(--t-success)]">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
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
            <Lock
              className="h-3 w-3 text-[var(--t-text-muted)]"
              aria-hidden="true"
            />
            <span>Hashed locally with SHA-256 · Password is never stored</span>
          </p>
        </form>
      </motion.section>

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
          <div className="pro-card divide-y divide-[var(--t-border)] overflow-hidden">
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
  );
}
