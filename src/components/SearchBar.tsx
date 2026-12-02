import type { FormEvent } from 'react';
import { Loader2, MapPin, Moon, Search, Sun } from 'lucide-react';
import type { GeocodingResult, TemperatureUnit, ThemeMode } from '../types/weather';

interface SearchBarProps {
  query: string;
  activeCity: string;
  candidates: GeocodingResult[];
  selectedLocationId: number | null;
  unit: TemperatureUnit;
  theme: ThemeMode;
  isLoading: boolean;
  onQueryChange: (value: string) => void;
  onSearch: (query: string) => void;
  onSelectCandidate: (location: GeocodingResult) => void;
  onUnitChange: (unit: TemperatureUnit) => void;
  onThemeChange: (theme: ThemeMode) => void;
}

const FEATURED_LOCATIONS = [
  { label: 'Chennai', query: 'Chennai, India' },
  { label: 'London', query: 'London, United Kingdom' },
  { label: 'New York', query: 'New York, USA' },
  { label: 'Tokyo', query: 'Tokyo, Japan' },
  { label: 'Sydney', query: 'Sydney, Australia' },
  { label: 'Paris', query: 'Paris, France' },
];

export function SearchBar({
  query,
  activeCity,
  candidates,
  selectedLocationId,
  unit,
  theme,
  isLoading,
  onQueryChange,
  onSearch,
  onSelectCandidate,
  onUnitChange,
  onThemeChange,
}: SearchBarProps) {
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSearch(query);
  };

  const handleFeaturedClick = (presetQuery: string) => {
    onQueryChange(presetQuery);
    onSearch(presetQuery);
  };

  return (
    <section
      aria-label="Global Location Search and Controls"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-5"
    >
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="city-search-input" className="sr-only">
            Search any city, town, village, district, state, or location worldwide
          </label>
          <input
            id="city-search-input"
            type="text"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search any city, town, village, district, or state (e.g. New York, USA)..."
            autoComplete="off"
            className="w-full h-11 pl-10 pr-4 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:border-sky-600 dark:focus:border-sky-500 focus:ring-2 focus:ring-sky-600/15 transition-colors"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="h-11 px-5 bg-slate-900 dark:bg-sky-600 text-white text-sm font-medium rounded-lg hover:bg-slate-800 dark:hover:bg-sky-500 active:bg-slate-950 disabled:opacity-60 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Searching...</span>
            </>
          ) : (
            <span>Search Location</span>
          )}
        </button>
      </form>

      {/* Multiple location disambiguation dropdown */}
      {candidates.length > 1 && (
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <MapPin className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" aria-hidden="true" />
            <label htmlFor="location-disambiguation" className="font-medium">
              Multiple matching locations found ({candidates.length}):
            </label>
          </div>
          <select
            id="location-disambiguation"
            value={selectedLocationId ?? candidates[0].id}
            onChange={(e) => {
              const chosen = candidates.find((c) => c.id === Number(e.target.value));
              if (chosen) onSelectCandidate(chosen);
            }}
            className="w-full sm:w-auto sm:min-w-[320px] bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-600 dark:focus:border-sky-500"
          >
            {candidates.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
                {c.admin1 ? `, ${c.admin1}` : ''}
                {c.country ? `, ${c.country}` : ''} ({c.latitude.toFixed(2)}°, {c.longitude.toFixed(2)}°)
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Quick Locations + Workspace Unit & Theme Controls */}
      <div className="mt-3.5 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
            Cities:
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {FEATURED_LOCATIONS.map((item) => {
              const isCurrent = activeCity.toLowerCase() === item.label.toLowerCase();
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleFeaturedClick(item.query)}
                  disabled={isLoading}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                    isCurrent
                      ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800'
                      : 'bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Unit Switcher */}
          <div
            role="group"
            aria-label="Temperature Unit"
            className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg"
          >
            <button
              type="button"
              onClick={() => onUnitChange('C')}
              className={`px-2.5 py-1 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                unit === 'C'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              °C
            </button>
            <button
              type="button"
              onClick={() => onUnitChange('F')}
              className={`px-2.5 py-1 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                unit === 'F'
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              °F
            </button>
          </div>

          {/* Dark / Light Theme Switcher */}
          <div
            role="group"
            aria-label="Color Theme"
            className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg"
          >
            <button
              type="button"
              onClick={() => onThemeChange('light')}
              aria-pressed={theme === 'light'}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                theme === 'light'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Sun className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Light</span>
            </button>
            <button
              type="button"
              onClick={() => onThemeChange('dark')}
              aria-pressed={theme === 'dark'}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                theme === 'dark'
                  ? 'bg-slate-700 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Moon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Dark</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
