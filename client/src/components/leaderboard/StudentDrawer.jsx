import React from 'react'
import AnimatedNumber from '../animations/AnimatedNumber'

export default function StudentDrawer({
    student,
    drawerSem,
    setDrawerSem,
    semOptions,
    getMetricValue,
    canCompare,
    copied,
    onClose,
    onOpenAvatarPicker,
    onOpenFullResult,
    onCompare,
    onShare,
}) {
    if (!student) return null

    return (
        <div
            onClick={onClose}
            className='fixed inset-0 z-99999 bg-black/35 backdrop-blur-xs flex items-end justify-center'
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className='border-t border-border-20 rounded-t-4xl max-h-[88vh] overflow-y-auto w-full max-w-2xl bg-bg p-6 pt-4 relative flex flex-col items-center shadow-2xl'
            >
                <button
                    type='button'
                    aria-label='Close profile drawer'
                    onClick={onClose}
                    className='border border-border-10 w-9 h-9 flex items-center justify-center rounded-full bg-muted-bg text-muted-text hover:text-text absolute top-4 right-4 cursor-pointer'
                >
                    <i className='ph ph-x text-base' />
                </button>

                <div className='w-14 border-t-4 border-border-20 rounded-full mb-5' />

                <div className='w-full'>
                    <div className='flex items-center gap-4 min-w-0'>
                        <button
                            type='button'
                            onClick={onOpenAvatarPicker}
                            title='Change avatar (saves to Firestore)'
                            className='w-20 h-20 shrink-0 flex items-center justify-center relative cursor-pointer group'
                        >
                            <img src={student.image} alt={student.name} decoding='async' className='w-full h-full object-contain [image-rendering:pixelated]' />
                            <span className='border border-bg text-xs absolute right-0 bottom-0 rounded-full bg-accent text-white w-6 h-6 flex items-center justify-center group-hover:scale-110 transition-transform'>
                                <i className='ph ph-pencil-simple' />
                            </span>
                        </button>

                        <div className='flex-1 min-w-0 text-left'>
                            <p className='tracking-tighter text-xs text-muted-text font-dot'>Rank #{student.rank}</p>
                            <h1 className='text-2xl sm:text-3xl font-dot font-bold uppercase tracking-tight truncate'>
                                {student.name}
                            </h1>
                            <p className='text-xs sm:text-sm font-dot text-muted-text'>
                                {student.college} | {student.program}
                            </p>

                            <div className='flex items-center flex-wrap gap-2 mt-2'>
                                {Array.isArray(student.rawEntry?.semesters) && student.rawEntry.semesters.length > 0 && (
                                    <button
                                        type='button'
                                        onClick={() => onOpenFullResult(student)}
                                        className='border cursor-pointer text-xs bg-accent text-white py-1 px-2.5 border-accent rounded-lg flex items-center gap-1 hover:opacity-90 transition-opacity font-dot'
                                    >
                                        <i className='ph ph-chart-line-up' />
                                        <span>Full Result</span>
                                    </button>
                                )}

                                <button
                                    type='button'
                                    onClick={() => onCompare(student)}
                                    disabled={!canCompare}
                                    className='border cursor-pointer text-xs bg-muted-bg py-1 px-2.5 border-border-20 rounded-lg flex items-center gap-1 hover:border-accent transition-colors disabled:opacity-50'
                                >
                                    <i className='ph ph-git-diff' />
                                    <span>Compare</span>
                                </button>

                                <button
                                    type='button'
                                    onClick={() => onShare(student)}
                                    className='border cursor-pointer text-xs bg-muted-bg py-1 px-2.5 border-border-20 rounded-lg flex items-center gap-1 hover:border-accent transition-colors'
                                >
                                    <i className={`ph ${copied ? 'ph-check text-accent' : 'ph-share-network'}`} />
                                    <span>{copied ? 'Copied!' : 'Share'}</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className='w-full grid grid-cols-2 gap-3 mt-5 border border-border-10 rounded-3xl p-4 bg-muted-bg'>
                        <div>
                            <p className='text-[11px] font-dot text-muted-text uppercase'>Enrollment No.</p>
                            <p className='text-sm font-bold font-dot'>{student.enrollmentNo}</p>
                        </div>
                        <div>
                            <p className='text-[11px] font-dot text-muted-text uppercase'>Batch</p>
                            <p className='text-sm font-bold font-dot'>{student.year}</p>
                        </div>
                        <div>
                            <p className='text-[11px] font-dot text-muted-text uppercase'>Institute</p>
                            <p className='text-sm font-bold'>
                                {student.college} <span className='text-[10px] font-dot text-accent'>#{student.collegeCode}</span>
                            </p>
                        </div>
                        <div>
                            <p className='text-[11px] font-dot text-muted-text uppercase'>Programme</p>
                            <p className='text-sm font-bold'>
                                {student.program} <span className='text-[10px] font-dot text-accent'>#{student.programCode}</span>
                            </p>
                        </div>
                    </div>

                    <div className='flex mt-5 flex-col items-center justify-center'>
                        <h1 className='text-sm font-dot text-muted-text uppercase'>
                            {drawerSem === 'Overall' ? 'Cumulative GPA' : `${drawerSem} SGPA`}
                        </h1>
                        <h1 className='text-7xl sm:text-8xl font-bold font-dot tracking-tight bg-linear-to-tr from-accent via-accent/90 to-text bg-clip-text text-transparent'>
                            <AnimatedNumber duration={650}>{getMetricValue(student, drawerSem)}</AnimatedNumber>
                        </h1>
                        <p className='text-xs font-dot text-muted-text'>
                            {student.marks} · {student.percentage}
                        </p>
                    </div>

                    <div className='flex gap-2 flex-wrap justify-center mt-4'>
                        {semOptions.map((item) => (
                            <button
                                key={item}
                                type='button'
                                onClick={() => setDrawerSem(item)}
                                className={`py-1 px-3 rounded-xl text-xs font-dot uppercase cursor-pointer transition-all ${
                                    drawerSem === item
                                        ? 'bg-accent text-white'
                                        : 'bg-muted-bg border border-border-10 text-text'
                                }`}
                            >
                                {item}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}
