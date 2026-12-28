import React, { useMemo, useState, useEffect } from 'react'
import { p } from '../components/study-resources/p'
import { classifyProgramStream } from '../utils/academic'

const STREAMS = [
    'All Streams',
    'Engineering',
    'Computing',
    'Management',
    'Law',
    'Arts & Media',
    'Medical & Sciences',
    'Design & Education',
]

export default function StudyResource() {
    const [searchQuery, setSearchQuery] = useState('')
    const [activeStream, setActiveStream] = useState('All Streams')
    const [course, setCourse] = useState(null)
    const [selectedSem, setSelectedSem] = useState('All')
    const [subjectQuery, setSubjectQuery] = useState('')

    useEffect(() => {
        const onKeyDown = (e) => {
            if (e.key === 'Escape' && course) {
                setCourse(null)
            }
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    }, [course])

    const programsWithStream = useMemo(() => {
        return [...p]
            .map((item) => ({
                ...item,
                stream: classifyProgramStream(item.code, item.name),
            }))
            .sort((a, b) => a.code.toLowerCase().localeCompare(b.code.toLowerCase()))
    }, [])

    const streamCounts = useMemo(() => {
        const counts = { 'All Streams': programsWithStream.length }
        for (const stream of STREAMS.slice(1)) {
            counts[stream] = 0
        }
        for (const prog of programsWithStream) {
            counts[prog.stream] = (counts[prog.stream] || 0) + 1
        }
        return counts
    }, [programsWithStream])

    const filteredPrograms = useMemo(() => {
        const q = searchQuery.trim().toLowerCase()
        return programsWithStream.filter((prog) => {
            if (activeStream !== 'All Streams' && prog.stream !== activeStream) return false
            if (!q) return true
            if (
                prog.code.toLowerCase().includes(q) ||
                prog.name.toLowerCase().includes(q) ||
                prog.stream.toLowerCase().includes(q)
            ) {
                return true
            }
            if (Array.isArray(prog.subjects)) {
                return prog.subjects.some(
                    (s) =>
                        s.name.toLowerCase().includes(q) ||
                        s.code.toLowerCase().includes(q),
                )
            }
            return false
        })
    }, [programsWithStream, activeStream, searchQuery])

    const openCourse = (item) => {
        setCourse(item)
        setSelectedSem('All')
        setSubjectQuery('')
    }

    const filteredSubjects = useMemo(() => {
        if (!course || !Array.isArray(course.subjects)) return []
        const q = subjectQuery.trim().toLowerCase()
        return [...course.subjects]
            .filter((s) => {
                if (selectedSem !== 'All' && Number(s.sem) !== Number(selectedSem)) return false
                if (q && !s.name.toLowerCase().includes(q) && !s.code.toLowerCase().includes(q)) {
                    return false
                }
                return true
            })
            .sort((a, b) => Number(a.sem) - Number(b.sem) || a.name.localeCompare(b.name))
    }, [course, selectedSem, subjectQuery])

    const availableSemesters = useMemo(() => {
        if (!course) return []
        if (Array.isArray(course.semesters) && course.semesters.length > 0) return course.semesters
        if (Array.isArray(course.subjects)) {
            return Array.from(new Set(course.subjects.map((s) => s.sem))).sort((a, b) => a - b)
        }
        return []
    }, [course])

    return (
        <div className="w-full max-w-7xl min-w-0 px-4 pb-8 mx-auto bg-bg">
            {/* Heading */}
            <div>
                <h1 className='font-bold text-5xl sm:text-6xl md:text-8xl tracking-tighter leading-none'>
                    Study Resources
                </h1>
                <p className='text-xs md:text-sm tracking-tight mt-2 leading-4 text-muted-text'>
                    from Guru Gobind Singh Indraprastha University
                </p>
            </div>

            {/* Search + Count */}
            <div className='flex flex-wrap items-center justify-end mt-6 gap-2 md:gap-4'>
                <div className='border rounded-full border-border-10 h-10 flex items-center px-3 w-full sm:w-80 bg-muted-bg'>
                    <i className="ph ph-magnifying-glass mr-2 text-lg text-muted-text"></i>
                    <input
                        className='outline-0 text-sm w-full bg-transparent'
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder='Search programmes or subjects…'
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            aria-label="Clear search"
                            onClick={() => setSearchQuery('')}
                            className='text-muted-text hover:text-text cursor-pointer'
                        >
                            <i className="ph ph-x text-base"></i>
                        </button>
                    )}
                </div>

                <div className='border rounded-full border-border-10 h-10 flex items-center px-4 bg-muted-bg gap-2 shrink-0'>
                    <span className='text-xs md:text-sm font-dot uppercase tracking-wide whitespace-nowrap text-muted-text'>
                        Program
                    </span>
                    <span className='text-xs md:text-sm uppercase font-dot font-black whitespace-nowrap'>
                        {filteredPrograms.length}
                    </span>
                </div>
            </div>

            {/* Stream Filter Pills */}
            <div className="flex gap-2 md:gap-3 mt-6 w-full max-w-full overflow-x-auto scrollbar-hide pb-1">
                {STREAMS.map((item) => {
                    const isActive = activeStream === item
                    return (
                        <button
                            key={item}
                            type="button"
                            onClick={() => setActiveStream(item)}
                            className={`border rounded-full shrink-0 py-1.5 px-3 md:px-4 flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-all ${
                                isActive
                                    ? 'bg-accent border-accent text-white'
                                    : 'border-border-10 bg-muted-bg text-text hover:border-accent'
                            }`}
                        >
                            <span className="text-xs md:text-sm">{item}</span>
                            <span className={`text-[10px] font-dot ${isActive ? 'text-white/85' : 'text-muted-text'}`}>
                                {streamCounts[item] ?? 0}
                            </span>
                        </button>
                    )
                })}
            </div>

            {/* Programme Grid */}
            {filteredPrograms.length === 0 ? (
                <div className='mt-8 border border-border-10 rounded-3xl p-10 text-center bg-muted-bg'>
                    <p className='font-dot text-lg'>No programmes matched your search.</p>
                    <button
                        type="button"
                        onClick={() => {
                            setSearchQuery('')
                            setActiveStream('All Streams')
                        }}
                        className='mt-3 text-xs font-dot uppercase px-4 py-1.5 rounded-full bg-accent text-white cursor-pointer'
                    >
                        Reset Filters
                    </button>
                </div>
            ) : (
                <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(min(100%,max(175px,calc((100%-40px)/5))),1fr))] gap-2.5">
                    {filteredPrograms.map((item) => (
                        <button
                            key={`${item.code}-${item.name}`}
                            type="button"
                            onClick={() => openCourse(item)}
                            className='text-left overflow-hidden border border-border-10 dark:border-border-20 min-h-32 flex flex-col justify-between rounded-2xl p-4 pb-3 bg-muted-bg relative backdrop-blur-lg cursor-pointer group hover:border-accent transition-colors'
                        >
                            <div className='flex items-start justify-between gap-2 relative z-10 w-full'>
                                <h1 className='text-2xl md:text-3xl font-dot font-bold leading-none'>{item.code}</h1>
                                {Array.isArray(item.subjects) && item.subjects.length > 0 && (
                                    <span className='text-[10px] font-dot px-1.5 py-0.5 rounded-md bg-accent/15 text-accent shrink-0'>
                                        {item.subjects.length} subj
                                    </span>
                                )}
                            </div>
                            <p className='text-xs md:text-sm tracking-tight text-muted-text leading-4 mt-3 relative z-10'>
                                {item.name}
                            </p>
                            <div className="w-full aspect-square bg-accent/30 absolute -bottom-full rounded-full left-0 z-1 blur-[28px] group-hover:-bottom-1/2 transition-all duration-350 ease-in-out pointer-events-none"></div>
                        </button>
                    ))}
                </div>
            )}

            {/* Programme Subject Drawer */}
            {course && (
                <div className='fixed inset-0 bg-bg z-99999 overflow-y-auto pt-24 md:pt-20 p-4 sm:p-6'>
                    <div className='max-w-7xl mx-auto pb-16'>
                        <div className='flex items-center flex-wrap gap-1.5 mb-4'>
                            <button
                                type="button"
                                onClick={() => setCourse(null)}
                                className='inline-flex items-center gap-1.5 text-xs md:text-sm text-muted-text hover:text-accent cursor-pointer mr-1'
                            >
                                <i className='ph ph-arrow-left text-sm'></i>
                                <span>Study Resources</span>
                            </button>
                            <span className='text-xs text-muted-text'>/</span>
                            <span className='text-xs md:text-sm text-muted-text font-dot'>{course.code}</span>
                            <span className='text-xs text-muted-text'>/</span>
                            <span className='text-xs md:text-sm text-accent font-dot'>
                                {selectedSem === 'All' ? 'All Semesters' : `Semester ${selectedSem}`}
                            </span>
                        </div>

                        <h1 className='font-bold text-3xl sm:text-5xl md:text-6xl tracking-tight leading-tight'>
                            <span className='font-dot text-accent'>{course.code}</span> — {course.name}
                        </h1>

                        {/* Semester Filter + Subject Search */}
                        <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-6'>
                            <div className='flex gap-2 flex-wrap'>
                                <button
                                    type="button"
                                    onClick={() => setSelectedSem('All')}
                                    className={`relative overflow-hidden py-1.5 px-3 rounded-xl text-xs md:text-sm font-dot uppercase tracking-wide cursor-pointer transition-all ${
                                        selectedSem === 'All'
                                            ? 'bg-accent text-white border border-accent'
                                            : 'bg-muted-bg border border-border-10 text-text hover:border-accent'
                                    }`}
                                >
                                    All
                                </button>

                                {availableSemesters.map((sem) => (
                                    <button
                                        key={sem}
                                        type="button"
                                        onClick={() => setSelectedSem(sem)}
                                        className={`relative overflow-hidden py-1.5 px-3 rounded-xl text-xs md:text-sm font-dot uppercase tracking-wide cursor-pointer transition-all ${
                                            Number(selectedSem) === Number(sem)
                                                ? 'bg-accent text-white border border-accent'
                                                : 'bg-muted-bg border border-border-10 text-text hover:border-accent'
                                        }`}
                                    >
                                        Sem {sem}
                                    </button>
                                ))}
                            </div>

                            {Array.isArray(course.subjects) && course.subjects.length > 0 && (
                                <div className='border rounded-full border-border-10 h-10 flex items-center px-3 sm:w-64 bg-muted-bg shrink-0'>
                                    <i className="ph ph-magnifying-glass mr-2 text-base text-muted-text"></i>
                                    <input
                                        type="text"
                                        value={subjectQuery}
                                        onChange={(e) => setSubjectQuery(e.target.value)}
                                        placeholder='Filter subjects…'
                                        className='outline-0 text-xs sm:text-sm w-full bg-transparent'
                                    />
                                    {subjectQuery && (
                                        <button
                                            type="button"
                                            onClick={() => setSubjectQuery('')}
                                            className='text-muted-text hover:text-text cursor-pointer'
                                        >
                                            <i className="ph ph-x text-sm"></i>
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Subject Grid / Empty State */}
                        {filteredSubjects.length === 0 ? (
                            <div className='mt-8 border border-border-10 rounded-3xl p-10 text-center bg-muted-bg'>
                                <p className='font-dot text-lg'>
                                    {Array.isArray(course.subjects) && course.subjects.length > 0
                                        ? 'No subjects match this semester or filter.'
                                        : 'Syllabus subjects for this programme are not added to p.js yet.'}
                                </p>
                                <p className='text-xs text-muted-text mt-2'>
                                    Add a <code>semesters</code> and <code>subjects</code> array inside <code>src/components/study-resources/p.js</code> for {course.code}.
                                </p>
                            </div>
                        ) : (
                            <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(min(100%,max(200px,calc((100%-30px)/4))),1fr))] gap-3">
                                {filteredSubjects.map((item) => (
                                    <div
                                        key={`${item.sem}-${item.code}-${item.name}`}
                                        className='overflow-hidden border border-border-10 dark:border-border-20 min-h-28 justify-between flex flex-col rounded-2xl p-4 bg-muted-bg relative backdrop-blur-lg group hover:border-accent transition-colors'
                                    >
                                        <div className='flex items-center gap-2 mb-3 justify-between relative z-10'>
                                            <span className='text-[11px] font-dot px-2 py-0.5 rounded-full bg-accent/15 text-accent'>
                                                Sem {item.sem}
                                            </span>
                                            <span className='text-xs font-dot text-muted-text'>
                                                {item.code}
                                            </span>
                                        </div>
                                        <p className='text-sm font-medium leading-snug relative z-10'>
                                            {item.name}
                                        </p>
                                        <div className="w-full aspect-square bg-accent/25 absolute -bottom-full rounded-full left-0 z-1 blur-[28px] group-hover:-bottom-1/2 transition-all duration-350 ease-in-out pointer-events-none"></div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
