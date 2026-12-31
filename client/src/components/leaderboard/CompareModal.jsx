import React from 'react'
import { ResponsiveLine } from '@nivo/line'

export default function CompareModal({
    target,
    peer,
    semesters,
    isDark,
    accent,
    onClose,
}) {
    if (!target || !peer) return null

    const rows = [
        { label: 'Cumulative CGPA', a: target.cgpa, b: peer.cgpa, max: 10 },
        { label: 'Latest SGPA', a: target.latestSgpa, b: peer.latestSgpa, max: 10 },
        { label: 'Equivalent %', a: target.percentageNum, b: peer.percentageNum, max: 100, suffix: '%' },
    ]

    return (
        <div
            onClick={onClose}
            className='fixed inset-0 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs z-999999'
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className='border border-border-20 rounded-4xl w-full max-w-xl max-h-[88vh] bg-bg p-6 relative flex flex-col gap-5 overflow-y-auto shadow-2xl'
            >
                <button
                    type='button'
                    aria-label='Close compare modal'
                    onClick={onClose}
                    className='border border-border-10 w-9 h-9 flex items-center justify-center rounded-full bg-muted-bg text-muted-text hover:text-text absolute top-4 right-4 cursor-pointer'
                >
                    <i className='ph ph-x' />
                </button>

                <h1 className='text-2xl font-dot font-bold uppercase tracking-tight'>Head-to-Head Compare</h1>

                <div className='grid grid-cols-[1fr_auto_1fr] items-center gap-3'>
                    <div className='flex items-center gap-2.5 min-w-0'>
                        <img src={target.image} alt={target.name} decoding='async' width='48' height='48' className='w-12 h-12 object-contain shrink-0 [image-rendering:pixelated]' />
                        <div className='min-w-0'>
                            <p className='text-[10px] font-dot text-muted-text'>#{target.rank}</p>
                            <h2 className='text-sm sm:text-base font-dot font-bold uppercase truncate'>{target.name}</h2>
                        </div>
                    </div>

                    <span className='text-xs font-dot text-accent border border-accent/30 bg-accent/10 px-2 py-1 rounded-full'>
                        VS
                    </span>

                    <div className='flex items-center justify-end gap-2.5 min-w-0 text-right'>
                        <div className='min-w-0'>
                            <p className='text-[10px] font-dot text-muted-text'>
                                {peer.isCurrentUser ? 'YOU' : `#${peer.rank || 1}`}
                            </p>
                            <h2 className='text-sm sm:text-base font-dot font-bold uppercase truncate'>{peer.name}</h2>
                        </div>
                        <img src={peer.image} alt={peer.name} decoding='async' width='48' height='48' className='w-12 h-12 object-contain shrink-0 [image-rendering:pixelated]' />
                    </div>
                </div>

                <div className='space-y-4'>
                    {rows.map((row) => (
                        <div key={row.label}>
                            <div className='flex justify-between items-end mb-1'>
                                <span className='text-lg font-dot font-bold text-accent'>
                                    {row.a.toFixed(2)}{row.suffix || ''}
                                </span>
                                <span className='text-xs text-muted-text font-dot'>{row.label}</span>
                                <span className='text-lg font-dot font-bold text-emerald-600 dark:text-emerald-400'>
                                    {row.b.toFixed(2)}{row.suffix || ''}
                                </span>
                            </div>
                            <div className='grid grid-cols-2 gap-3'>
                                <div className='w-full rounded-full bg-muted-bg h-2 overflow-hidden flex justify-end'>
                                    <div
                                        className='h-full bg-accent rounded-full transition-all duration-500'
                                        style={{ width: `${Math.min(100, (row.a / row.max) * 100)}%` }}
                                    />
                                </div>
                                <div className='w-full rounded-full bg-muted-bg h-2 overflow-hidden'>
                                    <div
                                        className='h-full bg-emerald-500 rounded-full transition-all duration-500'
                                        style={{ width: `${Math.min(100, (row.b / row.max) * 100)}%` }}
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {semesters.length > 0 && (
                    <div>
                        <h2 className='text-sm font-dot font-bold mb-2'>Semester SGPA Comparison</h2>
                        <div className='border border-border-10 rounded-3xl p-2 h-56 bg-muted-bg'>
                            <ResponsiveLine
                                data={[
                                    {
                                        id: target.name.split(' ')[0],
                                        data: semesters.map((s) => ({ x: `Sem ${s}`, y: target.semScores[s] ?? 0 })),
                                    },
                                    {
                                        id: peer.name.split(' ')[0],
                                        data: semesters.map((s) => ({ x: `Sem ${s}`, y: peer.semScores[s] ?? 0 })),
                                    },
                                ]}
                                margin={{ top: 18, right: 20, bottom: 32, left: 38 }}
                                colors={[accent, '#10b981']}
                                yScale={{ type: 'linear', min: 0, max: 10 }}
                                curve='monotoneX'
                                lineWidth={2.5}
                                pointSize={7}
                                useMesh={true}
                                axisBottom={{ tickSize: 0, tickPadding: 8 }}
                                axisLeft={{ tickSize: 0, tickValues: 5 }}
                                theme={{
                                    background: 'transparent',
                                    text: { fill: isDark ? '#aaa' : '#555', fontSize: 11, fontFamily: 'dot' },
                                    grid: { line: { stroke: isDark ? '#ffffff18' : '#00000018', strokeDasharray: '3 3' } },
                                }}
                            />
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
