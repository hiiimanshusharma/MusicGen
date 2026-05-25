"use client";

/**
 * Reusable loading skeleton components (T081).
 * Used across all data-fetching pages for premium loading UX.
 */

export function SkeletonCard({ className = "" }: { className?: string }) {
  return (
    <div className={`glass rounded-2xl p-6 animate-pulse ${className}`}>
      <div className="h-4 bg-surface-700 rounded-full w-3/4 mb-4" />
      <div className="h-3 bg-surface-700 rounded-full w-1/2 mb-3" />
      <div className="h-3 bg-surface-700 rounded-full w-2/3 mb-3" />
      <div className="h-8 bg-surface-700 rounded-xl w-full mt-4" />
    </div>
  );
}

export function SkeletonText({ lines = 3, className = "" }: { lines?: number; className?: string }) {
  return (
    <div className={`space-y-3 animate-pulse ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="h-3 bg-surface-700 rounded-full"
          style={{ width: `${Math.max(40, 100 - i * 15)}%` }}
        />
      ))}
    </div>
  );
}

export function SkeletonGrid({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}

export function SkeletonDashboard() {
  return (
    <div className="space-y-4 animate-pulse">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="glass rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="h-5 bg-surface-700 rounded-full w-48 mb-2" />
              <div className="h-3 bg-surface-700 rounded-full w-32" />
            </div>
            <div className="h-6 bg-surface-700 rounded-full w-24" />
          </div>
          <div className="h-10 bg-surface-700 rounded-xl w-full" />
        </div>
      ))}
    </div>
  );
}

export function SkeletonPlayer() {
  return (
    <div className="glass rounded-2xl p-6 animate-pulse">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-surface-700 rounded-full" />
        <div className="flex-1">
          <div className="h-3 bg-surface-700 rounded-full w-3/4 mb-2" />
          <div className="h-1.5 bg-surface-700 rounded-full w-full" />
        </div>
        <div className="h-3 bg-surface-700 rounded-full w-12" />
      </div>
    </div>
  );
}
