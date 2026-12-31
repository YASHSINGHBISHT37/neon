import React, { useMemo, useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import StudentDrawer from '../components/leaderboard/StudentDrawer'
import AvatarModal from '../components/leaderboard/AvatarModal'
import CompareModal from '../components/leaderboard/CompareModal'
import {
    cloudEntryToLeaderboardRow,
    cloudEntryToStudentObject,
    getSavedSession,
    saveSession,
} from '../utils/academic'
import {
    LEADERBOARD_PAGE_SIZE,
    fetchLeaderboardPage,
    fetchStudentByEnrollment,
    readCachedLeaderboardEntries,
    updateCloudLeaderboardAvatar,
} from '../lib/firebase'

export default function Leaderboard() {
    const navigate = useNavigate()
    const currentEnrollmentNo = useMemo(() => getSavedSession()?.enrollmentNo || '', [])

    const [cloudEntries, setCloudEntries] = useState(() =>
        readCachedLeaderboardEntries().entries.slice(0, LEADERBOARD_PAGE_SIZE)
    )
    const [loading, setLoading] = useState(() => readCachedLeaderboardEntries().entries.length === 0)
    const [loadingMore, setLoadingMore] = useState(false)
    const [refreshing, setRefreshing] = useState(false)
    const [lookupLoading, setLookupLoading] = useState(false)
    const [lookupNote, setLookupNote] = useState('')
    const [error, setError] = useState('')
    const [savingAvatar, setSavingAvatar] = useState(false)
    const [cursor, setCursor] = useState(null)
    const [hasMore, setHasMore] = useState(false)
    const [totalCount, setTotalCount] = useState(null)
    const [knownColleges, setKnownColleges] = useState([])
    const [knownPrograms, setKnownPrograms] = useState([])

    const [searchQuery, setSearchQuery] = useState('')
    const [selectedCollege, setSelectedCollege] = useState('ALL')
    const [selectedProgram, setSelectedProgram] = useState('ALL')
    const [selectedSem, setSelectedSem] = useState('Overall')

    const [activeStudent, setActiveStudent] = useState(null)
    const [drawerSem, setDrawerSem] = useState('Overall')
    const [showAvatarPicker, setShowAvatarPicker] = useState(false)
    const [avatarTab, setAvatarTab] = useState('All')
    const [compareTarget, setCompareTarget] = useState(null)
    const [copied, setCopied] = useState(false)

    const [isDark, setIsDark] = useState(() =>
        document.documentElement.classList.contains('dark')
    )

    useEffect(() => {
        const observer = new MutationObserver(() => {
            setIsDark(document.documentElement.classList.contains('dark'))
        })
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['class'],
        })
        return () => observer.disconnect()
    }, [])

    const recordFilterOptions = useCallback((entries = []) => {
        setKnownColleges((prev) =>
            Array.from(new Set([...prev, ...entries.map((e) => e?.instituteShort || e?.instituteCode).filter(Boolean)])).sort()
        )
        setKnownPrograms((prev) =>
            Array.from(new Set([...prev, ...entries.map((e) => e?.programName || e?.programCode).filter(Boolean)])).sort()
        )
    }, [])

    const loadLeaderboard = useCallback(async ({ force = false, college = selectedCollege, program = selectedProgram, append = false } = {}) => {
        setError('')
        setLookupNote('')
        if (append) setLoadingMore(true)
        else if (force) setRefreshing(true)
        else setLoading(true)

        try {
            const page = await fetchLeaderboardPage({
                pageSize: LEADERBOARD_PAGE_SIZE,
                cursor: append ? cursor : null,
                college,
                program,
                force,
            })
            const rows = Array.isArray(page?.entries) ? page.entries : []
            recordFilterOptions(rows)
            setCloudEntries((prev) => {
                if (!append) return rows
                const seen = new Set(prev.map((e) => e.enrollmentNo))
                return [...prev, ...rows.filter((e) => !seen.has(e.enrollmentNo))]
            })
            setCursor(page?.cursor || null)
            setHasMore(Boolean(page?.hasMore))
            if (!append && typeof page?.totalCount === 'number') setTotalCount(page.totalCount)
        } catch {
            setError('Could not load leaderboard from Firestore. Please check your connection and retry.')
        } finally {
            setLoading(false)
            setRefreshing(false)
            setLoadingMore(false)
        }
    }, [cursor, recordFilterOptions, selectedCollege, selectedProgram])

    useEffect(() => {
        void loadLeaderboard({ force: false, college: selectedCollege, program: selectedProgram, append: false })
        // Re-fetch page 1 whenever server-side filters change
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedCollege, selectedProgram])

    const handleDirectLookup = async (e) => {
        if (e) e.preventDefault()
        const clean = searchQuery.trim()
        if (!/^[a-zA-Z0-9_-]{6,20}$/.test(clean) || lookupLoading) return
        if (cloudEntries.some((entry) => entry.enrollmentNo.toLowerCase() === clean.toLowerCase())) {
            setLookupNote('')
            return
        }
        setLookupLoading(true)
        setLookupNote('')
        try {
            const found = await fetchStudentByEnrollment(clean)
            if (!found) {
                setLookupNote(`No Firestore record found for ${clean}.`)
                return
            }
            recordFilterOptions([found])
            setCloudEntries((prev) =>
                prev.some((item) => item.enrollmentNo === found.enrollmentNo) ? prev : [found, ...prev]
            )
            setLookupNote(`Found ${found.displayName || found.enrollmentNo} (1 read).`)
        } catch {
            setLookupNote('Could not look up that enrollment number right now.')
        } finally {
            setLookupLoading(false)
        }
    }

    useEffect(() => {
        const onKeyDown = (e) => {
            if (e.key === 'Escape') {
                if (showAvatarPicker) setShowAvatarPicker(false)
                else if (compareTarget) setCompareTarget(null)
                else if (activeStudent) setActiveStudent(null)
            }
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    }, [showAvatarPicker, compareTarget, activeStudent])

    const baseEntries = useMemo(
        () => cloudEntries.map((entry) => cloudEntryToLeaderboardRow(entry, currentEnrollmentNo)),
        [cloudEntries, currentEnrollmentNo],
    )

    const semesters = useMemo(() => {
        const set = new Set()
        for (const entry of baseEntries) {
            for (const key of Object.keys(entry.semScores || {})) {
                const n = Number(key)
                if (Number.isFinite(n) && n > 0) set.add(n)
            }
        }
        return Array.from(set).sort((a, b) => a - b)
    }, [baseEntries])

    const colleges = useMemo(
        () =>
            Array.from(
                new Set([
                    ...knownColleges,
                    ...baseEntries.map((e) => e.college),
                    ...(selectedCollege !== 'ALL' ? [selectedCollege] : []),
                ])
            ).sort(),
        [knownColleges, baseEntries, selectedCollege],
    )

    const programs = useMemo(
        () =>
            Array.from(
                new Set([
                    ...knownPrograms,
                    ...baseEntries.map((e) => e.program),
                    ...(selectedProgram !== 'ALL' ? [selectedProgram] : []),
                ])
            ).sort(),
        [knownPrograms, baseEntries, selectedProgram],
    )

    const semOptions = useMemo(
        () => ['Overall', ...semesters.map((s) => `Sem ${s}`)],
        [semesters],
    )

    const getMetricValue = (entry, semLabel) => {
        if (semLabel === 'Overall') return entry.cgpa
        const semNum = Number(semLabel.replace('Sem ', ''))
        return entry.semScores[semNum] ?? entry.cgpa
    }

    const rankedEntries = useMemo(() => {
        const q = searchQuery.trim().toLowerCase()
        const filtered = baseEntries.filter((entry) => {
            if (selectedCollege !== 'ALL' && entry.college !== selectedCollege) return false
            if (selectedProgram !== 'ALL' && entry.program !== selectedProgram) return false
            if (
                q &&
                !entry.name.toLowerCase().includes(q) &&
                !entry.enrollmentNo.toLowerCase().includes(q) &&
                !entry.college.toLowerCase().includes(q) &&
                !entry.collegeName.toLowerCase().includes(q) &&
                !entry.program.toLowerCase().includes(q)
            ) {
                return false
            }
            return true
        })

        return filtered
            .map((entry) => ({
                ...entry,
                displayScore: getMetricValue(entry, selectedSem),
            }))
            .sort((a, b) => b.displayScore - a.displayScore)
            .map((entry, idx) => ({ ...entry, rank: idx + 1 }))
    }, [baseEntries, searchQuery, selectedCollege, selectedProgram, selectedSem])

    const top3 = rankedEntries.slice(0, 3)

    const currentUser = useMemo(
        () => baseEntries.find((e) => e.isCurrentUser) || rankedEntries[0] || null,
        [baseEntries, rankedEntries],
    )

    const handleReset = () => {
        setSearchQuery('')
        setLookupNote('')
        setSelectedCollege('ALL')
        setSelectedProgram('ALL')
        setSelectedSem('Overall')
    }

    const handleSelectStudent = (student) => {
        setActiveStudent(student)
        setDrawerSem(selectedSem)
        setCopied(false)
    }

    const handleOpenFullResult = (student) => {
        const studentObj = cloudEntryToStudentObject(student.rawEntry)
        if (!studentObj) return
        saveSession({
            enrollmentNo: student.enrollmentNo,
            student: studentObj,
            loggedInAt: Date.now(),
        })
        setActiveStudent(null)
        navigate('/result')
    }

    const handlePickAvatar = async (avatar) => {
        if (!activeStudent || savingAvatar) return
        setSavingAvatar(true)
        const targetEnrollment = activeStudent.enrollmentNo
        try {
            await updateCloudLeaderboardAvatar(targetEnrollment, avatar.id)
            setCloudEntries((prev) =>
                prev.map((entry) =>
                    entry.enrollmentNo === targetEnrollment
                        ? { ...entry, avatarId: avatar.id, avatarCustom: true }
                        : entry,
                ),
            )
            setActiveStudent((prev) =>
                prev ? { ...prev, avatarId: avatar.id, image: avatar.src } : prev,
            )
            setShowAvatarPicker(false)
        } catch {
            setError('Could not save avatar to Firestore. Please try again.')
        } finally {
            setSavingAvatar(false)
        }
    }

    const handleShareStudent = async (student) => {
        const text = `Rank #${student.rank}: ${student.name} (${student.college} · ${student.program}) — ${student.cgpa.toFixed(2)} CGPA`
        try {
            await navigator.clipboard.writeText(text)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        } catch {
            setCopied(false)
        }
    }

    const comparePeer = useMemo(() => {
        if (!compareTarget) return null
        if (currentUser && compareTarget.enrollmentNo !== currentUser.enrollmentNo) {
            return currentUser
        }
        return rankedEntries.find((e) => e.enrollmentNo !== compareTarget.enrollmentNo) || null
    }, [compareTarget, currentUser, rankedEntries])

    const accent = isDark ? '#1447E6' : '#FE330A'

    return (
        <div className='px-4 pb-8 w-full max-w-7xl mx-auto bg-bg relative'>
            {/* Heading */}
            <div className='flex flex-col sm:flex-row sm:items-end justify-between gap-4'>
                <div>
                    <h1 className='font-bold text-5xl sm:text-6xl md:text-8xl tracking-tighter leading-none'>
                        Rank Leaderboard
                    </h1>
                    <p className='text-xs md:text-sm tracking-tight mt-3 leading-5 text-muted-text max-w-2xl'>
                        Live cohort rankings from Firebase Firestore. Click any student to open their full result, change avatar, or compare side-by-side.
                    </p>
                </div>

                <button
                    type="button"
                    disabled={refreshing}
                    onClick={() => void loadLeaderboard({ force: true })}
                    className='border border-border-20 rounded-full px-4 py-2 bg-muted-bg text-xs font-dot uppercase tracking-wide flex items-center gap-2 hover:border-accent transition-colors cursor-pointer shrink-0 disabled:opacity-60'
                >
                    <i className={`ph ph-arrows-clockwise text-sm ${refreshing ? 'animate-spin' : ''}`}></i>
                    <span>{refreshing ? 'Syncing…' : 'Refresh'}</span>
                </button>
            </div>

            {error && (
                <div className='mt-4 border border-red-500/40 bg-red-500/10 rounded-2xl p-3 flex items-center justify-between gap-3 text-xs font-dot text-red-500'>
                    <span>{error}</span>
                    <button
                        type="button"
                        onClick={() => void loadLeaderboard({ force: true })}
                        className='underline cursor-pointer shrink-0'
                    >
                        Retry
                    </button>
                </div>
            )}

            <div className='w-full flex items-center justify-center flex-col'>
                {/* Loading State */}
                {loading && baseEntries.length === 0 ? (
                    <div className='w-full mt-10 space-y-3'>
                        {Array.from({ length: 6 }).map((_, idx) => (
                            <div
                                key={idx}
                                className='h-20 rounded-3xl border border-border-10 bg-muted-bg animate-pulse'
                            />
                        ))}
                    </div>
                ) : (
                    <>
                        {/* Podium */}
                        {top3.length > 0 && (
                            <div className='flex flex-col mt-8 md:mt-14 items-center justify-center mb-10 w-full max-w-5xl'>
                                <div className={`grid gap-2 md:gap-4 w-full ${top3.length === 1 ? 'grid-cols-1 max-w-xs' : top3.length === 2 ? 'grid-cols-2 max-w-2xl' : 'grid-cols-3'}`}>
                                    {top3.map((item) => (
                                        <button
                                            key={item.enrollmentNo}
                                            type="button"
                                            onClick={() => handleSelectStudent(item)}
                                            className='flex flex-col items-center cursor-pointer group'
                                        >
                                            <div className='relative flex items-end justify-center w-full h-36 sm:h-48 md:h-60'>
                                                <span className='text-[96px] sm:text-[130px] md:text-[190px] leading-none font-bold text-transparent bg-linear-to-br from-accent to-bg bg-clip-text select-none'>
                                                    {item.rank}
                                                </span>
                                                <img
                                                    src={item.image}
                                                    alt={item.name}
                                                    decoding='async'
                                                    className='w-20 sm:w-28 md:w-40 object-contain absolute bottom-1 group-hover:scale-105 transition-transform duration-300 [image-rendering:pixelated]'
                                                />
                                            </div>
                                            <div className='rounded-2xl border border-border-10 w-full p-2.5 sm:p-3 bg-muted-bg group-hover:border-accent transition-colors text-center'>
                                                <h1 className='text-sm sm:text-lg md:text-2xl font-bold font-dot tracking-tight leading-5 uppercase truncate'>
                                                    {item.name}
                                                </h1>
                                                <h1 className='text-lg sm:text-2xl font-bold tracking-tight font-dot text-accent mt-0.5'>
                                                    {item.displayScore.toFixed(2)}
                                                </h1>
                                                <p className='text-muted-text text-[10px] sm:text-xs font-dot uppercase'>
                                                    {selectedSem === 'Overall' ? 'CGPA' : `${selectedSem} SGPA`}
                                                </p>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Filters */}
                        <div className='border w-full p-4 rounded-4xl mb-4 border-border-20 bg-muted-bg mt-4'>
                            <div className='flex flex-col sm:flex-row items-stretch sm:items-center gap-2 md:gap-4 mb-3 w-full'>
                                <form onSubmit={handleDirectLookup} className='border rounded-full border-border-10 h-10 flex items-center flex-1 px-3 bg-bg/60 gap-2'>
                                    <i className="ph ph-magnifying-glass text-lg text-muted-text"></i>
                                    <input
                                        className='outline-0 text-xs sm:text-sm w-full bg-transparent'
                                        type="text"
                                        value={searchQuery}
                                        onChange={(e) => {
                                            setSearchQuery(e.target.value)
                                            if (lookupNote) setLookupNote('')
                                        }}
                                        placeholder='Search loaded or type enrollment + Enter…'
                                    />
                                    {/^[a-zA-Z0-9_-]{6,20}$/.test(searchQuery.trim()) && (
                                        <button
                                            type="submit"
                                            disabled={lookupLoading}
                                            className='text-[11px] font-dot uppercase px-2.5 py-1 rounded-full bg-accent text-white cursor-pointer shrink-0 disabled:opacity-60'
                                        >
                                            {lookupLoading ? '…' : 'Find'}
                                        </button>
                                    )}
                                    {searchQuery && (
                                        <button
                                            type="button"
                                            aria-label="Clear search"
                                            onClick={() => {
                                                setSearchQuery('')
                                                setLookupNote('')
                                            }}
                                            className='text-muted-text hover:text-text cursor-pointer'
                                        >
                                            <i className="ph ph-x text-sm"></i>
                                        </button>
                                    )}
                                </form>

                                <div className='border rounded-full border-border-10 h-10 flex items-center justify-center px-4 bg-bg/60 gap-2 shrink-0'>
                                    <h1 className='text-xs md:text-sm font-dot uppercase tracking-wide whitespace-nowrap text-muted-text'>Students</h1>
                                    <h1 className='text-xs md:text-sm uppercase font-dot font-black whitespace-nowrap'>
                                        {totalCount != null && !searchQuery.trim()
                                            ? `${rankedEntries.length} / ${totalCount}`
                                            : rankedEntries.length}
                                    </h1>
                                </div>
                            </div>
                            {lookupNote && (
                                <p className='text-xs font-dot text-accent px-2 mb-2'>{lookupNote}</p>
                            )}

                            <div className='grid grid-cols-1 sm:grid-cols-2 gap-2 md:gap-4 mb-3 w-full'>
                                <div className='border rounded-2xl border-border-10 h-10 flex items-center px-3 bg-bg/60'>
                                    <i className="ph ph-building-apartment mr-2 text-lg text-muted-text"></i>
                                    <select
                                        value={selectedCollege}
                                        onChange={(e) => setSelectedCollege(e.target.value)}
                                        className='w-full text-xs sm:text-sm outline-0 bg-transparent text-text cursor-pointer'
                                    >
                                        <option value="ALL">All Colleges</option>
                                        {colleges.map((c) => (
                                            <option key={c} value={c}>{c}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className='border rounded-2xl border-border-10 h-10 flex items-center px-3 bg-bg/60'>
                                    <i className="ph ph-book-open mr-2 text-lg text-muted-text"></i>
                                    <select
                                        value={selectedProgram}
                                        onChange={(e) => setSelectedProgram(e.target.value)}
                                        className='w-full text-xs sm:text-sm outline-0 bg-transparent text-text cursor-pointer'
                                    >
                                        <option value="ALL">All Programmes</option>
                                        {programs.map((prog) => (
                                            <option key={prog} value={prog}>{prog}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className='flex items-center justify-between gap-3 flex-wrap'>
                                <div className='flex gap-2 flex-wrap'>
                                    {semOptions.map((item) => (
                                        <button
                                            key={item}
                                            type="button"
                                            onClick={() => setSelectedSem(item)}
                                            className={`relative overflow-hidden w-fit py-1 px-3 rounded-xl cursor-pointer transition-all ease-in-out duration-200 hover:scale-105 ${
                                                selectedSem === item
                                                    ? 'bg-accent border border-accent text-white'
                                                    : 'bg-bg/60 border-border-10 border text-text'
                                            }`}
                                        >
                                            <span className='text-xs md:text-sm font-dot uppercase tracking-wide whitespace-nowrap'>
                                                {item}
                                            </span>
                                        </button>
                                    ))}
                                </div>

                                <button
                                    type="button"
                                    onClick={handleReset}
                                    className='text-xs font-dot uppercase tracking-wide px-3 py-1.5 rounded-xl border border-border-10 bg-bg/60 text-muted-text hover:text-accent hover:border-accent transition-colors cursor-pointer'
                                >
                                    Reset
                                </button>
                            </div>
                        </div>

                        {/* Rows */}
                        <div className='flex flex-col gap-2 w-full'>
                            {rankedEntries.length === 0 ? (
                                <div className='border border-border-10 rounded-3xl p-10 text-center bg-muted-bg'>
                                    <p className='font-dot text-lg'>
                                        {baseEntries.length === 0
                                            ? 'No student entries in Firestore yet.'
                                            : 'No matching students found.'}
                                    </p>
                                    {baseEntries.length > 0 && (
                                        <button
                                            type="button"
                                            onClick={handleReset}
                                            className='mt-3 text-xs font-dot uppercase px-4 py-1.5 rounded-full bg-accent text-white cursor-pointer'
                                        >
                                            Reset Filters
                                        </button>
                                    )}
                                </div>
                            ) : (
                                rankedEntries.map((student) => (
                                    <button
                                        key={student.enrollmentNo}
                                        type="button"
                                        onClick={() => handleSelectStudent(student)}
                                        className={`border rounded-3xl w-full p-3 px-4 transition-all ease-in-out duration-200 cursor-pointer flex items-center justify-between text-left hover:border-accent ${
                                            student.isCurrentUser
                                                ? 'border-accent bg-accent/5'
                                                : 'border-border-20 bg-muted-bg'
                                        }`}
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="w-10 h-10 shrink-0 hidden sm:flex rounded-full border border-border-20 bg-bg items-center justify-center">
                                                <span className="text-lg font-dot font-bold">{student.rank}</span>
                                            </div>

                                            <div className="w-12 h-12 shrink-0 flex items-center justify-center overflow-hidden">
                                                <img src={student.image} alt={student.name} loading="lazy" decoding="async" className="w-full h-full object-contain [image-rendering:pixelated]" />
                                            </div>

                                            <div className="flex-1 min-w-0 overflow-hidden">
                                                <div className='flex items-center gap-1.5 flex-wrap'>
                                                    <span className="text-xs font-dot text-muted-text sm:hidden">#{student.rank}</span>
                                                    {student.isCurrentUser && (
                                                        <span className="text-[10px] font-dot text-white tracking-widest rounded-lg bg-accent px-1.5 py-0.5 leading-none">
                                                            YOU
                                                        </span>
                                                    )}
                                                </div>
                                                <h1 className="text-lg sm:text-2xl font-dot font-bold uppercase tracking-tight truncate">
                                                    {student.name}
                                                </h1>
                                                <p className="text-xs font-dot text-muted-text">
                                                    {student.college} | {student.program} | {student.enrollmentNo}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="text-right whitespace-nowrap pl-3">
                                            <h1 className="text-2xl sm:text-3xl font-dot font-bold text-accent">
                                                {student.displayScore.toFixed(2)}
                                            </h1>
                                            <p className="text-[10px] sm:text-xs font-dot text-muted-text uppercase">
                                                {selectedSem === 'Overall' ? 'CGPA' : 'SGPA'}
                                            </p>
                                        </div>
                                    </button>
                                ))
                            )}
                        </div>

                        {hasMore && !searchQuery.trim() && (
                            <button
                                type="button"
                                disabled={loadingMore}
                                onClick={() => void loadLeaderboard({ append: true })}
                                className='mt-5 border border-border-20 rounded-full px-6 py-2.5 bg-muted-bg hover:border-accent hover:text-accent text-xs sm:text-sm font-dot uppercase tracking-wide transition-colors cursor-pointer disabled:opacity-60'
                            >
                                {loadingMore
                                    ? 'Loading next 25…'
                                    : `Load More (${LEADERBOARD_PAGE_SIZE})`}
                            </button>
                        )}
                    </>
                )}
            </div>

            <StudentDrawer
                student={activeStudent}
                drawerSem={drawerSem}
                setDrawerSem={setDrawerSem}
                semOptions={semOptions}
                getMetricValue={getMetricValue}
                canCompare={rankedEntries.length >= 2}
                copied={copied}
                onClose={() => setActiveStudent(null)}
                onOpenAvatarPicker={() => setShowAvatarPicker(true)}
                onOpenFullResult={handleOpenFullResult}
                onCompare={(s) => setCompareTarget(s)}
                onShare={handleShareStudent}
            />

            {showAvatarPicker && (
                <AvatarModal
                    student={activeStudent}
                    avatarTab={avatarTab}
                    setAvatarTab={setAvatarTab}
                    saving={savingAvatar}
                    onClose={() => setShowAvatarPicker(false)}
                    onPickAvatar={(avatar) => void handlePickAvatar(avatar)}
                />
            )}

            <CompareModal
                target={compareTarget}
                peer={comparePeer}
                semesters={semesters}
                isDark={isDark}
                accent={accent}
                onClose={() => setCompareTarget(null)}
            />
        </div>
    )
}
