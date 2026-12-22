"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import {
  deleteVideoAction,
  toggleVideoPublishAction,
} from "@/actions/videos";
import { YouTubeThumbnailImage } from "@/components/media/YouTubeThumbnailImage";
import type { VideoRow } from "@/db/schema";
import { DeleteConfirmDialog } from "./DeleteConfirmDialog";

interface VideosTableClientProps {
  initialVideos: VideoRow[];
}

const PAGE_SIZE = 10;

export function VideosTableClient({ initialVideos }: VideosTableClientProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<
    "all" | "cinematography" | "ai_videography"
  >("all");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "published" | "draft"
  >("all");
  const [sortBy, setSortBy] = useState<"order" | "updated" | "title">("order");
  const [page, setPage] = useState(1);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<VideoRow | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = initialVideos.filter((v) => {
      if (categoryFilter !== "all" && v.category !== categoryFilter) {
        return false;
      }
      if (statusFilter === "published" && !v.isPublished) return false;
      if (statusFilter === "draft" && v.isPublished) return false;
      if (
        q &&
        !v.title.toLowerCase().includes(q) &&
        !v.slug.toLowerCase().includes(q) &&
        !v.youtubeVideoId.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "title") return a.title.localeCompare(b.title);
      if (sortBy === "updated") {
        return (
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        );
      }
      return a.sortOrder - b.sortOrder || a.title.localeCompare(b.title);
    });
  }, [initialVideos, search, categoryFilter, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  function handleTogglePublish(video: VideoRow) {
    setFeedback(null);
    startTransition(async () => {
      const res = await toggleVideoPublishAction(video.id, !video.isPublished);
      setFeedback({ ok: res.ok, message: res.message });
      if (res.ok) router.refresh();
    });
  }

  function handleConfirmDelete() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteVideoAction(target.id);
      setDeleteTarget(null);
      setFeedback({ ok: res.ok, message: res.message });
      if (res.ok) router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {/* Toolbar: Search, Filters, Sort */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input
          type="search"
          aria-label="Search videos"
          placeholder="Search title, slug, or YouTube ID..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
        />

        <select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(
              e.target.value as "all" | "cinematography" | "ai_videography"
            );
            setPage(1);
          }}
          className="rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
        >
          <option value="all">All Categories</option>
          <option value="cinematography">Cinematography</option>
          <option value="ai_videography">AI Films</option>
        </select>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as "all" | "published" | "draft");
            setPage(1);
          }}
          className="rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>

        <select
          aria-label="Sort videos"
          value={sortBy}
          onChange={(e) =>
            setSortBy(e.target.value as "order" | "updated" | "title")
          }
          className="rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
        >
          <option value="order">Sort: Display Order</option>
          <option value="updated">Sort: Recently Updated</option>
          <option value="title">Sort: Title (A–Z)</option>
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

      {paginated.length === 0 ? (
        <div className="rounded-lg border border-border p-10 text-center">
          <p className="text-sm text-ink-muted">
            No video projects match your current filters.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto rounded-lg border border-border md:block">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-surface-subtle/50 text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Project</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Order</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Updated</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginated.map((video) => {
                  const publicPath =
                    video.category === "ai_videography"
                      ? `/ai-videography/${video.slug}`
                      : `/cinematography/${video.slug}`;

                  return (
                    <tr key={video.id} className="hover:bg-surface-subtle/20">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative aspect-video w-20 shrink-0 overflow-hidden rounded bg-surface-subtle">
                            <YouTubeThumbnailImage
                              videoId={video.youtubeVideoId}
                              alt={video.title}
                              sizes="80px"
                            />
                          </div>
                          <div className="min-w-0">
                            <Link
                              href={`/admin/videos/${video.id}/edit`}
                              className="font-serif text-base text-foreground hover:text-primary"
                            >
                              {video.title}
                            </Link>
                            <p className="truncate text-[11px] text-ink-muted">
                              /{video.slug} · {video.youtubeVideoId}
                              {video.year ? ` · ${video.year}` : ""}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3 text-ink-muted">
                        {video.category === "ai_videography"
                          ? "AI Films"
                          : "Cinematography"}
                      </td>

                      <td className="px-4 py-3 font-mono text-ink-muted">
                        {video.sortOrder}
                      </td>

                      <td className="px-4 py-3">
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleTogglePublish(video)}
                          className={`rounded-full px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] transition-colors ${
                            video.isPublished
                              ? "bg-primary/10 text-primary hover:bg-primary/20"
                              : "bg-surface-subtle text-ink-muted hover:text-foreground"
                          }`}
                        >
                          {video.isPublished ? "Published" : "Draft"}
                        </button>
                      </td>

                      <td className="px-4 py-3 text-ink-muted">
                        {new Date(video.updatedAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>

                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-3 text-[11px] uppercase tracking-[0.12em]">
                          {video.isPublished && (
                            <Link
                              href={publicPath}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-ink-muted hover:text-primary"
                            >
                              View ↗
                            </Link>
                          )}
                          <Link
                            href={`/admin/videos/${video.id}/edit`}
                            className="text-foreground hover:text-primary"
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => setDeleteTarget(video)}
                            className="text-primary hover:underline disabled:opacity-50"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Layout */}
          <div className="space-y-3 md:hidden">
            {paginated.map((video) => (
              <div
                key={video.id}
                className="space-y-3 rounded-lg border border-border p-4"
              >
                <div className="flex items-start gap-3">
                  <div className="relative aspect-video w-24 shrink-0 overflow-hidden rounded bg-surface-subtle">
                    <YouTubeThumbnailImage
                      videoId={video.youtubeVideoId}
                      alt={video.title}
                      sizes="96px"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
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
                      · Order {video.sortOrder}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleTogglePublish(video)}
                    className={`rounded-full px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] ${
                      video.isPublished
                        ? "bg-primary/10 text-primary"
                        : "bg-surface-subtle text-ink-muted"
                    }`}
                  >
                    {video.isPublished ? "Published" : "Draft"}
                  </button>

                  <div className="flex items-center gap-4 text-[11px] uppercase tracking-[0.12em]">
                    <Link
                      href={`/admin/videos/${video.id}/edit`}
                      className="text-foreground hover:text-primary"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => setDeleteTarget(video)}
                      className="text-primary"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between text-xs text-ink-muted">
              <span>
                Page {safePage} of {totalPages} ({filtered.length} total)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded border border-border px-3 py-1 disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="rounded border border-border px-3 py-1 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      <DeleteConfirmDialog
        open={Boolean(deleteTarget)}
        itemTitle={deleteTarget?.title ?? ""}
        itemType="video project"
        pending={isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
