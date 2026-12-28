import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AnimatedNumber from '../components/animations/AnimatedNumber'
import {
    computeOverallStats,
    getGGSIPUGradeFromMarks,
    saveSession,
} from '../utils/academic'

const emptySubject = (id) => ({ id, code: '', name: '', credits: 4, internal: 0, external: 0 })

export default function Calculator() {
    const navigate = useNavigate()
    const [semesters, setSemesters] = useState([
        { semester: 1, subjects: [emptySubject(1)] },
    ])
    const [activeSemIdx, setActiveSemIdx] = useState(0)
    const [nextId, setNextId] = useState(2)

    const normalizedStudent = useMemo(
        () => ({
            enrollmentNo: 'MANUAL',
            name: 'Manual Calculation',
            institute: 'GGSIPU',
            instituteCode: '—',
            program: 'SGPA / CGPA Calculator',
            programCode: '—',
            yearOfAdmission: new Date().getFullYear(),
            isCloudRecord: false,
            semesters: semesters.map((sem) => ({
                semester: sem.semester,
                examSession: 'Manual Entry',
                subjects: sem.subjects.map((s) => {
                    const internal = Math.min(100, Math.max(0, Number(s.internal) || 0))
                    const external = Math.min(100, Math.max(0, Number(s.external) || 0))
                    const total = Math.min(100, internal + external)
                    const gradeInfo = getGGSIPUGradeFromMarks(total)
                    return {
                        code: s.code.trim() || `SUB${s.id}`,
                        name: s.name.trim() || `Subject ${s.id}`,
                        type: 'Theory',
                        credits: Math.max(0, Number(s.credits) || 0),
                        internal,
                        external,
                        total,
                        grade: gradeInfo.grade,
                        gradePoint: gradeInfo.gradePoint,
                    }
                }),
            })),
        }),
        [semesters],
    )

    const overall = useMemo(() => computeOverallStats(normalizedStudent), [normalizedStudent])
    const currentSem = semesters[activeSemIdx] || semesters[0]
    const currentSummary = overall.semesterSummaries[activeSemIdx] || overall

    const updateSubject = (id, field, value) => {
        setSemesters((prev) =>
            prev.map((sem, idx) =>
                idx !== activeSemIdx
                    ? sem
                    : {
                          ...sem,
                          subjects: sem.subjects.map((s) =>
                              s.id === id ? { ...s, [field]: value } : s,
                          ),
                      },
            ),
        )
    }

    const addSubject = () => {
        const id = nextId
        setNextId((n) => n + 1)
        setSemesters((prev) =>
            prev.map((sem, idx) =>
                idx !== activeSemIdx
                    ? sem
                    : { ...sem, subjects: [...sem.subjects, emptySubject(id)] },
            ),
        )
    }

    const removeSubject = (id) => {
        setSemesters((prev) =>
            prev.map((sem, idx) =>
                idx !== activeSemIdx
                    ? sem
                    : {
                          ...sem,
                          subjects: sem.subjects.length > 1 ? sem.subjects.filter((s) => s.id !== id) : sem.subjects,
                      },
            ),
        )
    }

    const addSemester = () => {
        const id = nextId
        setNextId((n) => n + 1)
        const semNum = semesters.length + 1
        setSemesters((prev) => [...prev, { semester: semNum, subjects: [emptySubject(id)] }])
        setActiveSemIdx(semesters.length)
    }

    const openAnalytics = () => {
        saveSession({ enrollmentNo: '', student: normalizedStudent, loggedInAt: Date.now(), isManual: true })
        navigate('/result')
    }

    return (
        <div className='w-full max-w-6xl mx-auto px-4 pb-10 flex flex-col gap-6 bg-bg'>
            <div className='flex flex-col sm:flex-row sm:items-end justify-between gap-4'>
                <div>
                    <h1 className='font-bold text-5xl sm:text-6xl tracking-tighter leading-none'>
                        GPA Calculator
                    </h1>
                    <p className='text-xs md:text-sm text-muted-text mt-2 max-w-xl'>
                        Compute your official GGSIPU SGPA, CGPA, and percentage manually — calculated locally in your browser.
                    </p>
                </div>

                <button
                    type='button'
                    onClick={openAnalytics}
                    className='rounded-full px-5 py-2.5 bg-accent text-white font-dot text-xs uppercase tracking-wide cursor-pointer hover:opacity-90 transition-opacity shrink-0'
                >
                    Open Full Analytics
                </button>
            </div>

            <div className='grid grid-cols-2 md:grid-cols-4 gap-3'>
                {[
                    { label: `Sem ${currentSem.semester} SGPA`, value: currentSummary.sgpa },
                    { label: 'Overall CGPA', value: overall.cgpa },
                    { label: 'Percentage', value: overall.percentage, suffix: '%' },
                    { label: 'Total Credits', value: overall.totalCredits, fixed: 0 },
                ].map((card) => (
                    <div key={card.label} className='border border-border-10 rounded-3xl p-4 bg-muted-bg text-center'>
                        <p className='text-[11px] font-dot uppercase text-muted-text'>{card.label}</p>
                        <h2 className='text-3xl sm:text-4xl font-bold font-dot text-accent mt-1'>
                            {card.fixed === 0 ? card.value : <AnimatedNumber duration={400}>{card.value}</AnimatedNumber>}
                            {card.suffix || ''}
                        </h2>
                    </div>
                ))}
            </div>

            <div className='flex items-center gap-2 flex-wrap'>
                {semesters.map((sem, idx) => (
                    <button
                        key={sem.semester}
                        type='button'
                        onClick={() => setActiveSemIdx(idx)}
                        className={`px-3.5 py-1.5 rounded-xl font-dot text-xs uppercase cursor-pointer transition-all ${
                            idx === activeSemIdx
                                ? 'bg-accent text-white'
                                : 'bg-muted-bg border border-border-10 hover:border-accent'
                        }`}
                    >
                        Sem {sem.semester}
                    </button>
                ))}
                <button
                    type='button'
                    onClick={addSemester}
                    className='px-3.5 py-1.5 rounded-xl font-dot text-xs uppercase border border-dashed border-border-20 text-muted-text hover:text-accent hover:border-accent cursor-pointer'
                >
                    + Add Sem
                </button>
            </div>

            <div className='overflow-x-auto rounded-3xl border border-border-10 bg-muted-bg'>
                <table className='w-full text-left border-collapse min-w-[680px]'>
                    <thead>
                        <tr className='border-b border-border-10 text-xs font-dot uppercase text-muted-text'>
                            <th className='py-3 px-4'>Code</th>
                            <th className='py-3 px-2'>Subject Name</th>
                            <th className='py-3 px-2 text-center w-20'>Credits</th>
                            <th className='py-3 px-2 text-center w-20'>Int</th>
                            <th className='py-3 px-2 text-center w-20'>Ext</th>
                            <th className='py-3 px-2 text-center w-16'>Total</th>
                            <th className='py-3 px-2 text-center w-16'>Grade</th>
                            <th className='py-3 px-3 text-center w-12'></th>
                        </tr>
                    </thead>
                    <tbody>
                        {currentSem.subjects.map((sub) => {
                            const total = Math.min(100, (Number(sub.internal) || 0) + (Number(sub.external) || 0))
                            const grade = getGGSIPUGradeFromMarks(total).grade
                            return (
                                <tr key={sub.id} className='border-b last:border-b-0 border-border-10/60 text-xs'>
                                    <td className='py-2.5 px-3'>
                                        <input
                                            type='text'
                                            value={sub.code}
                                            onChange={(e) => updateSubject(sub.id, 'code', e.target.value)}
                                            placeholder='Code'
                                            className='w-24 bg-bg border border-border-10 rounded-xl px-2.5 py-1.5 outline-0 font-dot'
                                        />
                                    </td>
                                    <td className='py-2.5 px-2'>
                                        <input
                                            type='text'
                                            value={sub.name}
                                            onChange={(e) => updateSubject(sub.id, 'name', e.target.value)}
                                            placeholder='Subject name'
                                            className='w-full bg-bg border border-border-10 rounded-xl px-2.5 py-1.5 outline-0'
                                        />
                                    </td>
                                    <td className='py-2.5 px-2 text-center'>
                                        <input
                                            type='number'
                                            min='0'
                                            max='12'
                                            value={sub.credits}
                                            onChange={(e) => updateSubject(sub.id, 'credits', e.target.value)}
                                            className='w-16 text-center bg-bg border border-border-10 rounded-xl py-1.5 outline-0 font-dot'
                                        />
                                    </td>
                                    <td className='py-2.5 px-2 text-center'>
                                        <input
                                            type='number'
                                            min='0'
                                            max='100'
                                            value={sub.internal}
                                            onChange={(e) => updateSubject(sub.id, 'internal', e.target.value)}
                                            className='w-16 text-center bg-bg border border-border-10 rounded-xl py-1.5 outline-0 font-dot'
                                        />
                                    </td>
                                    <td className='py-2.5 px-2 text-center'>
                                        <input
                                            type='number'
                                            min='0'
                                            max='100'
                                            value={sub.external}
                                            onChange={(e) => updateSubject(sub.id, 'external', e.target.value)}
                                            className='w-16 text-center bg-bg border border-border-10 rounded-xl py-1.5 outline-0 font-dot'
                                        />
                                    </td>
                                    <td className='py-2.5 px-2 text-center font-bold font-dot'>{total}</td>
                                    <td className='py-2.5 px-2 text-center'>
                                        <span className={`inline-flex px-2 py-0.5 rounded-full font-bold font-dot text-xs ${
                                            grade === 'O' ? 'bg-accent/15 text-accent' : grade === 'F' ? 'bg-red-500/15 text-red-500' : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                        }`}>
                                            {grade}
                                        </span>
                                    </td>
                                    <td className='py-2.5 px-2 text-center'>
                                        <button
                                            type='button'
                                            aria-label='Remove subject'
                                            onClick={() => removeSubject(sub.id)}
                                            className='text-muted-text hover:text-red-500 cursor-pointer'
                                        >
                                            <i className='ph ph-trash text-base' />
                                        </button>
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>

            <div className='flex justify-start'>
                <button
                    type='button'
                    onClick={addSubject}
                    className='rounded-full px-5 py-2 border border-border-20 bg-muted-bg hover:border-accent font-dot text-xs uppercase cursor-pointer'
                >
                    + Add Subject
                </button>
            </div>
        </div>
    )
}
