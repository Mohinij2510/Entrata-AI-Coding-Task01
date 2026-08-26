export default function LoadingState({ count = 4 }) {
  return (
    <section
      aria-busy="true"
      aria-live="polite"
      aria-label="Loading movies..."
      className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="glass-card flex flex-col overflow-hidden rounded-xl border border-outline-variant/30 bg-surface-container"
        >
          {/* Poster Skeleton */}
          <div className="aspect-[2/3] w-full animate-pulse bg-surface-high/80" />

          {/* Details Skeleton */}
          <div className="flex flex-1 flex-col justify-between p-3.5 space-y-3">
            <div className="space-y-2">
              <div className="h-4 w-4/5 animate-pulse rounded bg-surface-high/80" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-surface-high/60" />
            </div>
            <div className="hidden space-y-1.5 md:block">
              <div className="h-2.5 w-full animate-pulse rounded bg-surface-high/40" />
              <div className="h-2.5 w-3/4 animate-pulse rounded bg-surface-high/40" />
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}

