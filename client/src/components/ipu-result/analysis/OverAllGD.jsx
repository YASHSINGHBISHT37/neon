import React, { useState, useEffect } from 'react'
import { ResponsiveLine } from '@nivo/line'

export default function OverAllGD({ semesterSummaries = [] }) {
    const [isDark, setIsDark] = useState(() =>
        document.documentElement.classList.contains('dark')
    )
    const [btn, setBtn] = useState('SGPA')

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

    const accent = isDark ? '#1447E6' : '#FE330A'

    const data = [
        {
            id: btn === 'SGPA' ? 'SGPA' : 'Percentage',
            data: semesterSummaries.map((item) => ({
                x: item.label,
                y: btn === 'SGPA' ? Number(item.sgpa.toFixed(2)) : Number(item.percentage.toFixed(2)),
            })),
        },
    ]

    return (
        <div className='w-full min-w-0 h-full'>
            <div className='mb-4 flex flex-wrap items-end justify-between gap-3'>
                <div>
                    <h1 className='font-bold font-dot tracking-tight text-3xl capitalize'>Performance Trend</h1>
                    <p className='text-xs md:text-sm text-muted-text'>
                        Semester-wise {btn === 'SGPA' ? 'SGPA' : 'percentage'} progression
                    </p>
                </div>

                <div className='border border-border-20 p-1 rounded-full bg-muted-bg flex w-fit items-center gap-1'>
                    <button
                        type="button"
                        onClick={() => setBtn('SGPA')}
                        className={`px-3 py-1 rounded-full text-xs font-dot transition-all duration-150 cursor-pointer ${
                            btn === 'SGPA' ? 'bg-accent text-white' : 'text-muted-text hover:text-text'
                        }`}
                    >
                        SGPA
                    </button>

                    <button
                        type="button"
                        onClick={() => setBtn('%')}
                        className={`px-3 py-1 rounded-full text-xs font-dot transition-all duration-150 cursor-pointer ${
                            btn === '%' ? 'bg-accent text-white' : 'text-muted-text hover:text-text'
                        }`}
                    >
                        Percentage
                    </button>
                </div>
            </div>

            <div className='w-full h-60 md:h-68 border border-border-10 rounded-3xl bg-muted-bg p-2'>
                <ResponsiveLine
                    data={data}
                    margin={{ top: 24, right: 24, bottom: 36, left: 42 }}
                    colors={[accent]}
                    xScale={{ type: 'point' }}
                    yScale={{
                        type: 'linear',
                        min: btn === 'SGPA' ? 5 : 40,
                        max: btn === 'SGPA' ? 10 : 100,
                        stacked: false,
                        reverse: false,
                    }}
                    curve="monotoneX"
                    lineWidth={2.5}
                    enableArea={true}
                    areaOpacity={1}
                    defs={[
                        {
                            id: 'gradeAreaGradient',
                            type: 'linearGradient',
                            colors: [
                                { offset: 0, color: accent, opacity: 0.45 },
                                { offset: 55, color: accent, opacity: 0.14 },
                                { offset: 100, color: accent, opacity: 0 },
                            ],
                        },
                    ]}
                    fill={[{ match: '*', id: 'gradeAreaGradient' }]}
                    enablePoints={true}
                    pointSize={9}
                    pointColor={accent}
                    pointBorderWidth={2}
                    pointBorderColor={isDark ? '#121212' : '#ffffff'}
                    enableGridX={false}
                    enableGridY={true}
                    gridYValues={5}
                    axisBottom={{ tickSize: 0, tickPadding: 10 }}
                    axisLeft={{ tickSize: 0, tickPadding: 8, tickValues: 5 }}
                    axisTop={null}
                    axisRight={null}
                    enableCrosshair={true}
                    crosshairType="x"
                    enableTouchCrosshair={true}
                    useMesh={true}
                    animate={true}
                    motionConfig="gentle"
                    tooltip={({ point }) => (
                        <div className='bg-bg/90 text-text border border-border-20 rounded-xl px-3 py-2 shadow-lg backdrop-blur-sm flex items-center gap-2 w-max whitespace-nowrap'>
                            <div className='w-2 h-2 rounded-full shrink-0' style={{ backgroundColor: accent }} />
                            <p className='text-xs font-dot'>{point.data.xFormatted}</p>
                            <p className='text-xs font-bold font-dot text-accent'>
                                {point.data.yFormatted}{btn === '%' ? '%' : ' SGPA'}
                            </p>
                        </div>
                    )}
                    theme={{
                        background: 'transparent',
                        text: {
                            fill: isDark ? '#aaa' : '#555',
                            fontSize: 12,
                            fontFamily: 'dot',
                        },
                        axis: {
                            ticks: {
                                text: { fill: isDark ? '#999' : '#666' },
                            },
                        },
                        grid: {
                            line: {
                                stroke: isDark ? '#ffffff18' : '#00000018',
                                strokeDasharray: '3 3',
                            },
                        },
                        crosshair: {
                            line: {
                                stroke: accent,
                                strokeWidth: 1,
                                strokeDasharray: '5 5',
                            },
                        },
                    }}
                />
            </div>
        </div>
    )
}