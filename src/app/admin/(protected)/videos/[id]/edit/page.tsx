import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { VideoEditorForm } from "@/components/admin/VideoEditorForm";
import { VideoSnapshotsManager } from "@/components/admin/VideoSnapshotsManager";
import { getAdminVideoWithSnapshots } from "@/db/queries";
import { requireAdmin } from "@/lib/auth/admin";
import { uuidSchema } from "@/lib/validation/admin";
import AdminLoading from "../../../loading";

async function EditVideoContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;

  if (!uuidSchema.safeParse(id).success) {
    notFound();
  }

  const record = await getAdminVideoWithSnapshots(id);
  if (!record) {
    notFound();
  }

  const publicPath =
    record.video.category === "ai_videography"
      ? `/ai-videography/${record.video.slug}`
      : `/cinematography/${record.video.slug}`;

  return (
    <div className="space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div className="space-y-1">
          <h1 className="font-serif text-3xl text-foreground">
            {record.video.title}
          </h1>
          <p className="text-xs text-ink-muted">
            Editing video record · /{record.video.slug}
          </p>
        </div>

        {record.video.isPublished && (
          <Link
            href={publicPath}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-border px-4 py-2 text-[11px] uppercase tracking-[0.14em] text-foreground hover:border-primary hover:text-primary"
          >
            Preview Live Page ↗
          </Link>
        )}
      </header>

      <VideoEditorForm mode="edit" initialVideo={record.video} />
      <VideoSnapshotsManager
        videoId={record.video.id}
        initialSnapshots={record.snapshots}
      />
    </div>
  );
}

export default function EditVideoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <EditVideoContent params={params} />
    </Suspense>
  );
}
