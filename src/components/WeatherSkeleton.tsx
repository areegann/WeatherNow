import { motion } from 'motion/react';

export default function WeatherSkeleton() {
  return (
    <div id="weather-skeleton-root" className="w-full space-y-6 animate-pulse">
      {/* City & Time Header Skeleton */}
      <div className="flex flex-col items-center justify-center space-y-2 py-4">
        <div className="h-7 w-48 bg-slate-200 dark:bg-slate-800 rounded-full" />
        <div className="h-4 w-32 bg-slate-200 dark:bg-slate-800 rounded-full" />
      </div>

      {/* Hero Temperature Area Skeleton */}
      <div className="flex flex-col items-center py-6 space-y-3">
        <div className="w-24 h-24 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
        <div className="h-16 w-28 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
        <div className="h-5 w-40 bg-slate-200 dark:bg-slate-800 rounded-full" />
        <div className="h-4 w-44 bg-slate-200 dark:bg-slate-800 rounded-full" />
      </div>

      {/* Hourly Forecast Row Skeleton */}
      <div className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-md rounded-3xl p-5 border border-white/20 dark:border-slate-800">
        <div className="h-5 w-36 bg-slate-200 dark:bg-slate-800 rounded-full mb-4" />
        <div className="flex space-x-4 overflow-x-auto pb-2 scrollbar-none">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center space-y-3 min-w-[70px] p-3 rounded-2xl bg-white/30 dark:bg-slate-800/30">
              <div className="h-3 w-10 bg-slate-200 dark:bg-slate-800 rounded-full" />
              <div className="h-8 w-8 bg-slate-200 dark:bg-slate-800 rounded-full" />
              <div className="h-4 w-12 bg-slate-200 dark:bg-slate-800 rounded-full" />
            </div>
          ))}
        </div>
      </div>

      {/* Weather Details Grid Skeleton */}
      <div className="grid grid-cols-2 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-md rounded-3xl p-4 border border-white/20 dark:border-slate-800 flex items-center space-x-3">
            <div className="w-10 h-10 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
            <div className="space-y-2 flex-1">
              <div className="h-3 w-16 bg-slate-200 dark:bg-slate-800 rounded-full" />
              <div className="h-4 w-24 bg-slate-200 dark:bg-slate-800 rounded-full" />
            </div>
          </div>
        ))}
      </div>

      {/* 7 Days Forecast Skeleton */}
      <div className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-md rounded-3xl p-5 border border-white/20 dark:border-slate-800">
        <div className="h-5 w-40 bg-slate-200 dark:bg-slate-800 rounded-full mb-4" />
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center justify-between">
              <div className="h-4 w-16 bg-slate-200 dark:bg-slate-800 rounded-full" />
              <div className="h-7 w-7 bg-slate-200 dark:bg-slate-800 rounded-full" />
              <div className="h-4 w-24 bg-slate-200 dark:bg-slate-800 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
