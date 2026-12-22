"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import {
  createPhotographAction,
  updatePhotographAction,
} from "@/actions/photographs";
import type { PhotographRow } from "@/db/schema";
import { photographFormSchema } from "@/lib/validation/admin";

interface PhotographEditorFormProps {
  mode: "create" | "edit";
  initialPhoto?: PhotographRow;
}

type ImageSourceMode = "upload" | "url";

const ACCEPTED_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
];
const MAX_BYTES = 15 * 1024 * 1024; // 15 MB

interface SignedUploadResponse {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  allowedFormats: string[];
  message?: string;
}

function titleFromFilename(name: string): string {
  return name
    .replace(/\.[^/.]+$/, "")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function PhotographEditorForm({
  mode,
  initialPhoto,
}: PhotographEditorFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();

  // Image source state (default to Upload on create, URL on edit)
  const [sourceMode, setSourceMode] = useState<ImageSourceMode>(
    mode === "create" ? "upload" : "url"
  );
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [uploadedPublicId, setUploadedPublicId] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploadPhase, setUploadPhase] = useState<
    "idle" | "uploading" | "verifying" | "error"
  >("idle");
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Preserved metadata fields
  const [title, setTitle] = useState(initialPhoto?.title ?? "");
  const [description, setDescription] = useState(
    initialPhoto?.description ?? ""
  );
  const [imageUrl, setImageUrl] = useState(initialPhoto?.imageUrl ?? "");
  const [cloudinaryPublicId, setCloudinaryPublicId] = useState(
    initialPhoto?.cloudinaryPublicId ?? ""
  );
  const [altText, setAltText] = useState(initialPhoto?.altText ?? "");
  const [width, setWidth] = useState(
    initialPhoto?.width ? String(initialPhoto.width) : ""
  );
  const [height, setHeight] = useState(
    initialPhoto?.height ? String(initialPhoto.height) : ""
  );
  const [isPublished, setIsPublished] = useState(
    initialPhoto?.isPublished ?? false
  );

  const [urlPreviewError, setUrlPreviewError] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [statusMessage, setStatusMessage] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (localPreviewUrl) {
        URL.revokeObjectURL(localPreviewUrl);
      }
    };
  }, [localPreviewUrl]);

  useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  function handleSelectFile(file: File | null) {
    if (!file) return;

    if (!ACCEPTED_MIME_TYPES.includes(file.type.toLowerCase())) {
      setUploadError("Unsupported format. Use JPG, PNG, WebP, or AVIF.");
      setUploadPhase("error");
      return;
    }
    if (file.size > MAX_BYTES) {
      setUploadError("File exceeds the 15 MB maximum upload size.");
      setUploadPhase("error");
      return;
    }

    if (localPreviewUrl) {
      URL.revokeObjectURL(localPreviewUrl);
    }

    const preview = URL.createObjectURL(file);
    setSelectedFile(file);
    setLocalPreviewUrl(preview);
    setUploadedPublicId(null);
    setUploadProgress(0);
    setUploadPhase("idle");
    setUploadError(null);
    setIsDirty(true);

    if (!title.trim()) {
      setTitle(titleFromFilename(file.name));
    }
  }

  function handleRemoveFile() {
    if (localPreviewUrl) {
      URL.revokeObjectURL(localPreviewUrl);
    }
    setSelectedFile(null);
    setLocalPreviewUrl(null);
    setUploadedPublicId(null);
    setUploadProgress(0);
    setUploadPhase("idle");
    setUploadError(null);
  }

  function handleFileInputChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    handleSelectFile(file);
    event.target.value = "";
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0] ?? null;
    handleSelectFile(file);
  }

  async function uploadToCloudinary(file: File): Promise<string> {
    setUploadPhase("uploading");
    setUploadProgress(0);
    setUploadError(null);

    const signRes = await fetch("/api/admin/cloudinary/sign", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
      }),
    });

    const signed = (await signRes.json()) as SignedUploadResponse;
    if (!signRes.ok) {
      throw new Error(signed.message || "Failed to obtain upload signature.");
    }

    return new Promise<string>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open(
        "POST",
        `https://api.cloudinary.com/v1_1/${signed.cloudName}/image/upload`
      );

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          setUploadProgress(Math.round((e.loaded / e.total) * 100));
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          const resp = JSON.parse(xhr.responseText) as {
            public_id?: string;
            width?: number;
            height?: number;
          };
          if (resp.public_id) {
            if (resp.width) setWidth(String(resp.width));
            if (resp.height) setHeight(String(resp.height));
            resolve(resp.public_id);
          } else {
            reject(new Error("Cloudinary response missing public_id."));
          }
        } else {
          reject(new Error("Cloudinary rejected the upload."));
        }
      };

      xhr.onerror = () => reject(new Error("Network error during upload."));

      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", signed.apiKey);
      formData.append("timestamp", String(signed.timestamp));
      formData.append("signature", signed.signature);
      formData.append("folder", signed.folder);
      formData.append("allowed_formats", signed.allowedFormats.join(","));

      xhr.send(formData);
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting || isPending) return;

    setFieldErrors({});
    setStatusMessage(null);
    setUploadError(null);

    if (sourceMode === "upload" && !selectedFile && !uploadedPublicId) {
      setUploadError("Please select a photograph to upload.");
      setUploadPhase("error");
      return;
    }

    // Validate metadata (or URL mode fields) before uploading
    const precheckPayload = {
      title,
      description,
      uploadedPublicId:
        sourceMode === "upload" ? uploadedPublicId ?? "pending-upload" : undefined,
      imageUrl: sourceMode === "url" ? imageUrl : "",
      cloudinaryPublicId: sourceMode === "url" ? cloudinaryPublicId : undefined,
      altText,
      width: width.trim() ? Number(width) : null,
      height: height.trim() ? Number(height) : null,
      sortOrder: initialPhoto?.sortOrder ?? 0,
      isPublished,
    };

    const precheck = photographFormSchema.safeParse(precheckPayload);
    if (!precheck.success) {
      const errors: Record<string, string> = {};
      for (const issue of precheck.error.issues) {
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

    setIsSubmitting(true);

    try {
      let resolvedUploadedPublicId = uploadedPublicId;

      if (sourceMode === "upload" && selectedFile && !resolvedUploadedPublicId) {
        resolvedUploadedPublicId = await uploadToCloudinary(selectedFile);
        setUploadedPublicId(resolvedUploadedPublicId);
      }

      if (sourceMode === "upload") {
        setUploadPhase("verifying");
      }

      const finalPayload = {
        title,
        description,
        uploadedPublicId:
          sourceMode === "upload" ? resolvedUploadedPublicId ?? undefined : undefined,
        imageUrl: sourceMode === "url" ? imageUrl : "",
        cloudinaryPublicId: sourceMode === "url" ? cloudinaryPublicId : undefined,
        altText,
        width: width.trim() ? Number(width) : null,
        height: height.trim() ? Number(height) : null,
        sortOrder: initialPhoto?.sortOrder ?? 0,
        isPublished,
      };

      startTransition(async () => {
        if (mode === "create") {
          const res = await createPhotographAction(finalPayload);
          if (!res.ok) {
            setFieldErrors(res.fieldErrors ?? {});
            setStatusMessage({ ok: false, text: res.message });
            setUploadPhase("error");
            setIsSubmitting(false);
            return;
          }
          setIsDirty(false);
          setIsSubmitting(false);
          router.push(`/admin/photographs/${res.data!.id}/edit`);
          router.refresh();
        } else if (initialPhoto) {
          const res = await updatePhotographAction(initialPhoto.id, finalPayload);
          if (!res.ok) {
            setFieldErrors(res.fieldErrors ?? {});
            setStatusMessage({ ok: false, text: res.message });
            setUploadPhase("error");
            setIsSubmitting(false);
            return;
          }
          setIsDirty(false);
          setUploadPhase("idle");
          setStatusMessage({ ok: true, text: res.message });
          setIsSubmitting(false);
          router.refresh();
        }
      });
    } catch (err) {
      setUploadPhase("error");
      setUploadError(err instanceof Error ? err.message : "Upload failed.");
      setIsSubmitting(false);
    }
  }

  const busy = isSubmitting || isPending;
  const canPreviewUrl =
    sourceMode === "url" &&
    imageUrl.trim().startsWith("https://") &&
    !urlPreviewError;

  return (
    <form onSubmit={handleSubmit} className="space-y-8" noValidate>
      {/* Image Source Selector */}
      <section className="space-y-5 rounded-xl border border-border p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-[11px] uppercase tracking-[0.16em] text-ink-muted">
            Image Source
          </h2>

          <div
            role="tablist"
            aria-label="Photograph image source"
            className="inline-flex rounded-full border border-border bg-surface-subtle/40 p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={sourceMode === "upload"}
              disabled={busy}
              onClick={() => setSourceMode("upload")}
              className={`rounded-full px-4 py-1.5 text-[11px] uppercase tracking-[0.14em] transition-colors ${
                sourceMode === "upload"
                  ? "bg-primary font-medium text-background"
                  : "text-ink-muted hover:text-foreground"
              }`}
            >
              Upload from Device
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={sourceMode === "url"}
              disabled={busy}
              onClick={() => setSourceMode("url")}
              className={`rounded-full px-4 py-1.5 text-[11px] uppercase tracking-[0.14em] transition-colors ${
                sourceMode === "url"
                  ? "bg-primary font-medium text-background"
                  : "text-ink-muted hover:text-foreground"
              }`}
            >
              Image URL
            </button>
          </div>
        </div>

        {sourceMode === "upload" ? (
          <div className="space-y-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handleFileInputChange}
              className="sr-only"
              aria-label="Select photograph from device"
            />

            {!localPreviewUrl ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`flex flex-col items-center justify-center rounded-lg border border-dashed px-6 py-10 text-center transition-colors ${
                  isDragging
                    ? "border-primary bg-primary/5"
                    : "border-border bg-surface-subtle/20"
                }`}
              >
                <p className="font-serif text-lg text-foreground">
                  Drag and drop photograph here
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  JPG, PNG, WebP, or AVIF · Maximum 15 MB
                </p>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-4 rounded-full border border-border px-5 py-2 text-[11px] uppercase tracking-[0.14em] text-foreground hover:border-primary hover:text-primary disabled:opacity-50"
                >
                  Choose File
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-4 rounded-lg border border-border p-4 sm:flex-row sm:items-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={localPreviewUrl}
                  alt={title || "Selected photograph preview"}
                  onLoad={(e) => {
                    const img = e.currentTarget;
                    if (img.naturalWidth && img.naturalHeight) {
                      setWidth((prev) => prev || String(img.naturalWidth));
                      setHeight((prev) => prev || String(img.naturalHeight));
                    }
                  }}
                  className="max-h-36 w-full rounded object-contain sm:w-48"
                />

                <div className="min-w-0 flex-1 space-y-2">
                  <p className="truncate text-xs font-medium text-foreground">
                    {selectedFile?.name}
                  </p>
                  {selectedFile && (
                    <p className="text-[11px] text-ink-muted">
                      {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                      {uploadedPublicId ? " · Uploaded to Cloudinary" : ""}
                    </p>
                  )}

                  {(uploadPhase === "uploading" ||
                    uploadPhase === "verifying") && (
                    <div className="space-y-1">
                      <p className="text-[11px] text-ink-muted">
                        {uploadPhase === "uploading"
                          ? `Uploading to Cloudinary (${uploadProgress}%)...`
                          : "Verifying asset & saving..."}
                      </p>
                      <div className="h-1 w-full overflow-hidden rounded bg-surface-subtle">
                        <div
                          className="h-full bg-primary transition-[width] duration-200"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {!busy && (
                    <div className="flex items-center gap-4 pt-1 text-[11px] uppercase tracking-[0.12em]">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="text-foreground hover:text-primary"
                      >
                        Replace
                      </button>
                      <button
                        type="button"
                        onClick={handleRemoveFile}
                        className="text-primary hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {uploadError && (
              <p role="alert" className="text-xs text-primary">
                {uploadError}
              </p>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
            <div className="space-y-4 md:col-span-7">
              <div>
                <label
                  htmlFor="photo-url"
                  className="block text-[11px] uppercase tracking-[0.14em] text-ink-muted"
                >
                  Image URL / Cloudinary Path *
                </label>
                <input
                  id="photo-url"
                  type="text"
                  value={imageUrl}
                  onChange={(e) => {
                    setImageUrl(e.target.value);
                    setUrlPreviewError(false);
                    setIsDirty(true);
                  }}
                  placeholder="https://res.cloudinary.com/... or public ID"
                  className="mt-2 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 font-mono text-xs text-foreground focus:border-primary focus:outline-none"
                />
                {fieldErrors.imageUrl && (
                  <p className="mt-1 text-xs text-primary">
                    {fieldErrors.imageUrl}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="photo-cid"
                  className="block text-[11px] uppercase tracking-[0.14em] text-ink-muted"
                >
                  Cloudinary Public ID (Optional)
                </label>
                <input
                  id="photo-cid"
                  type="text"
                  value={cloudinaryPublicId}
                  onChange={(e) => {
                    setCloudinaryPublicId(e.target.value);
                    setIsDirty(true);
                  }}
                  className="mt-2 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 font-mono text-xs text-foreground focus:border-primary focus:outline-none"
                />
              </div>

            </div>

            <div className="md:col-span-5">
              <p className="mb-2 text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                Preview
              </p>
              <div className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-lg border border-border bg-surface-subtle">
                {canPreviewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imageUrl.trim()}
                    alt={altText || title || "Image preview"}
                    onError={() => setUrlPreviewError(true)}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <p className="px-4 text-center text-xs text-ink-muted">
                    Enter an HTTPS image URL to preview
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Metadata Section (Preserved across source mode switches) */}
      <section className="space-y-5 rounded-xl border border-border p-6">
        <h2 className="text-[11px] uppercase tracking-[0.16em] text-ink-muted">
          Photograph Metadata
        </h2>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label
              htmlFor="photo-title"
              className="block text-[11px] uppercase tracking-[0.14em] text-ink-muted"
            >
              Title *
            </label>
            <input
              id="photo-title"
              type="text"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setIsDirty(true);
              }}
              className="mt-2 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
            {fieldErrors.title && (
              <p className="mt-1 text-xs text-primary">{fieldErrors.title}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="photo-alt"
              className="block text-[11px] uppercase tracking-[0.14em] text-ink-muted"
            >
              Alt Text
            </label>
            <input
              id="photo-alt"
              type="text"
              value={altText}
              onChange={(e) => {
                setAltText(e.target.value);
                setIsDirty(true);
              }}
              className="mt-2 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="photo-width"
              className="block text-[11px] uppercase tracking-[0.14em] text-ink-muted"
            >
              Width (px)
            </label>
            <input
              id="photo-width"
              type="number"
              placeholder="Auto-filled on upload"
              value={width}
              onChange={(e) => {
                setWidth(e.target.value);
                setIsDirty(true);
              }}
              className="mt-2 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="photo-height"
              className="block text-[11px] uppercase tracking-[0.14em] text-ink-muted"
            >
              Height (px)
            </label>
            <input
              id="photo-height"
              type="number"
              placeholder="Auto-filled on upload"
              value={height}
              onChange={(e) => {
                setHeight(e.target.value);
                setIsDirty(true);
              }}
              className="mt-2 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="photo-desc"
            className="block text-[11px] uppercase tracking-[0.14em] text-ink-muted"
          >
            Description (Optional)
          </label>
          <textarea
            id="photo-desc"
            rows={3}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              setIsDirty(true);
            }}
            className="mt-2 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
          />
        </div>
      </section>

      {/* Publication & Submission */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border p-6">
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
          <span>Published (visible on public gallery)</span>
        </label>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/photographs"
            className="rounded-full border border-border px-5 py-2.5 text-[11px] uppercase tracking-[0.14em] text-ink-muted hover:border-foreground hover:text-foreground"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={busy}
            className="rounded-full bg-primary px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-background transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {busy
              ? "Saving..."
              : mode === "create"
                ? "Add Photograph"
                : "Save Changes"}
          </button>
        </div>
      </div>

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
