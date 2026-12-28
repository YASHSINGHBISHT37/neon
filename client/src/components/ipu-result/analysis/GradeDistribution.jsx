import React, { useState, useEffect } from 'react'
import { ResponsiveRadialBar } from '@nivo/radial-bar'
import { computeSemesterStats } from '../../../utils/academic'

const GRADE_ORDER = ['O', 'A+', 'A', 'B+', 'B', 'C', 'P', 'F']

export default function GradeDistribution({ subjects = [] }) {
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

    const stats = computeSemesterStats(subjects)
    const accent = isDark ? '#1447E6' : '#FE330A'

    const colors = isDark
        ? {
            'O': '#1447E6',
            'A+': '#3A66F2',
            'A': '#6689F7',
            'B+': '#8FA9FA',
            'B': '#B5C6FF',
            'C': '#64748b',
            'P': '#94a3b8',
            'F': '#ef4444',
        }
        : {
            'O': '#FE330A',
            'A+': '#FF5C3A',
            'A': '#FF866B',
            'B+': '#FFAC99',
            'B': '#FFC9BC',
            'C': '#94a3b8',
            'P': '#cbd5e1',
            'F': '#dc2626',
        }

    const gradeEntries = GRADE_ORDER
        .filter((g) => (stats.gradeCounts[g] || 0) > 0)
        .map((g) => ({
            name: g,
            count: stats.gradeCounts[g],
            pct: stats.totalSubjects > 0 ? (stats.gradeCounts[g] / stats.totalSubjects) * 100 : 0,
        }))

    const radialData = gradeEntries.map((entry) => ({
        id: entry.name,
        data: [{ x: 'count', y: entry.count }],
    }))

    const summaryRows = [
        { name: 'Total Subjects', is: String(stats.totalSubjects) },
        { name: 'Pass Rate', is: `${stats.passRate.toFixed(1)}%` },
        { name: 'Average Marks', is: stats.avgMarks.toFixed(1) },
        { name: 'Highest Marks', is: stats.highestMarks.toFixed(1) },
        { name: 'Lowest Marks', is: stats.lowestMarks.toFixed(1) },
        { name: 'Failed Subjects', is: String(stats.failedCount) },
        {
            name: 'Most Common Grade',
            is: `${stats.mostCommonGrade} (${stats.mostCommonCount})`,
        },
    ]

    return (
        <div className='h-full w-full min-w-0'>
            <div className='mb-4'>
                <h1 className='font-bold font-dot tracking-tight text-3xl capitalize'>Grade Distribution</h1>
                <p className='text-xs md:text-sm text-muted-text'>
                    Breakdown of grades across {stats.totalSubjects} subjects
                </p>
            </div>

            <div className='flex flex-col md:flex-row gap-4 justify-between items-center'>
                <div className='w-full md:w-1/2 flex items-center justify-center'>
                    <div className='w-64 h-64'>
                        {radialData.length > 0 ? (
                            <ResponsiveRadialBar
                                data={radialData}
                                valueFormat=">-.0f"
                                colors={(bar) => colors[bar.groupId] || accent}
                                padding={0.28}
                                cornerRadius={6}
                                borderWidth={0}
                                startAngle={180}
                                endAngle={-180}
                                enableTracks={true}
                                tracksColor={`${accent}18`}
                                enableRadialGrid={false}
                                enableCircularGrid={false}
                                radialAxisStart={null}
                                radialAxisEnd={null}
                                circularAxisOuter={null}
                                circularAxisInner={null}
                                isInteractive={true}
                                animate={true}
                                motionConfig="gentle"
                                tooltip={({ bar }) => (
                                    <div className='bg-bg/90 text-text border border-border-20 rounded-xl px-3 py-2 shadow-lg backdrop-blur-sm flex items-center gap-2 w-max whitespace-nowrap'>
                                        <div className='w-2 h-2 rounded-full shrink-0' style={{ backgroundColor: bar.color }} />
                                        <p className='text-xs font-dot'>Grade {bar.groupId}</p>
                                        <p className='text-xs text-muted-text font-dot'>
                                            {bar.value} {bar.value === 1 ? 'Paper' : 'Papers'}
                                        </p>
                                    </div>
                                )}
                                theme={{
                                    text: { fill: isDark ? '#ffffff' : '#121212' },
                                }}
                            />
                        ) : (
                            <div className='w-full h-full flex items-center justify-center text-sm text-muted-text font-dot'>
                                No subjects
                            </div>
                        )}
                    </div>
                </div>

                <div className='w-full md:w-1/2 flex flex-col justify-between border rounded-3xl border-border-10 dark:border-border-20 p-4 bg-muted-bg'>
                    <div className='px-1 space-y-1'>
                        {summaryRows.map((item) => (
                            <div key={item.name} className='flex items-center justify-between gap-2 text-sm'>
                                <h1 className='text-muted-text capitalize'>{item.name}</h1>
                                <p className='font-bold font-dot'>{item.is}</p>
                            </div>
                        ))}
                    </div>

                    <div className='border-t border-border-20 pt-3 mt-3 px-1'>
                        <p className='font-bold font-dot text-sm pb-2'>Grade Breakdown</p>

                        <div className='grid grid-cols-2 gap-1.5'>
                            {gradeEntries.map((item) => (
                                <div key={item.name} className='flex items-center justify-between gap-2 text-sm border border-border-10 p-1.5 px-2.5 rounded-xl bg-bg cursor-default'>
                                    <div className='flex items-center gap-2'>
                                        <div className='w-2 h-2 rounded-full shrink-0' style={{ backgroundColor: colors[item.name] || accent }} />
                                        <h1 className='text-muted-text text-xs font-dot'>{item.name}</h1>
                                    </div>
                                    <p className='font-bold font-dot text-xs'>
                                        {item.count} ({item.pct.toFixed(0)}%)
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}