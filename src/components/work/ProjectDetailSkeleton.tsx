import { PageShell } from "@/components/layout/PageShell";

export function ProjectDetailSkeleton() {
  return (
    <PageShell>
      <div aria-busy="true" aria-label="Loading project">
        <div className="mb-6 h-3.5 w-36 animate-pulse rounded bg-surface-subtle" />

        <div className="mb-8 space-y-3">
          <div className="h-3 w-28 animate-pulse rounded bg-surface-subtle" />
          <div className="h-9 w-72 animate-pulse rounded bg-surface-subtle sm:w-96" />
          <div className="h-4 w-full max-w-xl animate-pulse rounded bg-surface-subtle" />
        </div>

        <div className="mb-12 aspect-video w-full animate-pulse rounded-xl bg-surface-subtle" />

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
          <div className="aspect-[3/2] w-full animate-pulse rounded-xl bg-surface-subtle" />
          <div className="aspect-[3/2] w-full animate-pulse rounded-xl bg-surface-subtle" />
        </div>
      </div>
    </PageShell>
  );
}
