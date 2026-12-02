export function WeatherSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading weather forecast" className="space-y-6 animate-pulse">
      {/* Current Weather Skeleton */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-7 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2">
            <div className="h-8 w-52 bg-slate-200 dark:bg-slate-800 rounded-md" />
            <div className="h-3.5 w-72 bg-slate-100 dark:bg-slate-800/70 rounded-md" />
          </div>
          <div className="flex items-center gap-5">
            <div className="h-14 w-24 bg-slate-200 dark:bg-slate-800 rounded-md" />
            <div className="h-10 w-36 bg-slate-100 dark:bg-slate-800/70 rounded-md" />
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-20 bg-slate-100 dark:bg-slate-800/70 rounded-lg" />
          ))}
        </div>
      </div>

      {/* Recommendations Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 h-44 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="w-9 h-9 bg-slate-100 dark:bg-slate-800 rounded-lg" />
              <div className="h-4 w-3/4 bg-slate-200 dark:bg-slate-800 rounded" />
              <div className="h-3 w-full bg-slate-100 dark:bg-slate-800/70 rounded" />
              <div className="h-3 w-5/6 bg-slate-100 dark:bg-slate-800/70 rounded" />
            </div>
            <div className="h-3 w-1/2 bg-slate-100 dark:bg-slate-800/70 rounded" />
          </div>
        ))}
      </div>

      {/* Chart + Forecast Split Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 h-80">
          <div className="h-5 w-40 bg-slate-200 dark:bg-slate-800 rounded mb-4" />
          <div className="h-56 w-full bg-slate-100 dark:bg-slate-800/70 rounded-lg" />
        </div>
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 h-80 space-y-3">
          <div className="h-5 w-36 bg-slate-200 dark:bg-slate-800 rounded mb-4" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-8 w-full bg-slate-100 dark:bg-slate-800/70 rounded" />
          ))}
        </div>
      </div>
    </div>
  );
}
