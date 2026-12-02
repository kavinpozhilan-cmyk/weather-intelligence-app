import { useMemo, useState } from 'react';
import type { DailyForecastDay, HourlyPoint, TemperatureUnit } from '../types/weather';
import {
  convertTemperatureExact,
  formatForecastDate,
  formatTemperature,
  getWeatherCondition,
} from '../utils/weatherCodes';

interface TemperatureChartProps {
  daily: DailyForecastDay[];
  hourly: HourlyPoint[];
  unit: TemperatureUnit;
}

type ChartMode = '7day' | '24hour';

const SVG_WIDTH = 760;
const SVG_HEIGHT = 280;
const PAD_LEFT = 48;
const PAD_RIGHT = 24;
const PAD_TOP = 24;
const PAD_BOTTOM = 44;

function buildLinePath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  return points
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');
}

function buildAreaBetweenPath(
  upper: Array<{ x: number; y: number }>,
  lower: Array<{ x: number; y: number }>
): string {
  if (upper.length === 0 || lower.length === 0) return '';
  const topPart = upper
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');
  const bottomPart = [...lower]
    .reverse()
    .map((pt) => `L ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');
  return `${topPart} ${bottomPart} Z`;
}

export function TemperatureChart({ daily, hourly, unit }: TemperatureChartProps) {
  const [mode, setMode] = useState<ChartMode>('7day');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const plotW = SVG_WIDTH - PAD_LEFT - PAD_RIGHT;
  const plotH = SVG_HEIGHT - PAD_TOP - PAD_BOTTOM;

  const sevenDayData = useMemo(() => {
    const items = daily.map((d, index) => {
      const { dayLabel, dateLabel } = formatForecastDate(d.date, index);
      const maxVal = convertTemperatureExact(d.tempMax, unit);
      const minVal = convertTemperatureExact(d.tempMin, unit);
      const cond = getWeatherCondition(d.weatherCode);
      return {
        ...d,
        dayLabel,
        dateLabel,
        maxVal,
        minVal,
        conditionLabel: cond.label,
      };
    });

    const allTemps = items.flatMap((i) => [i.maxVal, i.minVal]);
    const rawMin = allTemps.length ? Math.min(...allTemps) : 0;
    const rawMax = allTemps.length ? Math.max(...allTemps) : 30;
    const span = Math.max(4, rawMax - rawMin);
    const yMin = Math.floor(rawMin - span * 0.15);
    const yMax = Math.ceil(rawMax + span * 0.15);

    const getX = (i: number) =>
      items.length <= 1 ? PAD_LEFT + plotW / 2 : PAD_LEFT + (i / (items.length - 1)) * plotW;
    const getY = (val: number) =>
      PAD_TOP + plotH - ((val - yMin) / Math.max(1, yMax - yMin)) * plotH;

    const maxPoints = items.map((item, i) => ({ x: getX(i), y: getY(item.maxVal) }));
    const minPoints = items.map((item, i) => ({ x: getX(i), y: getY(item.minVal) }));

    const ticks = Array.from({ length: 5 }, (_, i) => {
      const ratio = i / 4;
      const val = yMin + (yMax - yMin) * ratio;
      return { value: Math.round(val), y: getY(val) };
    });

    return { items, maxPoints, minPoints, ticks };
  }, [daily, unit, plotW, plotH]);

  const hourlyData = useMemo(() => {
    const items = hourly.map((h) => {
      const timePart = h.time.split('T')[1] ?? '00:00';
      const hourNum = Number(timePart.split(':')[0]);
      const hourLabel =
        hourNum === 0
          ? '12 AM'
          : hourNum === 12
            ? '12 PM'
            : hourNum > 12
              ? `${hourNum - 12} PM`
              : `${hourNum} AM`;
      const tempVal = convertTemperatureExact(h.temperature, unit);
      return {
        ...h,
        hourLabel,
        tempVal,
        conditionLabel: getWeatherCondition(h.weatherCode).label,
      };
    });

    const temps = items.map((i) => i.tempVal);
    const rawMin = temps.length ? Math.min(...temps) : 0;
    const rawMax = temps.length ? Math.max(...temps) : 30;
    const span = Math.max(4, rawMax - rawMin);
    const yMin = Math.floor(rawMin - span * 0.2);
    const yMax = Math.ceil(rawMax + span * 0.15);

    const getX = (i: number) =>
      items.length <= 1 ? PAD_LEFT + plotW / 2 : PAD_LEFT + (i / (items.length - 1)) * plotW;
    const getY = (val: number) =>
      PAD_TOP + plotH - ((val - yMin) / Math.max(1, yMax - yMin)) * plotH;

    const points = items.map((item, i) => ({ x: getX(i), y: getY(item.tempVal) }));
    const baseline = points.map((p) => ({ x: p.x, y: PAD_TOP + plotH }));

    const ticks = Array.from({ length: 5 }, (_, i) => {
      const ratio = i / 4;
      const val = yMin + (yMax - yMin) * ratio;
      return { value: Math.round(val), y: getY(val) };
    });

    return { items, points, baseline, ticks };
  }, [hourly, unit, plotW, plotH]);

  const activeDataCount =
    mode === '7day' ? sevenDayData.items.length : hourlyData.items.length;

  const activeIdx =
    hoveredIdx !== null && hoveredIdx >= 0 && hoveredIdx < activeDataCount
      ? hoveredIdx
      : 0;

  return (
    <section
      aria-label="Daily Temperature Trend"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 flex flex-col justify-between flex-1"
    >
      {/* Chart Header + Segmented View Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100">
            Daily Temperature Trend
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {mode === '7day'
              ? `Daily high and low range across the 7-day forecast (°${unit})`
              : `Next 24-hour temperature curve and rain probability (°${unit})`}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              setMode('7day');
              setHoveredIdx(null);
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === '7day'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            7-Day Range
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('24hour');
              setHoveredIdx(null);
            }}
            disabled={hourly.length === 0}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 ${
              mode === '24hour'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            24-Hour Curve
          </button>
        </div>
      </div>

      {/* Selected / Hovered Point Readout Strip */}
      <div className="mb-3 px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 rounded-lg flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs">
        {mode === '7day' && sevenDayData.items[activeIdx] ? (
          <>
            <div className="flex items-center gap-2 font-medium text-slate-900 dark:text-slate-100">
              <span>{sevenDayData.items[activeIdx].dayLabel}</span>
              <span className="text-slate-400 dark:text-slate-600" aria-hidden="true">·</span>
              <span className="text-slate-600 dark:text-slate-300">{sevenDayData.items[activeIdx].dateLabel}</span>
              <span className="text-slate-400 dark:text-slate-600" aria-hidden="true">·</span>
              <span className="text-slate-700 dark:text-slate-200">{sevenDayData.items[activeIdx].conditionLabel}</span>
            </div>
            <div className="flex items-center gap-4 font-mono tabular-nums">
              <span className="text-amber-700 dark:text-amber-400 font-medium">
                High {formatTemperature(sevenDayData.items[activeIdx].tempMax, unit)}°{unit}
              </span>
              <span className="text-sky-700 dark:text-sky-400 font-medium">
                Low {formatTemperature(sevenDayData.items[activeIdx].tempMin, unit)}°{unit}
              </span>
              {sevenDayData.items[activeIdx].precipitationProbabilityMax !== null && (
                <span className="text-slate-600 dark:text-slate-300">
                  Rain {sevenDayData.items[activeIdx].precipitationProbabilityMax}%
                </span>
              )}
            </div>
          </>
        ) : hourlyData.items[activeIdx] ? (
          <>
            <div className="flex items-center gap-2 font-medium text-slate-900 dark:text-slate-100">
              <span className="font-mono tabular-nums">{hourlyData.items[activeIdx].hourLabel}</span>
              <span className="text-slate-400 dark:text-slate-600" aria-hidden="true">·</span>
              <span className="text-slate-700 dark:text-slate-200">{hourlyData.items[activeIdx].conditionLabel}</span>
            </div>
            <div className="flex items-center gap-4 font-mono tabular-nums">
              <span className="text-sky-700 dark:text-sky-400 font-medium">
                Temp {formatTemperature(hourlyData.items[activeIdx].temperature, unit)}°{unit}
              </span>
              {hourlyData.items[activeIdx].precipitationProbability !== null && (
                <span className="text-slate-600 dark:text-slate-300">
                  Rain {hourlyData.items[activeIdx].precipitationProbability}%
                </span>
              )}
            </div>
          </>
        ) : null}
      </div>

      {/* Responsive SVG Chart */}
      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          role="img"
          aria-label={
            mode === '7day'
              ? '7-day high and low temperature trend chart'
              : '24-hour temperature and precipitation trend chart'
          }
          className="w-full h-auto select-none touch-pan-y"
          onMouseLeave={() => setHoveredIdx(null)}
        >
          <defs>
            <linearGradient id="tempBandGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#d97706" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0.10" />
            </linearGradient>
            <linearGradient id="hourlyAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284c7" stopOpacity="0.20" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal Gridlines & Y-Axis Labels */}
          {(mode === '7day' ? sevenDayData.ticks : hourlyData.ticks).map((tick, idx) => (
            <g key={idx}>
              <line
                x1={PAD_LEFT}
                y1={tick.y}
                x2={SVG_WIDTH - PAD_RIGHT}
                y2={tick.y}
                className="stroke-slate-200 dark:stroke-slate-800"
                strokeWidth="1"
                strokeDasharray={idx === 0 ? undefined : '3 3'}
              />
              <text
                x={PAD_LEFT - 10}
                y={tick.y + 4}
                textAnchor="end"
                className="fill-slate-500 dark:fill-slate-400 text-[11px] font-mono tabular-nums"
              >
                {tick.value}°
              </text>
            </g>
          ))}

          {mode === '7day' ? (
            <>
              <path
                d={buildAreaBetweenPath(sevenDayData.maxPoints, sevenDayData.minPoints)}
                fill="url(#tempBandGrad)"
              />

              {sevenDayData.maxPoints[activeIdx] && (
                <line
                  x1={sevenDayData.maxPoints[activeIdx].x}
                  y1={PAD_TOP}
                  x2={sevenDayData.maxPoints[activeIdx].x}
                  y2={PAD_TOP + plotH}
                  className="stroke-slate-400 dark:stroke-slate-600"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
              )}

              <path
                d={buildLinePath(sevenDayData.maxPoints)}
                fill="none"
                stroke="#d97706"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={buildLinePath(sevenDayData.minPoints)}
                fill="none"
                stroke="#0284c7"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {sevenDayData.items.map((item, i) => {
                const maxPt = sevenDayData.maxPoints[i];
                const minPt = sevenDayData.minPoints[i];
                const isSelected = i === activeIdx;
                const colWidth = plotW / Math.max(1, sevenDayData.items.length - 1);

                return (
                  <g key={item.date}>
                    <text
                      x={maxPt.x}
                      y={maxPt.y - 9}
                      textAnchor="middle"
                      className={`text-[11px] font-mono tabular-nums ${
                        isSelected
                          ? 'fill-amber-700 dark:fill-amber-400 font-semibold'
                          : 'fill-slate-600 dark:fill-slate-300'
                      }`}
                    >
                      {formatTemperature(item.tempMax, unit)}°
                    </text>
                    <text
                      x={minPt.x}
                      y={minPt.y + 17}
                      textAnchor="middle"
                      className={`text-[11px] font-mono tabular-nums ${
                        isSelected
                          ? 'fill-sky-700 dark:fill-sky-400 font-semibold'
                          : 'fill-slate-500 dark:fill-slate-400'
                      }`}
                    >
                      {formatTemperature(item.tempMin, unit)}°
                    </text>

                    <circle
                      cx={maxPt.x}
                      cy={maxPt.y}
                      r={isSelected ? 5 : 3.5}
                      className="fill-white dark:fill-slate-900"
                      stroke="#d97706"
                      strokeWidth="2.5"
                    />
                    <circle
                      cx={minPt.x}
                      cy={minPt.y}
                      r={isSelected ? 5 : 3.5}
                      className="fill-white dark:fill-slate-900"
                      stroke="#0284c7"
                      strokeWidth="2.5"
                    />

                    <text
                      x={maxPt.x}
                      y={SVG_HEIGHT - 16}
                      textAnchor="middle"
                      className={`text-[11px] ${
                        isSelected
                          ? 'fill-slate-900 dark:fill-slate-100 font-semibold'
                          : 'fill-slate-500 dark:fill-slate-400'
                      }`}
                    >
                      {item.dayLabel}
                    </text>

                    <rect
                      x={maxPt.x - colWidth / 2}
                      y={PAD_TOP}
                      width={colWidth}
                      height={plotH + PAD_BOTTOM}
                      fill="transparent"
                      className="cursor-crosshair"
                      onMouseEnter={() => setHoveredIdx(i)}
                      onClick={() => setHoveredIdx(i)}
                    />
                  </g>
                );
              })}
            </>
          ) : (
            <>
              {hourlyData.items.map((item, i) => {
                const pt = hourlyData.points[i];
                const prob = item.precipitationProbability ?? 0;
                const barH = (prob / 100) * (plotH * 0.35);
                const barW = Math.max(6, plotW / Math.max(1, hourlyData.items.length) - 6);
                return (
                  <rect
                    key={`bar-${item.time}`}
                    x={pt.x - barW / 2}
                    y={PAD_TOP + plotH - barH}
                    width={barW}
                    height={barH}
                    rx="2"
                    fill="#38bdf8"
                    fillOpacity="0.28"
                  />
                );
              })}

              <path
                d={buildAreaBetweenPath(hourlyData.points, hourlyData.baseline)}
                fill="url(#hourlyAreaGrad)"
              />
              <path
                d={buildLinePath(hourlyData.points)}
                fill="none"
                stroke="#0284c7"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {hourlyData.points[activeIdx] && (
                <line
                  x1={hourlyData.points[activeIdx].x}
                  y1={PAD_TOP}
                  x2={hourlyData.points[activeIdx].x}
                  y2={PAD_TOP + plotH}
                  className="stroke-slate-400 dark:stroke-slate-600"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
              )}

              {hourlyData.items.map((item, i) => {
                const pt = hourlyData.points[i];
                const isSelected = i === activeIdx;
                const colWidth = plotW / Math.max(1, hourlyData.items.length - 1);
                const showTick = i % 3 === 0 || i === hourlyData.items.length - 1;

                return (
                  <g key={item.time}>
                    {(isSelected || i % 4 === 0) && (
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isSelected ? 5 : 3}
                        className="fill-white dark:fill-slate-900"
                        stroke="#0284c7"
                        strokeWidth="2.5"
                      />
                    )}
                    {showTick && (
                      <text
                        x={pt.x}
                        y={SVG_HEIGHT - 16}
                        textAnchor="middle"
                        className={`text-[10px] font-mono ${
                          isSelected
                            ? 'fill-slate-900 dark:fill-slate-100 font-semibold'
                            : 'fill-slate-500 dark:fill-slate-400'
                        }`}
                      >
                        {item.hourLabel}
                      </text>
                    )}
                    <rect
                      x={pt.x - colWidth / 2}
                      y={PAD_TOP}
                      width={colWidth}
                      height={plotH + PAD_BOTTOM}
                      fill="transparent"
                      className="cursor-crosshair"
                      onMouseEnter={() => setHoveredIdx(i)}
                      onClick={() => setHoveredIdx(i)}
                    />
                  </g>
                );
              })}
            </>
          )}
        </svg>
      </div>

      {/* Legend */}
      <div className="mt-2 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
        {mode === '7day' ? (
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-0.5 bg-amber-600 inline-block" aria-hidden="true" />
              <span>Daily High (°{unit})</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-0.5 bg-sky-600 inline-block" aria-hidden="true" />
              <span>Daily Low (°{unit})</span>
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-0.5 bg-sky-600 inline-block" aria-hidden="true" />
              <span>Hourly Temperature (°{unit})</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-sky-400/40 rounded-xs inline-block" aria-hidden="true" />
              <span>Precipitation Probability (%)</span>
            </span>
          </div>
        )}
        <span>Hover or tap points to inspect exact values</span>
      </div>
    </section>
  );
}
