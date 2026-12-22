"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition, type FormEvent } from "react";
import { createVideoAction, updateVideoAction } from "@/actions/videos";
import { YouTubeThumbnailImage } from "@/components/media/YouTubeThumbnailImage";
import type { VideoRow } from "@/db/schema";
import { slugifyTitle, videoFormSchema } from "@/lib/validation/admin";
import { extractYouTubeVideoId } from "@/lib/youtube";

interface VideoEditorFormProps {
  mode: "create" | "edit";
  initialVideo?: VideoRow;
}

export function VideoEditorForm({ mode, initialVideo }: VideoEditorFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [title, setTitle] = useState(initialVideo?.title ?? "");
  const [slug, setSlug] = useState(initialVideo?.slug ?? "");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(
    mode === "edit"
  );
  const [category, setCategory] = useState<"cinematography" | "ai_videography">(
    initialVideo?.category ?? "cinematography"
  );
  const [youtubeInput, setYoutubeInput] = useState(
    initialVideo?.youtubeVideoId ?? ""
  );
  const [coverImageUrl, setCoverImageUrl] = useState(
    initialVideo?.coverImageUrl ?? ""
  );
  const [year, setYear] = useState(
    initialVideo?.year !== null && initialVideo?.year !== undefined
      ? String(initialVideo.year)
      : ""
  );
  const [sortOrder, setSortOrder] = useState(
    String(initialVideo?.sortOrder ?? 0)
  );
  const [description, setDescription] = useState(
    initialVideo?.description ?? ""
  );
  const [isPublished, setIsPublished] = useState(
    initialVideo?.isPublished ?? false
  );

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [statusMessage, setStatusMessage] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  let previewYoutubeId: string | null = null;
  try {
    if (youtubeInput.trim()) {
      previewYoutubeId = extractYouTubeVideoId(youtubeInput.trim());
    }
  } catch {
    previewYoutubeId = null;
  }

  function handleTitleChange(value: string) {
    setTitle(value);
    setIsDirty(true);
    if (!slugManuallyEdited) {
      setSlug(slugifyTitle(value));
    }
  }

  function submitForm(targetPublish?: boolean) {
    const nextPublished =
      targetPublish !== undefined ? targetPublish : isPublished;

    const payload = {
      title,
      slug,
      description,
      category,
      youtubeInput,
      coverImageUrl,
      year: year.trim() ? Number(year) : null,
      sortOrder: sortOrder.trim() ? Number(sortOrder) : 0,
      isPublished: nextPublished,
    };

    const clientParsed = videoFormSchema.safeParse(payload);
    if (!clientParsed.success) {
      const errors: Record<string, string> = {};
      for (const issue of clientParsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!errors[key]) errors[key] = issue.message;
      }
      setFieldErrors(errors);
      setStatusMessage({
        ok: false,
        text: "Please fix the highlighted fields.",
      });
      return;
    }

    setFieldErrors({});
    setStatusMessage(null);

    startTransition(async () => {
      if (mode === "create") {
        const res = await createVideoAction(payload);
        if (!res.ok) {
          setFieldErrors(res.fieldErrors ?? {});
          setStatusMessage({ ok: false, text: res.message });
          return;
        }
        setIsDirty(false);
        router.push(`/admin/videos/${res.data!.id}/edit`);
        router.refresh();
      } else if (initialVideo) {
        const res = await updateVideoAction(initialVideo.id, payload);
        if (!res.ok) {
          setFieldErrors(res.fieldErrors ?? {});
          setStatusMessage({ ok: false, text: res.message });
          return;
        }
        setIsPublished(nextPublished);
        setIsDirty(false);
        setStatusMessage({ ok: true, text: res.message });
        router.refresh();
      }
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submitForm();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-10" noValidate>
      {/* Section 1: General Information */}
      <section className="space-y-5 rounded-xl border border-border p-6">
        <h2 className="text-[11px] uppercase tracking-[0.16em] text-ink-muted">
          General Information
        </h2>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label
              htmlFor="video-title"
              className="block text-[11px] uppercase tracking-[0.14em] text-ink-muted"
            >
              Title *
            </label>
            <input
              id="video-title"
              type="text"
              required
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              className="mt-2 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
            {fieldErrors.title && (
              <p className="mt-1 text-xs text-primary">{fieldErrors.title}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="video-slug"
              className="block text-[11px] uppercase tracking-[0.14em] text-ink-muted"
            >
              URL Slug *
            </label>
            <input
              id="video-slug"
              type="text"
              required
              value={slug}
              onChange={(e) => {
                setSlugManuallyEdited(true);
                setSlug(e.target.value);
                setIsDirty(true);
              }}
              className="mt-2 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 font-mono text-xs text-foreground focus:border-primary focus:outline-none"
            />
            {fieldErrors.slug && (
              <p className="mt-1 text-xs text-primary">{fieldErrors.slug}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="video-category"
              className="block text-[11px] uppercase tracking-[0.14em] text-ink-muted"
            >
              Category *
            </label>
            <select
              id="video-category"
              value={category}
              onChange={(e) => {
                setCategory(
                  e.target.value as "cinematography" | "ai_videography"
                );
                setIsDirty(true);
              }}
              className="mt-2 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
            >
              <option value="cinematography">Cinematography</option>
              <option value="ai_videography">AI Films</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="video-year"
                className="block text-[11px] uppercase tracking-[0.14em] text-ink-muted"
              >
                Year (Optional)
              </label>
              <input
                id="video-year"
                type="number"
                min={1900}
                max={2100}
                placeholder="e.g. 2025"
                value={year}
                onChange={(e) => {
                  setYear(e.target.value);
                  setIsDirty(true);
                }}
                className="mt-2 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
              />
              {fieldErrors.year && (
                <p className="mt-1 text-xs text-primary">{fieldErrors.year}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="video-order"
                className="block text-[11px] uppercase tracking-[0.14em] text-ink-muted"
              >
                Display Order
              </label>
              <input
                id="video-order"
                type="number"
                min={0}
                max={9999}
                value={sortOrder}
                onChange={(e) => {
                  setSortOrder(e.target.value);
                  setIsDirty(true);
                }}
                className="mt-2 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Description */}
      <section className="space-y-4 rounded-xl border border-border p-6">
        <h2 className="text-[11px] uppercase tracking-[0.16em] text-ink-muted">
          Project Description
        </h2>
        <div>
          <label
            htmlFor="video-description"
            className="block text-[11px] uppercase tracking-[0.14em] text-ink-muted"
          >
            Editorial Summary (Optional)
          </label>
          <textarea
            id="video-description"
            rows={4}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              setIsDirty(true);
            }}
            className="mt-2 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
          />
          {fieldErrors.description && (
            <p className="mt-1 text-xs text-primary">
              {fieldErrors.description}
            </p>
          )}
        </div>
      </section>

      {/* Section 3: Video & Cover Media */}
      <section className="space-y-5 rounded-xl border border-border p-6">
        <h2 className="text-[11px] uppercase tracking-[0.16em] text-ink-muted">
          Video &amp; Cover Media
        </h2>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          <div className="space-y-5 md:col-span-7">
            <div>
              <label
                htmlFor="video-youtube"
                className="block text-[11px] uppercase tracking-[0.14em] text-ink-muted"
              >
                YouTube Video ID or URL *
              </label>
              <input
                id="video-youtube"
                type="text"
                required
                placeholder="e.g. uJInJ1CUIsE or https://youtu.be/uJInJ1CUIsE"
                value={youtubeInput}
                onChange={(e) => {
                  setYoutubeInput(e.target.value);
                  setIsDirty(true);
                }}
                className="mt-2 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 font-mono text-xs text-foreground focus:border-primary focus:outline-none"
              />
              {previewYoutubeId && (
                <p className="mt-1 text-[11px] text-ink-muted">
                  Extracted ID: <code>{previewYoutubeId}</code>
                </p>
              )}
              {fieldErrors.youtubeInput && (
                <p className="mt-1 text-xs text-primary">
                  {fieldErrors.youtubeInput}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="video-cover"
                className="block text-[11px] uppercase tracking-[0.14em] text-ink-muted"
              >
                Custom Cloudinary Cover ID / URL (Optional)
              </label>
              <input
                id="video-cover"
                type="text"
                placeholder="Leave blank to use YouTube thumbnail"
                value={coverImageUrl}
                onChange={(e) => {
                  setCoverImageUrl(e.target.value);
                  setIsDirty(true);
                }}
                className="mt-2 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 font-mono text-xs text-foreground focus:border-primary focus:outline-none"
              />
              {fieldErrors.coverImageUrl && (
                <p className="mt-1 text-xs text-primary">
                  {fieldErrors.coverImageUrl}
                </p>
              )}
            </div>
          </div>

          <div className="md:col-span-5">
            <p className="mb-2 text-[11px] uppercase tracking-[0.14em] text-ink-muted">
              Thumbnail Preview
            </p>
            <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-border bg-surface-subtle">
              {previewYoutubeId ? (
                <YouTubeThumbnailImage
                  videoId={previewYoutubeId}
                  alt={title || "Video thumbnail preview"}
                  sizes="(max-width: 768px) 100vw, 400px"
                />
              ) : (
                <div className="flex h-full items-center justify-center p-4 text-center text-xs text-ink-muted">
                  Enter a valid YouTube ID or URL to preview thumbnail
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Publication & Actions */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border p-6">
        <label className="flex cursor-pointer items-center gap-3 text-sm text-foreground">
          <input
            type="checkbox"
            checked={isPublished}
            onChange={(e) => {
              setIsPublished(e.target.checked);
              setIsDirty(true);
            }}
            className="h-4 w-4 accent-primary"
          />
          <span>Published (visible on public website)</span>
        </label>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/videos"
            className="rounded-full border border-border px-5 py-2.5 text-[11px] uppercase tracking-[0.14em] text-ink-muted hover:border-foreground hover:text-foreground"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isPending}
            className="rounded-full bg-primary px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-background transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {isPending
              ? "Saving..."
              : mode === "create"
                ? "Create Video"
                : "Save Changes"}
          </button>
        </div>
      </section>

      {statusMessage && (
        <p
          role="status"
          aria-live="polite"
          className={`text-xs ${
            statusMessage.ok ? "text-ink-muted" : "text-primary"
          }`}
        >
          {statusMessage.text}
        </p>
      )}
    </form>
  );
}
