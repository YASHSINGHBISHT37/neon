import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
    MAX_PASSWORD_ATTEMPTS,
    computeGgsipuPasswordHash,
    formatOrdinalAttempt,
    loadAttemptRecord,
    parseJsonSafe,
    saveAttemptRecord,
} from './utils/loginUtils'
import { cloudEntryToStudentObject, saveSession } from './utils/academic'
import { buildCloudLeaderboardEntry, syncStudentToCloudLeaderboard } from './lib/firebase'

function stripWhiteBg(dataUrl) {
    return new Promise((resolve) => {
        const img = new Image()
        img.onload = () => {
            const canvas = document.createElement('canvas')
            canvas.width = img.width
            canvas.height = img.height
            const ctx = canvas.getContext('2d')
            if (!ctx) return resolve(dataUrl)
            ctx.drawImage(img, 0, 0)
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
            const d = imageData.data
            for (let i = 0; i < d.length; i += 4) {
                const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]
                if (d[i] > 235 && d[i + 1] > 235 && d[i + 2] > 235) {
                    d[i + 3] = 0
                } else if (lum > 220) {
                    d[i + 3] = Math.round(((255 - lum) / 35) * 255)
                }
            }
            ctx.putImageData(imageData, 0, 0)
            resolve(canvas.toDataURL('image/png'))
        }
        img.onerror = () => resolve(dataUrl)
        img.src = dataUrl
    })
}

export default function Login() {
    const navigate = useNavigate()
    const captchaRef = useRef(null)
    const [enrollmentNo, setEnrollmentNo] = useState('')
    const [password, setPassword] = useState('')
    const [captchaInput, setCaptchaInput] = useState('')
    const [captcha, setCaptcha] = useState({ sessionId: '', image: '', loading: true, error: '' })
    const [showPassword, setShowPassword] = useState(false)
    const [showHelp, setShowHelp] = useState(false)
    const [acceptedTerms, setAcceptedTerms] = useState(true)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [failedAttempts, setFailedAttempts] = useState(0)

    useEffect(() => {
        setFailedAttempts(loadAttemptRecord(enrollmentNo))
    }, [enrollmentNo])

    const loadCaptcha = useCallback(async (focusAfter = false) => {
        setCaptcha((prev) => ({ ...prev, loading: true, error: '' }))
        setCaptchaInput('')
        try {
            const res = await fetch('/api/ipu/captcha', { cache: 'no-store', credentials: 'same-origin' })
            const data = await parseJsonSafe(res)
            const image = data.captchaImage || data.imageDataUrl
            if (!res.ok || !data.sessionId || !image) {
                throw new Error(data.error || 'Could not load captcha from examweb.ggsipu.ac.in.')
            }
            const cleanImage = await stripWhiteBg(image)
            setCaptcha({ sessionId: data.sessionId, image: cleanImage, loading: false, error: '' })
            if (focusAfter) requestAnimationFrame(() => captchaRef.current?.focus())
        } catch (err) {
            setCaptcha({
                sessionId: '',
                image: '',
                loading: false,
                error: err instanceof Error ? err.message : 'Unable to reach examweb.ggsipu.ac.in.',
            })
        }
    }, [])

    useEffect(() => {
        void loadCaptcha(false)
    }, [loadCaptcha])

    useEffect(() => {
        const onKey = (e) => {
            if (e.altKey && (e.key === 'r' || e.key === 'R')) {
                e.preventDefault()
                void loadCaptcha(true)
            }
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [loadCaptcha])

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')

        const username = enrollmentNo.trim()
        const code = captchaInput.trim()
        if (!/^[a-zA-Z0-9_-]{4,24}$/.test(username)) {
            return setError('Enter your valid GGSIPU enrollment number.')
        }
        if (!password.trim()) {
            return setError('Enter your GGSIPU portal password.')
        }
        if (!code || !captcha.sessionId) {
            return setError('Enter the captcha code shown in the image.')
        }
        if (!acceptedTerms) {
            return setError('Please agree to the Terms and Privacy Policy to continue.')
        }

        setLoading(true)
        try {
            const hashedPassword = await computeGgsipuPasswordHash(password, code)
            const res = await fetch('/api/ipu/fetch-result', {
                method: 'POST',
                credentials: 'same-origin',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sessionId: captcha.sessionId, username, hashedPassword, captcha: code }),
            })
            const data = await parseJsonSafe(res)

            if (!res.ok || !data.student) {
                if (data.errorCode === 'CAPTCHA_INVALID' || data.errorCode === 'SESSION_EXPIRED' || data.errorCode === 'PORTAL_REJECTED') {
                    setError(data.error || 'Wrong or expired captcha. Password attempts were not affected.')
                    void loadCaptcha(true)
                    return
                }
                if (data.errorCode === 'INVALID_CREDENTIALS' || data.errorCode === 'ACCOUNT_LOCKED') {
                    const prev = loadAttemptRecord(username)
                    const next = data.errorCode === 'ACCOUNT_LOCKED'
                        ? Math.max(MAX_PASSWORD_ATTEMPTS, Number(data.attemptCount) || 0, prev + 1)
                        : Math.max(Number(data.attemptCount) || 0, prev + 1)
                    saveAttemptRecord(username, next)
                    setFailedAttempts(next)
                    const left = Math.max(0, MAX_PASSWORD_ATTEMPTS - next)
                    setError(
                        next >= MAX_PASSWORD_ATTEMPTS
                            ? `Wrong password (${formatOrdinalAttempt(next)}/${MAX_PASSWORD_ATTEMPTS}) — Account may be temporarily locked.`
                            : `Wrong password (${formatOrdinalAttempt(next)}/${MAX_PASSWORD_ATTEMPTS}) — ${left} attempt${left === 1 ? '' : 's'} left before lock.`
                    )
                    void loadCaptcha(true)
                    return
                }
                throw new Error(data.error || 'Failed to fetch result from examweb.ggsipu.ac.in.')
            }

            saveAttemptRecord(username, 0)
            setFailedAttempts(0)

            let cloudEntry
            try {
                cloudEntry = await syncStudentToCloudLeaderboard(data.student)
            } catch {
                cloudEntry = buildCloudLeaderboardEntry(data.student)
            }

            saveSession({
                enrollmentNo: cloudEntry.enrollmentNo || username,
                student: {
                    ...cloudEntryToStudentObject(cloudEntry),
                    ...(data.student.gender ? { gender: data.student.gender } : {}),
                },
                loggedInAt: Date.now(),
            })
            navigate('/result')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Connection failed. Please try again.')
            void loadCaptcha(true)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className='w-full min-h-[calc(100vh-8rem)] flex flex-col gap-6 items-center justify-center relative p-4 bg-bg'>
            <div className='text-center max-w-2xl'>
                <h1 className='font-extrabold text-5xl sm:text-6xl md:text-7xl leading-none tracking-tighter font-dot text-transparent bg-linear-to-tr from-accent to-text bg-clip-text'>
                    One Click Away
                    <br />
                    From Your Result.
                </h1>
                <p className='text-xs md:text-sm text-muted-text mt-3'>
                    Live login to examweb.ggsipu.ac.in — hashed locally with SHA-256 and synced to Firestore.
                </p>
            </div>

            <form
                onSubmit={handleSubmit}
                className='w-full max-w-md flex flex-col gap-4 border bg-muted-bg p-5 sm:p-6 rounded-4xl border-border-20 backdrop-blur-3xl'
            >
                <div>
                    <h1 className='text-sm font-dot px-2 mb-1.5'>Enrollment Number</h1>
                    <div className='border border-border-20 rounded-2xl text-sm relative overflow-hidden backdrop-blur-2xl group bg-muted-bg'>
                        <input
                            className='outline-0 h-full w-full p-3 px-4 z-9 relative bg-transparent'
                            type='text'
                            inputMode='numeric'
                            autoComplete='username'
                            value={enrollmentNo}
                            onChange={(e) => setEnrollmentNo(e.target.value.replace(/\D/g, '').slice(0, 11))}
                            placeholder='11-digit enrollment number'
                        />
                        <div className='w-full aspect-square bg-accent/25 absolute -bottom-full rounded-full left-0 z-1 blur-[30px] group-focus-within:-bottom-1/2 transition-all duration-700 ease-in-out pointer-events-none' />
                    </div>
                </div>

                <div>
                    <div className='flex items-center relative justify-between mb-1.5'>
                        <h1 className='text-sm font-dot px-2'>Password</h1>
                        <button
                            type='button'
                            onClick={() => setShowHelp((prev) => !prev)}
                            className='relative flex items-center gap-1 cursor-pointer'
                        >
                            <i className='ph ph-info text-sm text-muted-text' />
                            <span className='text-xs tracking-tight text-muted-text hover:text-accent transition-colors'>
                                Password help
                            </span>
                        </button>

                        {showHelp && (
                            <div className='text-xs text-text absolute w-full z-50 bg-bg/95 backdrop-blur-xl rounded-2xl border py-3 px-4 border-border-20 bottom-7 left-0 shadow-xl'>
                                <ul className='list-disc pl-4 space-y-1'>
                                    <li>Default GGSIPU password is your <b>Father&apos;s Full Name</b> in <b>ALL CAPS</b> with spaces.</li>
                                    <li>Password is hashed with SHA-256 in your browser and never stored.</li>
                                    <li>3 wrong password attempts can temporarily lock your portal account.</li>
                                </ul>
                            </div>
                        )}
                    </div>

                    <div className='border border-border-20 pr-4 rounded-2xl text-sm relative overflow-hidden backdrop-blur-2xl group bg-muted-bg flex items-center'>
                        <input
                            className='outline-0 h-full w-full p-3 px-4 z-9 relative bg-transparent'
                            type={showPassword ? 'text' : 'password'}
                            autoComplete='current-password'
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder='Enter portal password'
                        />
                        <div className='w-full aspect-square bg-accent/25 absolute -bottom-full rounded-full left-0 z-1 blur-[30px] group-focus-within:-bottom-1/2 transition-all duration-700 ease-in-out pointer-events-none' />
                        <button
                            type='button'
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            onClick={() => setShowPassword((prev) => !prev)}
                            className='relative z-10 cursor-pointer text-muted-text hover:text-text'
                        >
                            <i className={`ph ${showPassword ? 'ph-eye' : 'ph-eye-closed'} text-lg`} />
                        </button>
                    </div>
                </div>

                <div>
                    <div className='flex items-center justify-between mb-1.5 px-2'>
                        <h1 className='text-sm font-dot'>Captcha</h1>
                        <span className='text-[11px] text-muted-text'>Alt+R</span>
                    </div>
                    <div className='flex items-center gap-2'>
                        <div className='gap-2 grid grid-cols-2 items-center flex-1'>
                            <div className='border border-border-20 rounded-2xl h-11 bg-bg flex items-center justify-center overflow-hidden px-1.5'>
                                {captcha.loading ? (
                                    <span className='text-xs text-muted-text'>Loading…</span>
                                ) : captcha.image ? (
                                    <img
                                        src={captcha.image}
                                        alt='GGSIPU login captcha'
                                        className='h-9 max-w-full object-contain select-none contrast-125 dark:brightness-150 dark:saturate-150 dark:drop-shadow-[0_0_1px_rgba(255,255,255,0.7)]'
                                    />
                                ) : (
                                    <span className='text-[11px] font-medium text-red-500'>Unavailable</span>
                                )}
                            </div>

                            <div className='border border-border-20 rounded-2xl text-sm relative overflow-hidden backdrop-blur-2xl group bg-muted-bg h-11'>
                                <input
                                    ref={captchaRef}
                                    className='outline-0 h-full w-full px-3 z-9 relative bg-transparent tracking-widest font-dot'
                                    type='text'
                                    autoComplete='off'
                                    value={captchaInput}
                                    onChange={(e) => setCaptchaInput(e.target.value)}
                                    placeholder='Code'
                                />
                                <div className='w-full aspect-square bg-accent/25 absolute -bottom-full rounded-full left-0 z-1 blur-[30px] group-focus-within:-bottom-1/2 transition-all duration-700 ease-in-out pointer-events-none' />
                            </div>
                        </div>

                        <button
                            type='button'
                            onClick={() => void loadCaptcha(true)}
                            disabled={captcha.loading}
                            aria-label='Refresh captcha'
                            className='border border-border-20 rounded-2xl text-lg relative overflow-hidden backdrop-blur-2xl group bg-muted-bg flex items-center justify-center w-11 h-11 shrink-0 cursor-pointer hover:border-accent disabled:opacity-50 transition-colors'
                        >
                            <i className={`ph ph-arrows-clockwise relative z-9 transition-transform duration-300 ${captcha.loading ? 'animate-spin' : 'group-hover:rotate-90'}`} />
                        </button>
                    </div>
                    {captcha.error && (
                        <p className='text-xs text-red-500 px-2 mt-1.5'>{captcha.error}</p>
                    )}
                </div>

                {error ? (
                    <p className='text-xs font-dot text-red-500 px-2'>{error}</p>
                ) : failedAttempts > 0 && enrollmentNo.length >= 6 ? (
                    <p className='text-xs font-dot text-amber-500 px-2'>
                        {failedAttempts}/{MAX_PASSWORD_ATTEMPTS} failed password attempts recorded for this enrollment.
                    </p>
                ) : (
                    <p className='text-xs font-dot text-accent px-2'>
                        Enter the live captcha from examweb.ggsipu.ac.in.
                    </p>
                )}

                <div className='flex flex-col gap-2.5'>
                    <label className='flex items-center gap-2 cursor-pointer select-none px-1 mt-1'>
                        <input
                            type='checkbox'
                            checked={acceptedTerms}
                            onChange={(e) => setAcceptedTerms(e.target.checked)}
                            className='peer sr-only'
                        />
                        <div className='w-4 h-4 rounded-sm border border-border-20 bg-muted-bg flex items-center justify-center peer-checked:bg-accent peer-checked:border-accent peer-checked:[&>svg]:opacity-100 transition-all duration-200 shrink-0'>
                            <svg className='w-2.5 h-2.5 text-white opacity-0 transition-opacity' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='3'>
                                <path d='m5 12 4 4L19 6' />
                            </svg>
                        </div>
                        <p className='text-xs'>
                            I agree to the{' '}
                            <Link to='/terms' className='text-accent/90 underline underline-offset-2'>Terms</Link>{' '}
                            and{' '}
                            <Link to='/privacy-policy' className='text-accent/90 underline underline-offset-2'>Privacy Policy</Link>
                        </p>
                    </label>

                    <button
                        type='submit'
                        disabled={loading || captcha.loading}
                        className='w-full border border-border-20 text-white rounded-full py-2.5 cursor-pointer active:scale-95 bg-accent hover:opacity-95 disabled:opacity-60 text-sm transition-all duration-200'
                    >
                        <span className='text-center text-lg font-dot font-bold'>
                            {loading ? 'Fetching Result…' : 'Sign In & Fetch Result'}
                        </span>
                    </button>

                    <Link
                        to='/leaderboard'
                        className='w-full text-center border border-border-20 text-text rounded-full py-2 bg-muted-bg hover:border-accent text-xs font-dot uppercase tracking-wider transition-all duration-200'
                    >
                        Browse Synced Leaderboard
                    </Link>
                </div>
            </form>
        </div>
    )
}
