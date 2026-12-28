import React, { useState, useEffect } from 'react'
import { ResponsiveBar } from '@nivo/bar'
import { computeSemesterStats } from '../../../utils/academic'

export default function MyBar({ subjects = [] }) {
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

    const colors = isDark
        ? ['#1447E6', '#7B98FF']
        : ['#FE330A', '#FF967D']

    const stats = computeSemesterStats(subjects)
    const chartSubjects = subjects.slice(0, 12)
    const data = chartSubjects.map((s) => ({
        subject: s.code || s.paperCode || 'SUB',
        internal: Number(s.internal ?? 0),
        external: Number(s.external ?? 0),
    }))

    return (
        <div className='w-full min-w-0 h-full'>
            <div className='mb-3'>
                <h1 className='font-bold font-dot tracking-tight text-3xl capitalize'>Semester Statistics</h1>
                <p className='text-xs md:text-sm text-muted-text'>
                    Subject-wise internal vs external marks{subjects.length > 12 ? ` (showing first 12 of ${subjects.length})` : ''}
                </p>
            </div>

            <div className='w-full h-72 border border-border-10 rounded-3xl bg-muted-bg p-2'>
                {data.length > 0 ? (
                    <ResponsiveBar
                        data={data}
                        keys={['internal', 'external']}
                        indexBy="subject"
                        margin={{ top: 24, right: 20, bottom: 54, left: 42 }}
                        padding={0.25}
                        colors={colors}
                        colorBy="id"
                        borderRadius={6}
                        axisBottom={{ tickSize: 0, tickPadding: 10, tickRotation: -30 }}
                        axisLeft={{ tickSize: 0, tickValues: 5 }}
                        enableGridY={true}
                        enableGridX={false}
                        gridYValues={5}
                        enableLabel={false}
                        animate={true}
                        motionConfig="gentle"
                        isInteractive={true}
                        tooltip={({ id, value, indexValue, color }) => (
                            <div className='bg-bg/90 text-text border border-border-20 rounded-xl px-3 py-2 shadow-lg backdrop-blur-sm flex items-center gap-2 w-max whitespace-nowrap'>
                                <div className='w-2 h-2 rounded-full shrink-0' style={{ backgroundColor: color }} />
                                <p className='text-xs font-dot'>{indexValue}</p>
                                <p className='text-xs text-muted-text capitalize'>{id}</p>
                                <p className='text-xs font-bold font-dot'>{value} Marks</p>
                            </div>
                        )}
                        theme={{
                            background: 'transparent',
                            text: { fill: isDark ? '#aaa' : '#555', fontSize: 11, fontFamily: 'dot' },
                            axis: { ticks: { text: { fill: isDark ? '#999' : '#666' } } },
                            grid: { line: { stroke: isDark ? '#ffffff20' : '#00000020', strokeDasharray: '3 3' } },
                        }}
                    />
                ) : (
                    <div className='w-full h-full flex items-center justify-center text-sm text-muted-text font-dot'>
                        No marks to display
                    </div>
                )}
            </div>

            <div className='flex items-center justify-center gap-4 my-3'>
                {['Internal', 'External'].map((item, i) => (
                    <div key={item} className='flex items-center gap-1.5'>
                        <div className='w-2 h-2 rounded-full shrink-0' style={{ backgroundColor: colors[i] }} />
                        <p className='text-xs text-muted-text'>{item}</p>
                    </div>
                ))}
            </div>

            <div className='grid grid-cols-2 gap-3'>
                <div className='w-full border rounded-2xl border-border-20 p-4 py-3 bg-muted-bg flex items-center gap-2 justify-between'>
                    <h1 className='text-muted-text text-xs'>Theory Average</h1>
                    <p className='font-bold font-dot text-sm text-accent'>{stats.theoryAvg.toFixed(1)}</p>
                </div>

                <div className='w-full border rounded-2xl border-border-20 p-4 py-3 bg-muted-bg flex items-center gap-2 justify-between'>
                    <h1 className='text-muted-text text-xs'>Practical Average</h1>
                    <p className='font-bold font-dot text-sm text-accent'>{stats.practicalAvg.toFixed(1)}</p>
                </div>
            </div>
        </div>
    )
}