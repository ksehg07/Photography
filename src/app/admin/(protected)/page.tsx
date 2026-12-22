import Link from "next/link";
import { Suspense } from "react";
import { getAdminOverviewData } from "@/db/queries";
import { requireAdmin } from "@/lib/auth/admin";
import AdminLoading from "./loading";

async function AdminOverviewContent() {
  await requireAdmin();
  const stats = await getAdminOverviewData();

  const totalItems = stats.videosTotal + stats.photosTotal;
  const totalPublished = stats.videosPublished + stats.photosPublished;
  const totalDrafts = stats.videosDraft + stats.photosDraft;

  return (
    <div className="space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div className="space-y-1">
          <h1 className="font-serif text-3xl text-foreground">Overview</h1>
          <p className="text-xs tracking-wide text-ink-muted">
            Manage published portfolio videos, snapshots, and photographs.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/videos/new"
            className="rounded-full bg-primary px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-background transition-opacity hover:opacity-90"
          >
            + Add Video
          </Link>
          <Link
            href="/admin/photographs/new"
            className="rounded-full border border-border px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-foreground transition-colors hover:border-primary hover:text-primary"
          >
            + Add Photograph
          </Link>
        </div>
      </header>

      <section
        aria-label="Portfolio statistics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-3"
      >
        <div className="rounded-lg border border-border bg-surface-subtle/30 p-5">
          <p className="text-[11px] uppercase tracking-[0.14em] text-ink-muted">
            Total Entries
          </p>
          <p className="mt-2 font-serif text-3xl text-foreground">
            {totalItems}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            {stats.videosTotal} videos · {stats.photosTotal} photographs
          </p>
        </div>

        <div className="rounded-lg border border-border bg-surface-subtle/30 p-5">
          <p className="text-[11px] uppercase tracking-[0.14em] text-ink-muted">
            Published
          </p>
          <p className="mt-2 font-serif text-3xl text-foreground">
            {totalPublished}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            Visible on public portfolio
          </p>
        </div>

        <div className="rounded-lg border border-border bg-surface-subtle/30 p-5">
          <p className="text-[11px] uppercase tracking-[0.14em] text-ink-muted">
            Drafts
          </p>
          <p className="mt-2 font-serif text-3xl text-foreground">
            {totalDrafts}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            Hidden from public routes
          </p>
        </div>
      </section>

      <section aria-label="Recently updated videos" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[11px] uppercase tracking-[0.16em] text-ink-muted">
            Recently Updated Videos
          </h2>
          <Link
            href="/admin/videos"
            className="text-[11px] uppercase tracking-[0.14em] text-primary hover:underline"
          >
            Manage All Videos &rarr;
          </Link>
        </div>

        {stats.recentVideos.length === 0 ? (
          <div className="rounded-lg border border-border p-8 text-center">
            <p className="text-sm text-ink-muted">No video projects yet.</p>
            <Link
              href="/admin/videos/new"
              className="mt-4 inline-block rounded-full bg-primary px-5 py-2 text-[11px] uppercase tracking-[0.14em] text-background"
            >
              Create First Video
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-border rounded-lg border border-border">
            {stats.recentVideos.map((video) => (
              <div
                key={video.id}
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5"
              >
                <div className="min-w-0">
                  <Link
                    href={`/admin/videos/${video.id}/edit`}
                    className="font-serif text-lg text-foreground hover:text-primary"
                  >
                    {video.title}
                  </Link>
                  <p className="text-xs text-ink-muted">
                    {video.category === "ai_videography"
                      ? "AI Films"
                      : "Cinematography"}{" "}
                    · /{video.slug} · Updated{" "}
                    {video.updatedAt.toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] uppercase tracking-[0.14em] ${
                      video.isPublished
                        ? "bg-primary/10 text-primary"
                        : "bg-surface-subtle text-ink-muted"
                    }`}
                  >
                    {video.isPublished ? "Published" : "Draft"}
                  </span>
                  <Link
                    href={`/admin/videos/${video.id}/edit`}
                    className="text-[11px] uppercase tracking-[0.14em] text-ink-muted hover:text-primary"
                  >
                    Edit
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminOverviewContent />
    </Suspense>
  );
}
