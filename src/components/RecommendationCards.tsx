import {
  CheckCircle2,
  CloudLightning,
  Droplets,
  Eye,
  Shirt,
  Sun,
  Umbrella,
  Wind,
} from 'lucide-react';
import type { RecommendationIconKey, WeatherRecommendation } from '../types/weather';

interface RecommendationCardsProps {
  recommendations: WeatherRecommendation[];
  cityName: string;
}

function getIcon(iconKey: RecommendationIconKey) {
  switch (iconKey) {
    case 'umbrella':
      return Umbrella;
    case 'droplets':
      return Droplets;
    case 'shirt':
      return Shirt;
    case 'wind':
      return Wind;
    case 'sun':
      return Sun;
    case 'eye':
      return Eye;
    case 'storm':
      return CloudLightning;
    case 'check':
    default:
      return CheckCircle2;
  }
}

function getSeverityMeta(severity: WeatherRecommendation['severity']) {
  switch (severity) {
    case 'caution':
      return {
        label: 'Caution',
        labelClass: 'text-amber-700 dark:text-amber-400',
        iconWrapClass:
          'bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800/80 text-amber-700 dark:text-amber-400',
      };
    case 'advisory':
      return {
        label: 'Advisory',
        labelClass: 'text-sky-700 dark:text-sky-400',
        iconWrapClass:
          'bg-sky-50 dark:bg-sky-950/60 border-sky-200 dark:border-sky-800/80 text-sky-700 dark:text-sky-400',
      };
    case 'normal':
    default:
      return {
        label: 'Nominal',
        labelClass: 'text-emerald-700 dark:text-emerald-400',
        iconWrapClass:
          'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800/80 text-emerald-700 dark:text-emerald-400',
      };
  }
}

export function RecommendationCards({ recommendations, cityName }: RecommendationCardsProps) {
  return (
    <section aria-label="Smart Weather Recommendations" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100">
            Smart Recommendations
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Actionable daily preparation tailored to {cityName}&apos;s current and upcoming conditions
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {recommendations.map((rec) => {
          const Icon = getIcon(rec.icon);
          const meta = getSeverityMeta(rec.severity);

          return (
            <article
              key={rec.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div
                    className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${meta.iconWrapClass}`}
                  >
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <span className={`text-xs font-semibold tracking-tight ${meta.labelClass}`}>
                    {meta.label}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                    {rec.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {rec.description}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                {rec.basis}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
