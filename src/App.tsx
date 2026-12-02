import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { CurrentWeatherPanel } from './components/CurrentWeatherPanel';
import { ErrorBanner } from './components/ErrorBanner';
import { ForecastList } from './components/ForecastList';
import { RecommendationCards } from './components/RecommendationCards';
import { SearchBar } from './components/SearchBar';
import { TemperatureChart } from './components/TemperatureChart';
import { WeatherAnalyticsCharts } from './components/WeatherAnalyticsCharts';
import { WeatherSkeleton } from './components/WeatherSkeleton';
import {
  fetchWeatherForLocation,
  searchCities,
  WeatherServiceError,
} from './services/openMeteo';
import type {
  GeocodingResult,
  TemperatureUnit,
  ThemeMode,
  WeatherBundle,
  WeatherError,
} from './types/weather';
import { generateRecommendations } from './utils/recommendations';

const DEFAULT_CITY = 'Chennai, India';

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  const stored = window.localStorage.getItem('atmosphere_theme');
  if (stored === 'dark' || stored === 'light') return stored;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export default function App() {
  const [query, setQuery] = useState(DEFAULT_CITY);
  const [activeCity, setActiveCity] = useState('Chennai');
  const [candidates, setCandidates] = useState<GeocodingResult[]>([]);
  const [weather, setWeather] = useState<WeatherBundle | null>(null);
  const [unit, setUnit] = useState<TemperatureUnit>('C');
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<WeatherError | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    window.localStorage.setItem('atmosphere_theme', theme);
  }, [theme]);

  const loadByCityName = useCallback(async (cityName: string) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const trimmed = cityName.trim();
    setIsLoading(true);
    setError(null);

    try {
      const results = await searchCities(trimmed, controller.signal);
      if (controller.signal.aborted) return;

      setCandidates(results);
      const primary = results[0];
      const bundle = await fetchWeatherForLocation(primary, controller.signal);
      if (controller.signal.aborted) return;

      setWeather(bundle);
      setActiveCity(primary.name);
      setError(null);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      if (err instanceof WeatherServiceError) {
        setError(err.details);
        if (
          err.details.kind === 'not_found' ||
          err.details.kind === 'validation' ||
          err.details.kind === 'no_data'
        ) {
          setCandidates([]);
          setWeather(null);
          setActiveCity('');
        }
      } else {
        setError({
          kind: 'network',
          title: 'Unexpected error occurred',
          message: 'Unable to retrieve weather data right now. Please try again.',
          query: trimmed,
        });
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  const loadSpecificLocation = useCallback(async (location: GeocodingResult) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsLoading(true);
    setError(null);

    try {
      const bundle = await fetchWeatherForLocation(location, controller.signal);
      if (controller.signal.aborted) return;

      setWeather(bundle);
      setActiveCity(location.name);
      setQuery(
        [location.name, location.admin1, location.country].filter(Boolean).join(', ')
      );
      setError(null);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      if (err instanceof WeatherServiceError) {
        setError(err.details);
      } else {
        setError({
          kind: 'network',
          title: 'Unable to load location',
          message: 'Please check your connection and try again.',
          query: location.name,
        });
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void loadByCityName(DEFAULT_CITY);
    return () => {
      abortRef.current?.abort();
    };
  }, [loadByCityName]);

  const handleRefresh = () => {
    if (weather?.location) {
      void loadSpecificLocation(weather.location);
    } else {
      void loadByCityName(query || DEFAULT_CITY);
    }
  };

  const handleSampleCity = (city: string) => {
    setQuery(city);
    void loadByCityName(city);
  };

  const recommendations = useMemo(() => {
    if (!weather) return [];
    return generateRecommendations(weather.current, weather.daily, unit);
  }, [weather, unit]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Top Bar: Clean 3-zone contract */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            Atmosphere
          </a>

          <nav
            aria-label="Dashboard sections"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            <a
              href="#overview"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Overview
            </a>
            <a
              href="#recommendations"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Recommendations
            </a>
            <a
              href="#trends"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Analytics
            </a>
            <a
              href="#forecast"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              7-Day Forecast
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isLoading}
              className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white disabled:opacity-50 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Dashboard Workspace */}
      <main id="top" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        <SearchBar
          query={query}
          activeCity={activeCity}
          candidates={candidates}
          selectedLocationId={weather?.location.id ?? null}
          unit={unit}
          theme={theme}
          isLoading={isLoading}
          onQueryChange={setQuery}
          onSearch={loadByCityName}
          onSelectCandidate={loadSpecificLocation}
          onUnitChange={setUnit}
          onThemeChange={setTheme}
        />

        {error && (
          <ErrorBanner
            error={error}
            onRetry={handleRefresh}
            onSelectSampleCity={handleSampleCity}
          />
        )}

        {isLoading && !weather && <WeatherSkeleton />}

        {weather && !error && (
          <div className={`space-y-6 transition-opacity duration-200 ${isLoading ? 'opacity-60' : 'opacity-100'}`}>
            <div id="overview">
              <CurrentWeatherPanel
                location={weather.location}
                current={weather.current}
                today={weather.daily[0]}
                timezoneAbbreviation={weather.timezoneAbbreviation}
                unit={unit}
              />
            </div>

            <div id="recommendations">
              <RecommendationCards
                recommendations={recommendations}
                cityName={weather.location.name}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div id="trends" className="lg:col-span-7 flex flex-col">
                <TemperatureChart
                  daily={weather.daily}
                  hourly={weather.hourly}
                  unit={unit}
                />
              </div>

              <div id="forecast" className="lg:col-span-5 flex flex-col">
                <ForecastList daily={weather.daily} unit={unit} />
              </div>
            </div>

            <WeatherAnalyticsCharts daily={weather.daily} unit={unit} />
          </div>
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>Atmosphere Weather Intelligence</span>
          <span>Data provided by Open-Meteo Geocoding &amp; Forecast APIs</span>
        </div>
      </footer>
    </div>
  );
}
