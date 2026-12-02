import { useMemo, useState } from 'react';
import type { DailyForecastDay, TemperatureUnit } from '../types/weather';
import {
  convertWindSpeedExact,
  formatForecastDate,
  formatWindSpeed,
} from '../utils/weatherCodes';

interface WeatherAnalyticsChartsProps {
  daily: DailyForecastDay[];
  unit: TemperatureUnit;
}

const CHART_W = 540;
const CHART_H = 220;
const PAD_L = 44;
const PAD_R = 20;
const PAD_T = 20;
const PAD_B = 38;

export function WeatherAnalyticsCharts({ daily, unit }: WeatherAnalyticsChartsProps) {
  const [rainHoverIdx, setRainHoverIdx] = useState<number | null>(null);
  const [windHoverIdx, setWindHoverIdx] = useState<number | null>(null);

  const plotW = CHART_W - PAD_L - PAD_R;
  const plotH = CHART_H - PAD_T - PAD_B;

  const rainData = useMemo(() => {
    const items = daily.map((d, idx) => {
      const { dayLabel, dateLabel } = formatForecastDate(d.date, idx);
      return {
        date: d.date,
        dayLabel,
        dateLabel,
        mm: Number(d.precipitationSum.toFixed(1)),
        prob: d.precipitationProbabilityMax ?? 0,
      };
    });

    const maxMm = Math.max(5, ...items.map((i) => i.mm));
    const yMax = Math.ceil(maxMm * 1.2);
    const step = plotW / Math.max(1, items.length);

    const ticks = [0, 0.5, 1].map((ratio) => {
      const val = yMax * ratio;
      return {
        value: val >= 10 ? Math.round(val) : Number(val.toFixed(1)),
        y: PAD_T + plotH - ratio * plotH,
      };
    });

    return { items, yMax, step, ticks };
  }, [daily, plotW, plotH]);

  const windData = useMemo(() => {
    const items = daily.map((d, idx) => {
      const { dayLabel, dateLabel } = formatForecastDate(d.date, idx);
      const speedVal = convertWindSpeedExact(d.windSpeedMax, unit);
      return {
        date: d.date,
        dayLabel,
        dateLabel,
        speedKmh: d.windSpeedMax,
        speedVal,
      };
    });

    const speeds = items.map((i) => i.speedVal);
    const rawMax = speeds.length ? Math.max(...speeds) : 20;
    const yMax = Math.max(10, Math.ceil(rawMax * 1.25));

    const getX = (i: number) =>
      items.length <= 1 ? PAD_L + plotW / 2 : PAD_L + (i / (items.length - 1)) * plotW;
    const getY = (val: number) =>
      PAD_T + plotH - (val / Math.max(1, yMax)) * plotH;

    const points = items.map((item, i) => ({ x: getX(i), y: getY(item.speedVal) }));
    const linePath = points
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');
    const areaPath =
      points.length > 0
        ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(PAD_T + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(PAD_T + plotH).toFixed(1)} Z`
        : '';

    const ticks = [0, 0.5, 1].map((ratio) => {
      const val = yMax * ratio;
      return {
        value: Math.round(val),
        y: PAD_T + plotH - ratio * plotH,
      };
    });

    return { items, points, linePath, areaPath, ticks };
  }, [daily, unit, plotW, plotH]);

  const activeRain =
    rainData.items[
      rainHoverIdx !== null && rainHoverIdx < rainData.items.length ? rainHoverIdx : 0
    ];
  const activeWindIdx =
    windHoverIdx !== null && windHoverIdx < windData.items.length ? windHoverIdx : 0;
  const activeWind = windData.items[activeWindIdx];
  const windUnitLabel = unit === 'F' ? 'mph' : 'km/h';

  return (
    <section
      aria-label="Rainfall and Wind Analytics"
      className="grid grid-cols-1 lg:grid-cols-2 gap-6"
    >
      {/* Rainfall Trend Chart */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 flex flex-col justify-between">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Rainfall Trend
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Daily total precipitation (mm) and rain probability (%)
            </p>
          </div>
          {activeRain && (
            <div className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
              <span>{activeRain.dayLabel}</span>
              <span className="mx-1.5 text-slate-400 dark:text-slate-600" aria-hidden="true">·</span>
              <span className="text-sky-700 dark:text-sky-400 font-medium">{activeRain.mm} mm</span>
              <span className="mx-1.5 text-slate-400 dark:text-slate-600" aria-hidden="true">·</span>
              <span>{activeRain.prob}% chance</span>
            </div>
          )}
        </div>

        <svg
          viewBox={`0 0 ${CHART_W} ${CHART_H}`}
          role="img"
          aria-label="7-day rainfall trend bar chart"
          className="w-full h-auto select-none"
          onMouseLeave={() => setRainHoverIdx(null)}
        >
          {rainData.ticks.map((tick, idx) => (
            <g key={idx}>
              <line
                x1={PAD_L}
                y1={tick.y}
                x2={CHART_W - PAD_R}
                y2={tick.y}
                className="stroke-slate-200 dark:stroke-slate-800"
                strokeWidth="1"
                strokeDasharray={idx === 0 ? undefined : '3 3'}
              />
              <text
                x={PAD_L - 8}
                y={tick.y + 4}
                textAnchor="end"
                className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono tabular-nums"
              >
                {tick.value}mm
              </text>
            </g>
          ))}

          {rainData.items.map((item, i) => {
            const centerX = PAD_L + i * rainData.step + rainData.step / 2;
            const barW = Math.min(28, rainData.step * 0.48);
            const barH = Math.max(
              item.mm > 0 ? 4 : 2,
              (item.mm / Math.max(1, rainData.yMax)) * plotH
            );
            const barY = PAD_T + plotH - barH;
            const isSelected = i === (rainHoverIdx ?? 0);

            return (
              <g key={item.date}>
                {/* Subtle probability backdrop bar */}
                <rect
                  x={centerX - barW / 2}
                  y={PAD_T + plotH - (item.prob / 100) * plotH}
                  width={barW}
                  height={(item.prob / 100) * plotH}
                  rx="3"
                  className="fill-slate-100 dark:fill-slate-800/80"
                />
                {/* Actual rainfall mm bar */}
                <rect
                  x={centerX - barW / 2}
                  y={barY}
                  width={barW}
                  height={barH}
                  rx="3"
                  className={
                    isSelected
                      ? 'fill-sky-600 dark:fill-sky-400'
                      : 'fill-sky-500/80 dark:fill-sky-500/75'
                  }
                />
                <text
                  x={centerX}
                  y={barY - 6}
                  textAnchor="middle"
                  className={`text-[10px] font-mono tabular-nums ${
                    isSelected
                      ? 'fill-sky-700 dark:fill-sky-300 font-semibold'
                      : 'fill-slate-500 dark:fill-slate-400'
                  }`}
                >
                  {item.mm}
                </text>
                <text
                  x={centerX}
                  y={CHART_H - 12}
                  textAnchor="middle"
                  className={`text-[10px] ${
                    isSelected
                      ? 'fill-slate-900 dark:fill-slate-100 font-semibold'
                      : 'fill-slate-500 dark:fill-slate-400'
                  }`}
                >
                  {item.dayLabel}
                </text>
                <rect
                  x={PAD_L + i * rainData.step}
                  y={PAD_T}
                  width={rainData.step}
                  height={plotH + PAD_B}
                  fill="transparent"
                  className="cursor-crosshair"
                  onMouseEnter={() => setRainHoverIdx(i)}
                  onClick={() => setRainHoverIdx(i)}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Wind Speed Trend Chart */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 flex flex-col justify-between">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Wind Speed Trend
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Daily peak 10m wind speed ({windUnitLabel})
            </p>
          </div>
          {activeWind && (
            <div className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
              <span>{activeWind.dayLabel}</span>
              <span className="mx-1.5 text-slate-400 dark:text-slate-600" aria-hidden="true">·</span>
              <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                {formatWindSpeed(activeWind.speedKmh, unit)}
              </span>
            </div>
          )}
        </div>

        <svg
          viewBox={`0 0 ${CHART_W} ${CHART_H}`}
          role="img"
          aria-label="7-day peak wind speed trend chart"
          className="w-full h-auto select-none"
          onMouseLeave={() => setWindHoverIdx(null)}
        >
          <defs>
            <linearGradient id="windAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#059669" stopOpacity="0.20" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {windData.ticks.map((tick, idx) => (
            <g key={idx}>
              <line
                x1={PAD_L}
                y1={tick.y}
                x2={CHART_W - PAD_R}
                y2={tick.y}
                className="stroke-slate-200 dark:stroke-slate-800"
                strokeWidth="1"
                strokeDasharray={idx === 0 ? undefined : '3 3'}
              />
              <text
                x={PAD_L - 8}
                y={tick.y + 4}
                textAnchor="end"
                className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono tabular-nums"
              >
                {tick.value}
              </text>
            </g>
          ))}

          {windData.areaPath && <path d={windData.areaPath} fill="url(#windAreaGrad)" />}

          {windData.points[activeWindIdx] && (
            <line
              x1={windData.points[activeWindIdx].x}
              y1={PAD_T}
              x2={windData.points[activeWindIdx].x}
              y2={PAD_T + plotH}
              className="stroke-slate-400 dark:stroke-slate-600"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
          )}

          {windData.linePath && (
            <path
              d={windData.linePath}
              fill="none"
              stroke="#059669"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {windData.items.map((item, i) => {
            const pt = windData.points[i];
            const isSelected = i === activeWindIdx;
            const colWidth = plotW / Math.max(1, windData.items.length - 1);

            return (
              <g key={item.date}>
                <text
                  x={pt.x}
                  y={pt.y - 9}
                  textAnchor="middle"
                  className={`text-[10px] font-mono tabular-nums ${
                    isSelected
                      ? 'fill-emerald-700 dark:fill-emerald-300 font-semibold'
                      : 'fill-slate-500 dark:fill-slate-400'
                  }`}
                >
                  {Math.round(item.speedVal)}
                </text>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isSelected ? 4.5 : 3}
                  className="fill-white dark:fill-slate-900"
                  stroke="#059669"
                  strokeWidth="2.2"
                />
                <text
                  x={pt.x}
                  y={CHART_H - 12}
                  textAnchor="middle"
                  className={`text-[10px] ${
                    isSelected
                      ? 'fill-slate-900 dark:fill-slate-100 font-semibold'
                      : 'fill-slate-500 dark:fill-slate-400'
                  }`}
                >
                  {item.dayLabel}
                </text>
                <rect
                  x={pt.x - colWidth / 2}
                  y={PAD_T}
                  width={colWidth}
                  height={plotH + PAD_B}
                  fill="transparent"
                  className="cursor-crosshair"
                  onMouseEnter={() => setWindHoverIdx(i)}
                  onClick={() => setWindHoverIdx(i)}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
