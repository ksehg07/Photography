"use client";

export default function AdminError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-lg border border-border bg-surface-subtle/40 p-8">
      <h1 className="font-serif text-2xl text-foreground">
        Unable to load dashboard data
      </h1>
      <p className="mt-2 text-xs text-ink-muted">
        A server error occurred while querying the database.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-5 rounded-full bg-primary px-5 py-2 text-[11px] uppercase tracking-[0.14em] text-background"
      >
        Retry
      </button>
    </div>
  );
}
