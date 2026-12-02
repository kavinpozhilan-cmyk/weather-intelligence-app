import { AlertTriangle, Database, MapPinOff, RefreshCw, WifiOff } from 'lucide-react';
import type { WeatherError } from '../types/weather';

interface ErrorBannerProps {
  error: WeatherError;
  onRetry: () => void;
  onSelectSampleCity: (city: string) => void;
}

export function ErrorBanner({ error, onRetry, onSelectSampleCity }: ErrorBannerProps) {
  const Icon =
    error.kind === 'not_found'
      ? MapPinOff
      : error.kind === 'network'
        ? WifiOff
        : error.kind === 'no_data'
          ? Database
          : AlertTriangle;

  const kindLabel =
    error.kind === 'not_found'
      ? 'Invalid Location'
      : error.kind === 'network'
        ? 'Network Issue'
        : error.kind === 'validation'
          ? 'Search Input Required'
          : error.kind === 'no_data'
            ? 'No Data Available'
            : 'API Failure';

  return (
    <section
      role="alert"
      className="bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/70 rounded-xl p-6 sm:p-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
        <div className="w-10 h-10 rounded-lg bg-rose-50 dark:bg-rose-950/60 border border-rose-100 dark:border-rose-900/70 flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
        </div>

        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-rose-700 dark:text-rose-400">
            <span>{kindLabel}</span>
            {error.query && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-rose-600 dark:text-rose-300">Query: {error.query}</span>
              </>
            )}
          </div>

          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{error.title}</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
            {error.message}
          </p>

          <div className="pt-3 flex flex-wrap items-center gap-2.5">
            {error.kind !== 'not_found' && error.kind !== 'validation' && (
              <button
                type="button"
                onClick={onRetry}
                className="px-4 py-2 bg-slate-900 dark:bg-sky-600 text-white text-xs font-medium rounded-lg hover:bg-slate-800 dark:hover:bg-sky-500 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Retry Request</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onSelectSampleCity('Chennai, India')}
              className="px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Load Chennai, India
            </button>
            <button
              type="button"
              onClick={() => onSelectSampleCity('London, United Kingdom')}
              className="px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Load London, UK
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
