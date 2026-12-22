"use server";

import { and, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { videos, videoSnapshots } from "@/db/schema";
import { assertAdmin } from "@/lib/auth/admin";
import {
  snapshotFormSchema,
  uuidSchema,
  videoFormSchema,
  type SnapshotFormInput,
  type VideoFormInput,
} from "@/lib/validation/admin";
import { extractYouTubeVideoId } from "@/lib/youtube";

export interface ActionResponse<T = undefined> {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string>;
  data?: T;
}

function getDisciplineRoute(category: "cinematography" | "ai_videography") {
  return category === "ai_videography" ? "ai-videography" : "cinematography";
}

function revalidateVideoPaths(
  category: "cinematography" | "ai_videography",
  slug?: string
) {
  const route = getDisciplineRoute(category);
  revalidatePath(`/${route}`);
  if (slug) {
    revalidatePath(`/${route}/${slug}`);
  }
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin");
  revalidatePath("/admin/videos");
}

export async function createVideoAction(
  input: VideoFormInput
): Promise<ActionResponse<{ id: string }>> {
  await assertAdmin();

  const parsed = videoFormSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return {
      ok: false,
      message: "Please fix the highlighted fields.",
      fieldErrors,
    };
  }

  const {
    title,
    slug,
    description,
    category,
    youtubeInput,
    coverImageUrl,
    year,
    sortOrder,
    isPublished,
  } = parsed.data;

  const existing = await db
    .select({ id: videos.id })
    .from(videos)
    .where(eq(videos.slug, slug))
    .limit(1);

  if (existing.length > 0) {
    return {
      ok: false,
      message: "A project with this slug already exists.",
      fieldErrors: { slug: "This slug is already in use." },
    };
  }

  const youtubeVideoId = extractYouTubeVideoId(youtubeInput);

  const [created] = await db
    .insert(videos)
    .values({
      title,
      slug,
      description,
      category,
      youtubeVideoId,
      coverImageUrl,
      year,
      sortOrder,
      isPublished,
    })
    .returning({ id: videos.id });

  revalidateVideoPaths(category, slug);

  return {
    ok: true,
    message: "Video project created.",
    data: { id: created.id },
  };
}

export async function updateVideoAction(
  id: string,
  input: VideoFormInput
): Promise<ActionResponse> {
  await assertAdmin();

  const idCheck = uuidSchema.safeParse(id);
  if (!idCheck.success) {
    return { ok: false, message: "Invalid video ID." };
  }

  const [existing] = await db
    .select()
    .from(videos)
    .where(eq(videos.id, id))
    .limit(1);

  if (!existing) {
    return { ok: false, message: "Video project not found." };
  }

  const parsed = videoFormSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return {
      ok: false,
      message: "Please fix the highlighted fields.",
      fieldErrors,
    };
  }

  const {
    title,
    slug,
    description,
    category,
    youtubeInput,
    coverImageUrl,
    year,
    sortOrder,
    isPublished,
  } = parsed.data;

  const duplicateSlug = await db
    .select({ id: videos.id })
    .from(videos)
    .where(and(eq(videos.slug, slug), ne(videos.id, id)))
    .limit(1);

  if (duplicateSlug.length > 0) {
    return {
      ok: false,
      message: "Another project already uses this slug.",
      fieldErrors: { slug: "This slug is already in use." },
    };
  }

  const youtubeVideoId = extractYouTubeVideoId(youtubeInput);

  await db
    .update(videos)
    .set({
      title,
      slug,
      description,
      category,
      youtubeVideoId,
      coverImageUrl,
      year,
      sortOrder,
      isPublished,
    })
    .where(eq(videos.id, id));

  revalidateVideoPaths(existing.category, existing.slug);
  revalidateVideoPaths(category, slug);
  revalidatePath(`/admin/videos/${id}/edit`);

  return { ok: true, message: "Changes saved." };
}

export async function toggleVideoPublishAction(
  id: string,
  isPublished: boolean
): Promise<ActionResponse> {
  await assertAdmin();

  const idCheck = uuidSchema.safeParse(id);
  if (!idCheck.success) {
    return { ok: false, message: "Invalid video ID." };
  }

  const [updated] = await db
    .update(videos)
    .set({ isPublished })
    .where(eq(videos.id, id))
    .returning({ category: videos.category, slug: videos.slug });

  if (!updated) {
    return { ok: false, message: "Video project not found." };
  }

  revalidateVideoPaths(updated.category, updated.slug);
  revalidatePath(`/admin/videos/${id}/edit`);

  return {
    ok: true,
    message: isPublished ? "Project published." : "Project moved to draft.",
  };
}

export async function deleteVideoAction(id: string): Promise<ActionResponse> {
  await assertAdmin();

  const idCheck = uuidSchema.safeParse(id);
  if (!idCheck.success) {
    return { ok: false, message: "Invalid video ID." };
  }

  const [deleted] = await db
    .delete(videos)
    .where(eq(videos.id, id))
    .returning({ category: videos.category, slug: videos.slug });

  if (!deleted) {
    return { ok: false, message: "Video project not found." };
  }

  revalidateVideoPaths(deleted.category, deleted.slug);

  return { ok: true, message: "Video project deleted." };
}

export async function addVideoSnapshotAction(
  input: SnapshotFormInput
): Promise<ActionResponse<{ id: string }>> {
  await assertAdmin();

  const parsed = snapshotFormSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message || "Invalid snapshot data.",
    };
  }

  const [parent] = await db
    .select({ category: videos.category, slug: videos.slug })
    .from(videos)
    .where(eq(videos.id, parsed.data.videoId))
    .limit(1);

  if (!parent) {
    return { ok: false, message: "Parent video not found." };
  }

  const [created] = await db
    .insert(videoSnapshots)
    .values({
      videoId: parsed.data.videoId,
      imageUrl: parsed.data.imageUrl,
      cloudinaryPublicId: parsed.data.cloudinaryPublicId,
      altText: parsed.data.altText,
      sortOrder: parsed.data.sortOrder,
    })
    .returning({ id: videoSnapshots.id });

  revalidateVideoPaths(parent.category, parent.slug);
  revalidatePath(`/admin/videos/${parsed.data.videoId}/edit`);

  return {
    ok: true,
    message: "Snapshot added.",
    data: { id: created.id },
  };
}

export async function deleteVideoSnapshotAction(
  snapshotId: string
): Promise<ActionResponse> {
  await assertAdmin();

  const idCheck = uuidSchema.safeParse(snapshotId);
  if (!idCheck.success) {
    return { ok: false, message: "Invalid snapshot ID." };
  }

  const [deleted] = await db
    .delete(videoSnapshots)
    .where(eq(videoSnapshots.id, snapshotId))
    .returning({ videoId: videoSnapshots.videoId });

  if (!deleted) {
    return { ok: false, message: "Snapshot not found." };
  }

  const [parent] = await db
    .select({ category: videos.category, slug: videos.slug })
    .from(videos)
    .where(eq(videos.id, deleted.videoId))
    .limit(1);

  if (parent) {
    revalidateVideoPaths(parent.category, parent.slug);
  }
  revalidatePath(`/admin/videos/${deleted.videoId}/edit`);

  return { ok: true, message: "Snapshot removed." };
}
