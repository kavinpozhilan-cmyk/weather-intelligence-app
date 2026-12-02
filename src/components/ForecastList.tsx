import { Droplets, Wind } from 'lucide-react';
import type { DailyForecastDay, TemperatureUnit } from '../types/weather';
import {
  formatForecastDate,
  formatTemperature,
  formatWindSpeed,
  getWeatherCondition,
} from '../utils/weatherCodes';
import { WeatherIcon } from './WeatherIcon';

interface ForecastListProps {
  daily: DailyForecastDay[];
  unit: TemperatureUnit;
}

export function ForecastList({ daily, unit }: ForecastListProps) {
  const weekMin = daily.length > 0 ? Math.min(...daily.map((d) => d.tempMin)) : 0;
  const weekMax = daily.length > 0 ? Math.max(...daily.map((d) => d.tempMax)) : 30;
  const totalSpan = Math.max(1, weekMax - weekMin);

  return (
    <section
      aria-label="7-Day Weather Forecast"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 flex-1"
    >
      <div className="flex items-baseline justify-between gap-4 mb-4">
        <div>
          <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100">
            7-Day Forecast
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Date, condition, rain chance, wind speed, and min/max temperatures
          </p>
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums whitespace-nowrap shrink-0">
          {daily.length} days
        </span>
      </div>

      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        {daily.map((day, idx) => {
          const { dayLabel, dateLabel } = formatForecastDate(day.date, idx);
          const condition = getWeatherCondition(day.weatherCode);
          const minDisplay = formatTemperature(day.tempMin, unit);
          const maxDisplay = formatTemperature(day.tempMax, unit);
          const windDisplay = formatWindSpeed(day.windSpeedMax, unit);

          const leftPercent = ((day.tempMin - weekMin) / totalSpan) * 100;
          const widthPercent = Math.max(8, ((day.tempMax - day.tempMin) / totalSpan) * 100);

          return (
            <div
              key={day.date}
              className="py-3 first:pt-1 last:pb-1 grid grid-cols-[minmax(82px,1fr)_minmax(100px,1.2fr)_auto] sm:grid-cols-[100px_1.2fr_60px_76px_1.1fr] items-center gap-2.5 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 -mx-2 px-2 rounded-lg transition-colors"
            >
              {/* Date column */}
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                  {dayLabel}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  {dateLabel}
                </p>
              </div>

              {/* Condition column */}
              <div className="flex items-center gap-2 min-w-0">
                <WeatherIcon kind={condition.icon} className="w-5 h-5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 truncate">
                    {condition.label}
                  </p>
                  <p className="sm:hidden text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    {day.precipitationProbabilityMax !== null ? `${day.precipitationProbabilityMax}% rain · ` : ''}
                    {windDisplay}
                  </p>
                </div>
              </div>

              {/* Rain probability (desktop) */}
              <div className="hidden sm:flex items-center justify-end gap-1 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                {day.precipitationProbabilityMax !== null ? (
                  <>
                    <Droplets className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" aria-hidden="true" />
                    <span>{day.precipitationProbabilityMax}%</span>
                  </>
                ) : (
                  <span>—</span>
                )}
              </div>

              {/* Wind speed (desktop) */}
              <div className="hidden sm:flex items-center justify-end gap-1 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums whitespace-nowrap">
                <Wind className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" aria-hidden="true" />
                <span>{windDisplay}</span>
              </div>

              {/* Thermal range bar + Min / Max */}
              <div className="flex items-center justify-end gap-2">
                <span className="text-xs sm:text-sm font-mono tabular-nums text-slate-500 dark:text-slate-400 w-8 text-right">
                  {minDisplay}°
                </span>

                <div
                  className="hidden md:block w-16 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full relative overflow-hidden shrink-0"
                  aria-hidden="true"
                >
                  <div
                    className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-sky-500 to-amber-500"
                    style={{
                      left: `${Math.max(0, Math.min(92, leftPercent))}%`,
                      width: `${Math.min(100 - leftPercent, widthPercent)}%`,
                    }}
                  />
                </div>

                <span className="text-xs sm:text-sm font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 w-8 text-right">
                  {maxDisplay}°
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
