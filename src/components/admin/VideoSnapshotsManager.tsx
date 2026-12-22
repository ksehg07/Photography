"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import {
  addVideoSnapshotAction,
  deleteVideoSnapshotAction,
} from "@/actions/videos";
import type { VideoSnapshotRow } from "@/db/schema";

interface VideoSnapshotsManagerProps {
  videoId: string;
  initialSnapshots: VideoSnapshotRow[];
}

export function VideoSnapshotsManager({
  videoId,
  initialSnapshots,
}: VideoSnapshotsManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [imageUrl, setImageUrl] = useState("");
  const [cloudinaryPublicId, setCloudinaryPublicId] = useState("");
  const [altText, setAltText] = useState("");
  const [sortOrder, setSortOrder] = useState(String(initialSnapshots.length));
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    startTransition(async () => {
      const res = await addVideoSnapshotAction({
        videoId,
        imageUrl,
        cloudinaryPublicId,
        altText,
        sortOrder: sortOrder.trim() ? Number(sortOrder) : 0,
      });

      setFeedback({ ok: res.ok, message: res.message });
      if (res.ok) {
        setImageUrl("");
        setCloudinaryPublicId("");
        setAltText("");
        setSortOrder(String(initialSnapshots.length + 1));
        router.refresh();
      }
    });
  }

  function handleRemove(snapshotId: string) {
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteVideoSnapshotAction(snapshotId);
      setFeedback({ ok: res.ok, message: res.message });
      if (res.ok) router.refresh();
    });
  }

  return (
    <section className="space-y-6 rounded-xl border border-border p-6">
      <div>
        <h2 className="text-[11px] uppercase tracking-[0.16em] text-ink-muted">
          Video Snapshots ({initialSnapshots.length})
        </h2>
        <p className="mt-1 text-xs text-ink-muted">
          Add Cloudinary public IDs or image URLs for stills displayed below
          the video player.
        </p>
      </div>

      {initialSnapshots.length > 0 && (
        <div className="divide-y divide-border rounded-lg border border-border">
          {initialSnapshots.map((snap) => (
            <div
              key={snap.id}
              className="flex flex-wrap items-center justify-between gap-4 px-4 py-3 text-xs"
            >
              <div className="min-w-0">
                <p className="truncate font-mono text-foreground">
                  {snap.cloudinaryPublicId || snap.imageUrl}
                </p>
                <p className="text-ink-muted">
                  Order {snap.sortOrder}
                  {snap.altText ? ` · ${snap.altText}` : ""}
                </p>
              </div>
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleRemove(snap.id)}
                className="text-[11px] uppercase tracking-[0.14em] text-primary hover:underline disabled:opacity-50"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleAdd} className="grid grid-cols-1 gap-4 md:grid-cols-12">
        <div className="md:col-span-4">
          <label
            htmlFor="snap-url"
            className="block text-[11px] uppercase tracking-[0.14em] text-ink-muted"
          >
            Image URL / Public ID *
          </label>
          <input
            id="snap-url"
            type="text"
            required
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="sarthak/stills/frame-01"
            className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 font-mono text-xs text-foreground focus:border-primary focus:outline-none"
          />
        </div>

        <div className="md:col-span-3">
          <label
            htmlFor="snap-cid"
            className="block text-[11px] uppercase tracking-[0.14em] text-ink-muted"
          >
            Cloudinary ID (Optional)
          </label>
          <input
            id="snap-cid"
            type="text"
            value={cloudinaryPublicId}
            onChange={(e) => setCloudinaryPublicId(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 font-mono text-xs text-foreground focus:border-primary focus:outline-none"
          />
        </div>

        <div className="md:col-span-3">
          <label
            htmlFor="snap-alt"
            className="block text-[11px] uppercase tracking-[0.14em] text-ink-muted"
          >
            Alt Text
          </label>
          <input
            id="snap-alt"
            type="text"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
          />
        </div>

        <div className="flex items-end gap-2 md:col-span-2">
          <div className="w-16">
            <label
              htmlFor="snap-order"
              className="block text-[11px] uppercase tracking-[0.14em] text-ink-muted"
            >
              Order
            </label>
            <input
              id="snap-order"
              type="number"
              min={0}
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="rounded-full bg-primary px-4 py-2 text-[11px] uppercase tracking-[0.14em] text-background hover:opacity-90 disabled:opacity-50"
          >
            Add
          </button>
        </div>
      </form>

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
    </section>
  );
}
