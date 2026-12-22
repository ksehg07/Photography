export default function AdminLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      <div className="h-8 w-56 animate-pulse rounded bg-surface-subtle" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="h-24 animate-pulse rounded-lg border border-border bg-surface-subtle" />
        <div className="h-24 animate-pulse rounded-lg border border-border bg-surface-subtle" />
        <div className="h-24 animate-pulse rounded-lg border border-border bg-surface-subtle" />
      </div>
      <div className="h-64 animate-pulse rounded-lg border border-border bg-surface-subtle" />
    </div>
  );
}
