import Link from "next/link";
import { Suspense } from "react";
import { VideosTableClient } from "@/components/admin/VideosTableClient";
import { getAdminVideosList } from "@/db/queries";
import { requireAdmin } from "@/lib/auth/admin";
import AdminLoading from "../loading";

async function AdminVideosContent() {
  await requireAdmin();
  const rows = await getAdminVideosList();

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div className="space-y-1">
          <h1 className="font-serif text-3xl text-foreground">Videos</h1>
          <p className="text-xs text-ink-muted">
            Cinematography and AI Films projects stored in Neon PostgreSQL.
          </p>
        </div>

        <Link
          href="/admin/videos/new"
          className="rounded-full bg-primary px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-background transition-opacity hover:opacity-90"
        >
          + Add Video
        </Link>
      </header>

      <VideosTableClient initialVideos={rows} />
    </div>
  );
}

export default function AdminVideosPage() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminVideosContent />
    </Suspense>
  );
}
