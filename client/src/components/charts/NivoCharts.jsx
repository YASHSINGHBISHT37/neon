/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo } from 'react';
import { ResponsiveLine } from '@nivo/line';
import { ResponsiveBar } from '@nivo/bar';
import { ResponsivePie } from '@nivo/pie';

function withAlpha(hex, alphaHex) {
  if (typeof hex !== 'string') return hex;
  if (/^#[0-9a-fA-F]{6}$/.test(hex)) {
    return `${hex}${alphaHex}`;
  }
  return hex;
}

export function buildNivoTheme(activeTheme) {
  const { chart } = activeTheme;
  return {
    text: {
      fontSize: 11,
      fill: chart.tick,
      fontFamily: 'var(--font-sans, system-ui, sans-serif)',
    },
    axis: {
      domain: {
        line: {
          stroke: chart.grid,
          strokeWidth: 1,
        },
      },
      ticks: {
        line: {
          stroke: 'transparent',
          strokeWidth: 0,
        },
        text: {
          fontSize: 11,
          fill: chart.tick,
          fontFamily: 'var(--font-mono, ui-monospace, monospace)',
        },
      },
      legend: {
        text: {
          fontSize: 11,
          fill: chart.tick,
        },
      },
    },
    grid: {
      line: {
        stroke: chart.grid,
        strokeWidth: 1,
        strokeDasharray: '3 3',
      },
    },
    crosshair: {
      line: {
        stroke: chart.tick,
        strokeWidth: 1,
        strokeOpacity: 0.45,
        strokeDasharray: '4 4',
      },
    },
    tooltip: {
      container: {
        background: chart.tooltipBg,
        color: chart.tooltipText,
        border: `1px solid ${chart.tooltipBorder}`,
        borderRadius: '10px',
        boxShadow: '0 8px 24px rgba(15, 23, 42, 0.14)',
        fontSize: '12px',
        padding: '8px 10px',
      },
    },
  };
}

function TooltipShell({ activeTheme, children }) {
  return (
    <div
      className="rounded-[10px] border px-3 py-2 text-[12px] shadow-lg"
      style={{
        backgroundColor: activeTheme.chart.tooltipBg,
        borderColor: activeTheme.chart.tooltipBorder,
        color: activeTheme.chart.tooltipText,
      }}
    >
      {children}
    </div>
  );
}

/**
 * Shared Nivo Line / Area chart with optional per-series area fill and dashed styling.
 */
export function NivoLineChart({
  series,
  activeTheme,
  yMin = 0,
  yMax = 10,
  yDecimals = 2,
  ySuffix = '',
  areaSeriesIds = [],
  dashedSeriesIds = [],
  margin = { top: 12, right: 16, bottom: 26, left: 36 },
  pointSize = 7,
  gridYValues,
}) {
  const nivoTheme = useMemo(() => buildNivoTheme(activeTheme), [activeTheme]);
  const areaSet = useMemo(() => new Set(areaSeriesIds), [areaSeriesIds]);
  const dashedSet = useMemo(() => new Set(dashedSeriesIds), [dashedSeriesIds]);

  const StyledAreasLayer = useMemo(() => {
    if (areaSet.size === 0) return null;
    return function CustomAreas({ series: computedSeries, areaGenerator }) {
      return (
        <g>
          {computedSeries
            .filter((s) => areaSet.has(s.id))
            .map((s) => {
              const gradId = `nivoArea_${String(s.id).replace(/[^a-zA-Z0-9_-]/g, '_')}`;
              const path = areaGenerator(
                s.data.map((d) => ({ x: d.position.x, y: d.position.y }))
              );
              if (!path) return null;
              return (
                <g key={s.id}>
                  <defs>
                    <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={s.color} stopOpacity={0.22} />
                      <stop offset="95%" stopColor={s.color} stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <path d={path} fill={`url(#${gradId})`} />
                </g>
              );
            })}
        </g>
      );
    };
  }, [areaSet]);

  const StyledLinesLayer = useMemo(() => {
    return function CustomLines({ series: computedSeries, lineGenerator }) {
      return (
        <g>
          {computedSeries.map((s) => {
            const isDashed = dashedSet.has(s.id);
            const path = lineGenerator(
              s.data.map((d) => ({ x: d.position.x, y: d.position.y }))
            );
            if (!path) return null;
            return (
              <path
                key={s.id}
                d={path}
                fill="none"
                stroke={s.color}
                strokeWidth={isDashed ? 2 : 2.5}
                strokeDasharray={isDashed ? '5 5' : undefined}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            );
          })}
        </g>
      );
    };
  }, [dashedSet]);

  const layers = useMemo(() => {
    const list = ['grid', 'markers', 'axes'];
    if (StyledAreasLayer) list.push(StyledAreasLayer);
    list.push(StyledLinesLayer, 'crosshair', 'slices', 'points', 'mesh', 'legends');
    return list;
  }, [StyledAreasLayer, StyledLinesLayer]);

  const hasPoints = series.some((s) => Array.isArray(s.data) && s.data.length > 0);
  if (!hasPoints) return null;

  return (
    <ResponsiveLine
      data={series}
      theme={nivoTheme}
      colors={(s) => s.color || activeTheme.chart.primary}
      margin={margin}
      xScale={{ type: 'point' }}
      yScale={{ type: 'linear', min: yMin, max: yMax, stacked: false }}
      curve="monotoneX"
      enableGridX={false}
      enableGridY={true}
      gridYValues={gridYValues}
      axisTop={null}
      axisRight={null}
      axisBottom={{
        tickSize: 0,
        tickPadding: 10,
      }}
      axisLeft={{
        tickSize: 0,
        tickPadding: 8,
        tickValues: gridYValues,
      }}
      pointSize={pointSize}
      pointColor={({ series: s }) =>
        dashedSet.has(s.id) ? activeTheme.vars.surface : s.color
      }
      pointBorderWidth={2}
      pointBorderColor={{ from: 'seriesColor' }}
      enableSlices="x"
      enableTouchCrosshair={true}
      useMesh={true}
      animate={true}
      motionConfig="gentle"
      layers={layers}
      sliceTooltip={({ slice }) => {
        const xLabel = slice.points[0]?.data?.xFormatted ?? '';
        return (
          <TooltipShell activeTheme={activeTheme}>
            <div className="mb-1 text-[11px] font-semibold opacity-75">
              {xLabel}
            </div>
            <div className="space-y-1">
              {slice.points.map((pt) => {
                const rawY = pt.data?.y;
                const valText =
                  typeof rawY === 'number'
                    ? `${rawY.toFixed(yDecimals)}${ySuffix}`
                    : '—';
                return (
                  <div
                    key={pt.id}
                    className="flex items-center justify-between gap-4"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: pt.seriesColor }}
                      />
                      <span className="max-w-[160px] truncate">{pt.seriesId}</span>
                    </span>
                    <span className="font-mono font-semibold tabular-nums">
                      {valText}
                    </span>
                  </div>
                );
              })}
            </div>
          </TooltipShell>
        );
      }}
    />
  );
}

/**
 * Interactive Nivo Donut chart for grade distribution filtering.
 */
export function NivoDonutChart({
  data,
  activeTheme,
  selectedId,
  onSelect,
}) {
  const nivoTheme = useMemo(() => buildNivoTheme(activeTheme), [activeTheme]);

  const pieData = useMemo(
    () =>
      data.map((d) => ({
        id: d.grade,
        label: `Grade ${d.grade}`,
        value: d.count,
        color:
          !selectedId || selectedId === d.grade
            ? d.color
            : withAlpha(d.color, '40'),
      })),
    [data, selectedId]
  );

  if (!data || data.length === 0) return null;

  return (
    <ResponsivePie
      data={pieData}
      theme={nivoTheme}
      margin={{ top: 6, right: 6, bottom: 6, left: 6 }}
      innerRadius={0.66}
      padAngle={2}
      cornerRadius={3}
      activeOuterRadiusOffset={4}
      colors={(d) => d.data.color}
      borderWidth={0}
      enableArcLabels={false}
      enableArcLinkLabels={false}
      animate={true}
      motionConfig="gentle"
      onClick={(datum) => {
        if (onSelect && datum?.id) {
          onSelect(String(datum.id));
        }
      }}
      tooltip={({ datum }) => (
        <TooltipShell activeTheme={activeTheme}>
          <div className="flex items-center gap-2 whitespace-nowrap">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: datum.color }}
            />
            <span className="font-semibold">{datum.label}</span>
            <span className="font-mono opacity-80 tabular-nums">
              {datum.value} {datum.value === 1 ? 'paper' : 'papers'}
            </span>
          </div>
        </TooltipShell>
      )}
    />
  );
}

/**
 * Nivo Stacked Bar chart for Internal vs. External subject score composition.
 */
export function NivoStackedBarChart({
  data,
  activeTheme,
  passThreshold = 40,
}) {
  const nivoTheme = useMemo(() => buildNivoTheme(activeTheme), [activeTheme]);

  if (!data || data.length === 0) return null;

  return (
    <ResponsiveBar
      data={data}
      keys={['internal', 'external']}
      indexBy="code"
      theme={nivoTheme}
      margin={{
        top: 10,
        right: 12,
        bottom: data.length > 8 ? 36 : 26,
        left: 34,
      }}
      padding={0.34}
      groupMode="stacked"
      valueScale={{ type: 'linear', min: 0, max: 100 }}
      indexScale={{ type: 'band', round: true }}
      colors={({ id }) =>
        id === 'internal'
          ? activeTheme.chart.secondary
          : activeTheme.chart.primary
      }
      borderRadius={3}
      enableGridX={false}
      enableGridY={true}
      gridYValues={[0, 25, 40, 50, 75, 100]}
      enableLabel={false}
      axisTop={null}
      axisRight={null}
      axisBottom={{
        tickSize: 0,
        tickPadding: 8,
        tickRotation: data.length > 8 ? -24 : 0,
      }}
      axisLeft={{
        tickSize: 0,
        tickPadding: 8,
        tickValues: [0, 25, 50, 75, 100],
      }}
      markers={[
        {
          axis: 'y',
          value: passThreshold,
          lineStyle: {
            stroke: activeTheme.vars.danger,
            strokeWidth: 1.5,
            strokeDasharray: '4 4',
          },
        },
      ]}
      animate={true}
      motionConfig="gentle"
      tooltip={({ indexValue, data: row }) => (
        <TooltipShell activeTheme={activeTheme}>
          <div className="max-w-[230px]">
            <div className="truncate font-semibold">{row.name || indexValue}</div>
            <div className="mb-1.5 font-mono text-[10.5px] opacity-70">
              {indexValue}
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: activeTheme.chart.secondary }}
                  />
                  Internal
                </span>
                <span className="font-mono font-semibold tabular-nums">
                  {row.internal}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: activeTheme.chart.primary }}
                  />
                  External
                </span>
                <span className="font-mono font-semibold tabular-nums">
                  {row.external}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-[var(--t-border)] pt-1 font-semibold">
                <span>Total</span>
                <span className="font-mono tabular-nums">{row.total}/100</span>
              </div>
            </div>
          </div>
        </TooltipShell>
      )}
    />
  );
}
