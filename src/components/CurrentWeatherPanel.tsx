import type {
  CurrentWeather,
  DailyForecastDay,
  GeocodingResult,
  TemperatureUnit,
} from '../types/weather';
import {
  formatCompassDirection,
  formatObservationTime,
  formatPressure,
  formatTemperature,
  formatVisibility,
  formatWindSpeed,
  getWeatherCondition,
} from '../utils/weatherCodes';
import { WeatherIcon } from './WeatherIcon';

interface CurrentWeatherPanelProps {
  location: GeocodingResult;
  current: CurrentWeather;
  today?: DailyForecastDay;
  timezoneAbbreviation: string;
  unit: TemperatureUnit;
}

export function CurrentWeatherPanel({
  location,
  current,
  today,
  timezoneAbbreviation,
  unit,
}: CurrentWeatherPanelProps) {
  const condition = getWeatherCondition(current.weatherCode, current.isDay);
  const displayTemp = formatTemperature(current.temperature, unit);
  const feelsLike = formatTemperature(current.apparentTemperature, unit);
  const windLabel = formatWindSpeed(current.windSpeed, unit);
  const windDir = formatCompassDirection(current.windDirection);
  const pressureLabel = formatPressure(current.pressureMsl);
  const visibilityLabel = formatVisibility(current.visibilityMeters, unit);
  const obsTime = formatObservationTime(current.time, timezoneAbbreviation);

  const locationContext = [location.admin1, location.country].filter(Boolean).join(', ');
  const latLabel = `${Math.abs(location.latitude).toFixed(4)}° ${location.latitude >= 0 ? 'N' : 'S'}`;
  const lonLabel = `${Math.abs(location.longitude).toFixed(4)}° ${location.longitude >= 0 ? 'E' : 'W'}`;

  return (
    <section
      aria-label="Current Weather Dashboard"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-7 space-y-6"
    >
      {/* Top Location + Primary Temperature Row */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {location.name}
            </h1>
            {locationContext && (
              <span className="text-sm sm:text-base text-slate-600 dark:text-slate-300 font-normal">
                {locationContext}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono tabular-nums">
              Lat {latLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Lon {lonLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span>Observed {obsTime}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <div className="flex items-start">
            <span className="text-5xl sm:text-6xl font-bold tracking-tight text-slate-900 dark:text-white font-mono tabular-nums leading-none">
              {displayTemp}
            </span>
            <span className="text-xl sm:text-2xl font-medium text-slate-500 dark:text-slate-400 font-mono ml-1 mt-0.5">
              °{unit}
            </span>
          </div>

          <div className="h-12 w-px bg-slate-200 dark:bg-slate-800" aria-hidden="true" />

          <div className="flex items-center gap-3">
            <WeatherIcon kind={condition.icon} className="w-10 h-10 shrink-0" />
            <div>
              <p className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                {condition.label}
              </p>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Feels like{' '}
                <span className="font-mono tabular-nums font-medium text-slate-700 dark:text-slate-200">
                  {feelsLike}°{unit}
                </span>
                {today && (
                  <>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>
                      H{' '}
                      <span className="font-mono tabular-nums text-slate-700 dark:text-slate-200">
                        {formatTemperature(today.tempMax, unit)}°
                      </span>{' '}
                      / L{' '}
                      <span className="font-mono tabular-nums text-slate-700 dark:text-slate-200">
                        {formatTemperature(today.tempMin, unit)}°
                      </span>
                    </span>
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 6-Metric Atmospheric Telemetry Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-px bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
        <div className="bg-slate-50/80 dark:bg-slate-900/90 px-4 py-3.5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Feels Like</p>
          <p className="mt-1 text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100 font-mono tabular-nums">
            {feelsLike}°{unit}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Apparent temp
          </p>
        </div>

        <div className="bg-slate-50/80 dark:bg-slate-900/90 px-4 py-3.5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Wind Speed</p>
          <p className="mt-1 text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100 font-mono tabular-nums">
            {windLabel}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            10m surface wind
          </p>
        </div>

        <div className="bg-slate-50/80 dark:bg-slate-900/90 px-4 py-3.5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Wind Direction</p>
          <p className="mt-1 text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100 font-mono tabular-nums">
            {windDir} ({Math.round(current.windDirection)}°)
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Bearing azimuth
          </p>
        </div>

        <div className="bg-slate-50/80 dark:bg-slate-900/90 px-4 py-3.5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Humidity</p>
          <p className="mt-1 text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100 font-mono tabular-nums">
            {current.humidity !== null ? `${current.humidity}%` : 'N/A'}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Relative moisture
          </p>
        </div>

        <div className="bg-slate-50/80 dark:bg-slate-900/90 px-4 py-3.5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Pressure</p>
          <p className="mt-1 text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100 font-mono tabular-nums">
            {pressureLabel}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Mean sea level
          </p>
        </div>

        <div className="bg-slate-50/80 dark:bg-slate-900/90 px-4 py-3.5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Visibility</p>
          <p className="mt-1 text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100 font-mono tabular-nums">
            {visibilityLabel}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">
            Cloud cover {Math.round(current.cloudCover)}%
          </p>
        </div>
      </div>
    </section>
  );
}
