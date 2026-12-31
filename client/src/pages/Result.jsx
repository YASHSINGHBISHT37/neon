import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AnimatedNumber from '../components/animations/AnimatedNumber'
import OverAllGD from '../components/ipu-result/analysis/OverAllGD'
import GradeDistribution from '../components/ipu-result/analysis/GradeDistribution'
import MyBar from '../components/ipu-result/analysis/MyBar'
import {
    clearSession,
    computeOverallStats,
    getActiveStudent,
    isPracticalSubject,
    isReappearSubject,
} from '../utils/academic'

export default function Result() {
    const navigate = useNavigate()
    const student = useMemo(() => getActiveStudent(), [])
    const [select, setSelect] = useState('Overall')
    const [btn, setBtn] = useState('All')
    const [copied, setCopied] = useState(false)

    const overall = useMemo(
        () => computeOverallStats(student || { semesters: [] }),
        [student],
    )

    const semOptions = useMemo(
        () => ['Overall', ...overall.semesterSummaries.map((s) => s.label)],
        [overall.semesterSummaries],
    )

    const activeSummary = useMemo(() => {
        if (select === 'Overall') return overall
        return overall.semesterSummaries.find((s) => s.label === select) || overall
    }, [select, overall])

    const activeSubjects = useMemo(() => {
        if (!student) return []
        if (select === 'Overall') return overall.allSubjects
        const semObj = student.semesters.find((s) => `Sem ${s.semester}` === select)
        return (semObj?.subjects || []).map((s) => ({ ...s, semester: semObj.semester }))
    }, [select, overall.allSubjects, student])

    const filteredSubjects = useMemo(() => {
        if (btn === 'All') return activeSubjects
        if (btn === 'Theory') return activeSubjects.filter((s) => !isPracticalSubject(s))
        if (btn === 'Practical') return activeSubjects.filter((s) => isPracticalSubject(s))
        if (btn === 'Reappear') return activeSubjects.filter((s) => isReappearSubject(s))
        return activeSubjects
    }, [activeSubjects, btn])

    if (!student) {
        return (
            <div className='w-full min-h-[calc(100vh-10rem)] max-w-2xl mx-auto p-6 flex flex-col items-center justify-center text-center gap-5 bg-bg'>
                <h1 className='text-4xl sm:text-5xl font-dot font-bold tracking-tight'>
                    No Result Loaded Yet
                </h1>
                <p className='text-sm text-muted-text max-w-md'>
                    Sign in with your real GGSIPU credentials or pick a student from the live Firestore leaderboard to view detailed analytics.
                </p>
                <div className='flex flex-wrap items-center justify-center gap-3'>
                    <button
                        type='button'
                        onClick={() => navigate('/')}
                        className='rounded-full px-6 py-2.5 bg-accent text-white font-dot text-sm cursor-pointer hover:opacity-90 transition-opacity'
                    >
                        Fetch My Result
                    </button>
                    <button
                        type='button'
                        onClick={() => navigate('/leaderboard')}
                        className='rounded-full px-6 py-2.5 border border-border-20 bg-muted-bg font-dot text-sm cursor-pointer hover:border-accent transition-colors'
                    >
                        Browse Leaderboard
                    </button>
                </div>
            </div>
        )
    }

    const details = [
        { label: "Enrollment No.", value: student.enrollmentNo ?? "—" },
        { label: "Year of admission", value: student.yearOfAdmission ?? "—" },
        { label: "Gender", value: student.gender || "—" },
        { label: "Institute", value: student.institute ?? "—", code: student.instituteCode || '—' },
        { label: "Program", value: student.program ?? "—", code: student.programCode || '—' },
    ]

    const displayGpa = select === 'Overall' ? overall.cgpa : activeSummary.sgpa
    const gpaLabel = select === 'Overall' ? 'Cumulative GPA' : `${select} SGPA`

    const semMarks = [
        {
            label: "marks",
            value: activeSummary.totalMarks,
            outOf: `/${activeSummary.maxMarks}`,
            subHead: select === 'Overall' ? "Total Marks Across All Semesters" : `Total Marks in ${select}`,
        },
        {
            label: select === 'Overall' ? "cgpa" : "sgpa",
            value: displayGpa.toFixed(2),
            subHead: select === 'Overall' ? "Cumulative Grade Point Average" : "Semester Grade Point Average",
        },
        {
            label: "percentage",
            value: activeSummary.percentage.toFixed(2),
            outOf: '%',
            subHead: "Percentage of Marks Obtained",
        },
        {
            label: "total credits",
            value: activeSummary.totalCredits,
            subHead: select === 'Overall' ? "Cumulative Credits Earned" : "Total Credits for the Semester",
        },
    ]

    const handleLogout = () => {
        clearSession()
        navigate('/')
    }

    const handleShare = async () => {
        const text = `${student.name} (${student.enrollmentNo}) — ${select}: ${displayGpa.toFixed(2)} GPA, ${activeSummary.percentage.toFixed(2)}% (${activeSummary.totalMarks}/${activeSummary.maxMarks})`
        try {
            await navigator.clipboard.writeText(text)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        } catch {
            setCopied(false)
        }
    }

    return (
        <div className='w-full max-w-7xl mx-auto p-4 pb-8 flex flex-col gap-6 bg-bg'>
            {/* Action Bar */}
            <div className='w-full flex items-center justify-between gap-2 tracking-tight text-xs md:text-sm relative print:hidden'>
                <button
                    type="button"
                    onClick={handleLogout}
                    className='flex items-center gap-2 border backdrop-blur overflow-hidden border-border-20 group rounded-xl bg-muted-bg p-1.5 px-3 pr-4 cursor-pointer relative hover:scale-105 transition-all ease-in-out duration-250'
                >
                    <i className="ph ph-arrow-left text-sm relative z-10"></i>
                    <span className='relative z-10 font-dot'>Logout</span>
                    <div className="w-full aspect-square bg-accent/30 absolute -bottom-full rounded-full left-0 blur-[16px] group-hover:-bottom-1/2 transition-all duration-350 ease-in-out pointer-events-none"></div>
                </button>

                <button
                    type="button"
                    onClick={() => window.print()}
                    className='flex items-center gap-1.5 border backdrop-blur overflow-hidden border-border-20 group rounded-xl bg-muted-bg p-1.5 px-3 cursor-pointer relative hover:scale-105 transition-all ease-in-out duration-250'
                >
                    <i className="ph ph-download-simple text-sm relative z-10"></i>
                    <span className='relative z-10 font-dot'>Export PDF</span>
                    <div className="w-full aspect-square bg-accent/30 absolute -bottom-full rounded-full left-0 blur-[16px] group-hover:-bottom-1/2 transition-all duration-350 ease-in-out pointer-events-none"></div>
                </button>
            </div>

            {/* Header */}
            <div className='flex flex-col gap-1.5'>
                <p className="tracking-tighter text-xs text-muted-text font-dot">
                    Live record from GGSIPU portal &amp; Firebase Firestore
                </p>

                <h1 className='text-4xl sm:text-5xl md:text-7xl font-dot font-bold tracking-tight uppercase'>
                    {student.name}
                </h1>

                <div className='flex items-center gap-2 flex-wrap mt-1 print:hidden'>
                    <button
                        type="button"
                        onClick={() => navigate('/leaderboard')}
                        className='border cursor-pointer text-xs bg-muted-bg py-1 px-2.5 border-border-10 dark:border-border-20 rounded-lg flex items-center gap-1.5 hover:border-accent transition-colors'
                    >
                        <i className='ph ph-git-diff'></i>
                        <span>Compare</span>
                    </button>

                    <button
                        type="button"
                        onClick={handleShare}
                        className='border cursor-pointer text-xs bg-muted-bg py-1 px-2.5 border-border-10 dark:border-border-20 rounded-lg flex items-center gap-1.5 hover:border-accent transition-colors'
                    >
                        <i className={`ph ${copied ? 'ph-check text-accent' : 'ph-share-network'}`}></i>
                        <span>{copied ? 'Copied!' : 'Share'}</span>
                    </button>
                </div>
            </div>

            {/* Details */}
            <div className='w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)_minmax(0,0.6fr)_minmax(0,1.4fr)_minmax(0,1.4fr)] gap-4 border border-border-10 rounded-3xl p-4 bg-muted-bg'>
                {details.map((item) => (
                    <div key={item.label} className='flex flex-col gap-0.5'>
                        <div className='flex items-center gap-2'>
                            <h1 className='text-xs font-dot text-muted-text uppercase'>{item.label}</h1>
                            {item.code && (
                                <span className='text-[10px] rounded-full border-accent/40 font-bold bg-bg text-accent tracking-wider font-dot uppercase border px-2 py-0.5'>
                                    {item.code}
                                </span>
                            )}
                        </div>
                        <span className='text-sm leading-4 tracking-tight uppercase font-medium'>
                            {item.value}
                        </span>
                    </div>
                ))}
            </div>

            {/* Big GPA */}
            <div className='flex mt-2 flex-col items-center justify-center'>
                <h1 className='text-xl md:text-2xl font-dot pb-2'>{gpaLabel}</h1>
                <h1 className="text-7xl sm:text-8xl md:text-9xl font-bold font-dot tracking-tight bg-linear-to-tr from-accent via-accent/90 to-text bg-clip-text text-transparent">
                    <AnimatedNumber duration={900}>{displayGpa}</AnimatedNumber>
                </h1>
                <h1 className='text-sm md:text-lg font-dot text-muted-text tracking-tighter'>Out of 10.00</h1>
            </div>

            {/* Sem Select */}
            <div className='flex gap-2 flex-wrap justify-center'>
                {semOptions.map((item) => (
                    <button
                        key={item}
                        type="button"
                        onClick={() => setSelect(item)}
                        className={`relative overflow-hidden w-fit group py-1.5 px-3 rounded-xl cursor-pointer transition-all ease-in-out duration-200 hover:scale-105 ${
                            select === item
                                ? 'bg-accent border border-accent text-white'
                                : 'bg-muted-bg dark:border-border-20 border-border-10 border text-text'
                        }`}
                    >
                        <span className='text-xs md:text-sm font-dot uppercase tracking-wide whitespace-nowrap relative z-10'>
                            {item}
                        </span>
                    </button>
                ))}
            </div>

            {/* KPI Cards */}
            <div className='grid grid-cols-2 lg:grid-cols-4 gap-3 relative'>
                {semMarks.map((item) => (
                    <div
                        key={item.label}
                        className="w-full group flex flex-col p-4 justify-center gap-1 items-center border border-border-10 dark:border-border-20 rounded-3xl backdrop-blur-xs bg-muted-bg overflow-hidden text-center"
                    >
                        <p className="text-xs uppercase pb-1 font-bold text-muted-text">{item.label}</p>
                        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight uppercase font-dot text-accent">
                            {item.value}
                            {item.outOf && (
                                <span className='text-xs md:text-base text-muted-text font-normal tracking-normal'>
                                    {item.outOf}
                                </span>
                            )}
                        </h1>
                        <p className="text-[11px] text-muted-text md:text-xs pt-1 leading-4">{item.subHead}</p>
                    </div>
                ))}
            </div>

            {/* Charts Grid */}
            <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
                <OverAllGD semesterSummaries={overall.semesterSummaries} />
                <MyBar subjects={activeSubjects} />
            </div>

            <GradeDistribution subjects={activeSubjects} />

            {/* Detailed Subject Table */}
            <div className='w-full'>
                <div className='mb-4 flex flex-wrap items-end justify-between gap-3'>
                    <div>
                        <h1 className='font-bold font-dot tracking-tight text-3xl capitalize'>
                            {select === 'Overall' ? 'All Semesters' : select} Detailed Results
                        </h1>
                        <p className='text-xs md:text-sm text-muted-text'>
                            Showing {filteredSubjects.length} of {activeSubjects.length} subjects
                        </p>
                    </div>

                    <div className='border border-border-20 p-1 rounded-full bg-muted-bg flex w-fit items-center gap-1 flex-wrap'>
                        {['All', 'Theory', 'Practical', 'Reappear'].map((item) => (
                            <button
                                key={item}
                                type="button"
                                onClick={() => setBtn(item)}
                                className={`px-3 py-1 rounded-full text-xs font-dot transition-all cursor-pointer ${
                                    btn === item
                                        ? 'bg-accent text-white'
                                        : 'text-muted-text hover:text-text'
                                }`}
                            >
                                {item}
                            </button>
                        ))}
                    </div>
                </div>

                <div className='overflow-x-auto rounded-3xl border border-border-10 bg-muted-bg'>
                    <table className='w-full text-left border-collapse min-w-[600px]'>
                        <thead>
                            <tr className='border-b border-border-10 text-xs font-dot text-muted-text uppercase'>
                                <th className='py-3 px-4'>Subject</th>
                                <th className='py-3 px-2 text-center'>Sem</th>
                                <th className='py-3 px-2 text-center'>Cre</th>
                                <th className='py-3 px-2 text-center'>Int</th>
                                <th className='py-3 px-2 text-center'>Ext</th>
                                <th className='py-3 px-2 text-center'>Tot</th>
                                <th className='py-3 px-4 text-center'>Grade</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredSubjects.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className='py-8 text-center text-sm text-muted-text font-dot'>
                                        No subjects found for &ldquo;{btn}&rdquo; filter.
                                    </td>
                                </tr>
                            ) : (
                                filteredSubjects.map((item, index) => (
                                    <tr
                                        key={`${item.semester}-${item.code}-${index}`}
                                        className='border-b last:border-b-0 border-border-10/70 hover:bg-black/5 dark:hover:bg-white/5 transition-colors text-xs'
                                    >
                                        <td className='py-3 px-4'>
                                            <div className='flex flex-col items-start gap-1'>
                                                <span className='border border-border-20 rounded-md bg-bg px-1.5 py-0.5 text-[10px] font-dot text-muted-text'>
                                                    {item.code}
                                                </span>
                                                <span className='tracking-tight font-bold text-text'>{item.name}</span>
                                            </div>
                                        </td>
                                        <td className='py-3 px-2 text-center text-muted-text font-dot'>
                                            {item.semester}
                                        </td>
                                        <td className='py-3 px-2 text-center text-muted-text'>{item.credits}</td>
                                        <td className='py-3 px-2 text-center text-muted-text'>{item.internal ?? '-'}</td>
                                        <td className='py-3 px-2 text-center text-muted-text'>{item.external}</td>
                                        <td className='py-3 px-2 text-center font-bold'>
                                            {item.total}
                                        </td>
                                        <td className='py-3 px-4 text-center'>
                                            <span
                                                className={`inline-flex px-2 py-0.5 rounded-full font-bold font-dot text-xs ${
                                                    item.grade === 'O'
                                                        ? 'bg-accent/15 text-accent'
                                                        : item.grade === 'F'
                                                            ? 'bg-red-500/15 text-red-500'
                                                            : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                                }`}
                                            >
                                                {item.grade}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center justify-center gap-4 tracking-tight font-bold text-sm print:hidden">
                <button
                    type="button"
                    onClick={() => navigate('/')}
                    className="border backdrop-blur overflow-hidden border-border-20 group rounded-xl bg-muted-bg py-2 px-4 cursor-pointer relative hover:scale-105 transition-all ease-in-out duration-250 active:scale-95"
                >
                    <span className="relative z-10 text-xs md:text-sm font-dot">Check Another Result</span>
                    <div className="w-full aspect-square bg-accent/25 absolute -bottom-full rounded-full left-0 blur-[16px] group-hover:-bottom-1/2 transition-all duration-350 ease-in-out pointer-events-none"></div>
                </button>
                <button
                    type="button"
                    onClick={() => navigate('/leaderboard')}
                    className="border backdrop-blur overflow-hidden border-accent/40 text-accent group rounded-xl bg-muted-bg py-2 px-4 cursor-pointer relative hover:scale-105 transition-all ease-in-out duration-250 active:scale-95"
                >
                    <span className="relative z-10 text-xs md:text-sm font-dot">View Leaderboard</span>
                    <div className="w-full aspect-square bg-accent/25 absolute -bottom-full rounded-full left-0 blur-[16px] group-hover:-bottom-1/2 transition-all duration-350 ease-in-out pointer-events-none"></div>
                </button>
            </div>
        </div>
    )
}
