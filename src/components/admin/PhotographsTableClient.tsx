"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import {
  deletePhotographAction,
  togglePhotographPublishAction,
} from "@/actions/photographs";
import { CloudinaryImage } from "@/components/media/CloudinaryImage";
import type { PhotographRow } from "@/db/schema";
import { DeleteConfirmDialog } from "./DeleteConfirmDialog";

interface PhotographsTableClientProps {
  initialPhotographs: PhotographRow[];
}

export function PhotographsTableClient({
  initialPhotographs,
}: PhotographsTableClientProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "published" | "draft"
  >("all");
  const [deleteTarget, setDeleteTarget] = useState<PhotographRow | null>(null);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialPhotographs.filter((p) => {
      if (statusFilter === "published" && !p.isPublished) return false;
      if (statusFilter === "draft" && p.isPublished) return false;
      if (
        q &&
        !p.title.toLowerCase().includes(q) &&
        !p.imageUrl.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [initialPhotographs, search, statusFilter]);

  function handleTogglePublish(photo: PhotographRow) {
    setFeedback(null);
    startTransition(async () => {
      const res = await togglePhotographPublishAction(
        photo.id,
        !photo.isPublished
      );
      setFeedback({ ok: res.ok, message: res.message });
      if (res.ok) router.refresh();
    });
  }

  function handleConfirmDelete() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setFeedback(null);
    startTransition(async () => {
      const res = await deletePhotographAction(target.id);
      setDeleteTarget(null);
      setFeedback({ ok: res.ok, message: res.message });
      if (res.ok) router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <input
          type="search"
          aria-label="Search photographs"
          placeholder="Search title or image ID/URL..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
        />
        <select
          aria-label="Filter photographs by status"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as "all" | "published" | "draft")
          }
          className="rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {feedback && (
        <p
          role="status"
          className={`text-xs ${
            feedback.ok ? "text-ink-muted" : "text-primary"
          }`}
        >
          {feedback.message}
        </p>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-border p-10 text-center">
          <p className="text-sm text-ink-muted">
            No photographs in the database yet.
          </p>
          <Link
            href="/admin/photographs/new"
            className="mt-4 inline-block rounded-full bg-primary px-5 py-2 text-[11px] uppercase tracking-[0.14em] text-background"
          >
            + Add Photograph
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-border rounded-lg border border-border">
          {filtered.map((photo) => (
            <div
              key={photo.id}
              className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
            >
              <div className="flex min-w-0 items-center gap-4">
                <div className="w-16 shrink-0 overflow-hidden rounded bg-surface-subtle">
                  <CloudinaryImage
                    asset={{
                      publicId: photo.cloudinaryPublicId || photo.imageUrl,
                      alt: photo.altText || photo.title,
                      width: photo.width ?? 400,
                      height: photo.height ?? 300,
                    }}
                    sizes="64px"
                    className="h-auto w-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <Link
                    href={`/admin/photographs/${photo.id}/edit`}
                    className="font-serif text-lg text-foreground hover:text-primary"
                  >
                    {photo.title}
                  </Link>
                  <p className="truncate font-mono text-[11px] text-ink-muted">
                    {photo.cloudinaryPublicId || photo.imageUrl}
                    {photo.width && photo.height
                      ? ` · ${photo.width}×${photo.height}`
                      : ""}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleTogglePublish(photo)}
                  className={`rounded-full px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] ${
                    photo.isPublished
                      ? "bg-primary/10 text-primary"
                      : "bg-surface-subtle text-ink-muted"
                  }`}
                >
                  {photo.isPublished ? "Published" : "Draft"}
                </button>
                <Link
                  href={`/admin/photographs/${photo.id}/edit`}
                  className="text-[11px] uppercase tracking-[0.14em] text-foreground hover:text-primary"
                >
                  Edit
                </Link>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => setDeleteTarget(photo)}
                  className="text-[11px] uppercase tracking-[0.14em] text-primary hover:underline"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <DeleteConfirmDialog
        open={Boolean(deleteTarget)}
        itemTitle={deleteTarget?.title ?? ""}
        itemType="photograph"
        pending={isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
