/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export function LeaderboardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading leaderboard" className="space-y-6">
      {/* Top 3 Podium Skeleton */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="pro-card p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="skeleton-shimmer h-3.5 w-16 rounded-full" />
              <div className="skeleton-shimmer h-3.5 w-24 rounded-full" />
            </div>
            <div className="mt-4 flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="skeleton-shimmer h-10 w-10 shrink-0 rounded-full" />
                <div className="space-y-2">
                  <div className="skeleton-shimmer h-4 w-28 rounded-md" />
                  <div className="skeleton-shimmer h-3 w-24 rounded-md" />
                </div>
              </div>
              <div className="skeleton-shimmer h-7 w-12 shrink-0 rounded-md" />
            </div>
          </div>
        ))}
      </section>

      {/* Main Directory Skeleton */}
      <section className="pro-card overflow-hidden">
        <div className="space-y-3 border-b border-[var(--t-border)] px-5 py-4 sm:px-6">
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
            <div className="skeleton-shimmer h-9 flex-1 rounded-xl" />
            <div className="grid grid-cols-3 gap-2 lg:flex">
              <div className="skeleton-shimmer h-9 rounded-xl lg:w-[175px]" />
              <div className="skeleton-shimmer h-9 rounded-xl lg:w-[170px]" />
              <div className="skeleton-shimmer h-9 rounded-xl lg:w-[160px]" />
            </div>
          </div>
          <div className="flex gap-2">
            {[76, 68, 84, 62, 72].map((w, idx) => (
              <div
                key={idx}
                style={{ width: `${w}px` }}
                className="skeleton-shimmer h-6 rounded-full"
              />
            ))}
          </div>
        </div>

        <div className="divide-y divide-[var(--t-border)]">
          {[0, 1, 2, 3, 4, 5].map((row) => (
            <div
              key={row}
              className="flex items-center justify-between gap-4 px-5 py-3.5 sm:px-6"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <div className="skeleton-shimmer h-4 w-8 shrink-0 rounded-md" />
                <div className="skeleton-shimmer hidden h-10 w-10 shrink-0 rounded-full sm:block" />
                <div className="space-y-2">
                  <div className="skeleton-shimmer h-4 w-36 rounded-md" />
                  <div className="skeleton-shimmer h-3 w-48 rounded-md" />
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-4">
                <div className="skeleton-shimmer hidden h-1.5 w-24 rounded-full md:block" />
                <div className="space-y-1.5 text-right">
                  <div className="skeleton-shimmer ml-auto h-4 w-12 rounded-md" />
                  <div className="skeleton-shimmer ml-auto h-3 w-10 rounded-md" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
