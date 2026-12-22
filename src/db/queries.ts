import "server-only";

import { and, asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  photographs,
  videos,
  videoSnapshots,
  type PhotographRow,
  type VideoRow,
  type VideoSnapshotRow,
} from "@/db/schema";
import type { CloudinaryAsset } from "@/types/media";
import type { Discipline, Project } from "@/types/project";

export type VideoDbCategory = "cinematography" | "ai_videography";

function mapSnapshotToAsset(
  row: VideoSnapshotRow,
  fallbackAlt: string
): CloudinaryAsset {
  return {
    publicId: row.cloudinaryPublicId || row.imageUrl,
    alt: row.altText || fallbackAlt,
    width: 1920,
    height: 1080,
  };
}

function mapVideoRowToProject(
  row: VideoRow,
  snapshots: VideoSnapshotRow[] = []
): Project {
  const discipline: Discipline =
    row.category === "ai_videography" ? "ai-videography" : "cinematography";

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    discipline,
    year: row.year ?? undefined,
    summary: row.description ?? undefined,
    featured: true,
    order: row.sortOrder,
    coverImage: row.coverImageUrl
      ? {
          publicId: row.coverImageUrl,
          alt: row.title,
          width: 1920,
          height: 1080,
        }
      : undefined,
    video: {
      videoId: row.youtubeVideoId,
      title: row.title,
      aspectRatio: "16/9",
    },
    snapshots: snapshots.map((s) => mapSnapshotToAsset(s, row.title)),
    hasDetailPage: true,
  };
}

export async function getPublishedVideosByCategory(
  category: VideoDbCategory
): Promise<Project[]> {
  const rows = await db
    .select()
    .from(videos)
    .where(and(eq(videos.category, category), eq(videos.isPublished, true)))
    .orderBy(asc(videos.sortOrder), asc(videos.createdAt));

  return rows.map((row) => mapVideoRowToProject(row));
}

export async function getPublishedVideoBySlug(
  category: VideoDbCategory,
  slug: string
): Promise<Project | undefined> {
  const [row] = await db
    .select()
    .from(videos)
    .where(
      and(
        eq(videos.category, category),
        eq(videos.slug, slug),
        eq(videos.isPublished, true)
      )
    )
    .limit(1);

  if (!row) return undefined;

  const snapshotRows = await db
    .select()
    .from(videoSnapshots)
    .where(eq(videoSnapshots.videoId, row.id))
    .orderBy(asc(videoSnapshots.sortOrder), asc(videoSnapshots.createdAt));

  return mapVideoRowToProject(row, snapshotRows);
}

export async function getPublishedVideoSlugs(
  category: VideoDbCategory
): Promise<string[]> {
  const rows = await db
    .select({ slug: videos.slug })
    .from(videos)
    .where(and(eq(videos.category, category), eq(videos.isPublished, true)))
    .orderBy(asc(videos.sortOrder));

  return rows.map((r) => r.slug);
}

export async function getPublishedPhotographs(): Promise<PhotographRow[]> {
  return db
    .select()
    .from(photographs)
    .where(eq(photographs.isPublished, true))
    .orderBy(asc(photographs.sortOrder), asc(photographs.createdAt));
}

// --- Admin Queries (only called from requireAdmin()-guarded routes) ---

export async function getAdminOverviewData() {
  const [allVideos, allPhotos] = await Promise.all([
    db.select().from(videos).orderBy(desc(videos.updatedAt)),
    db.select().from(photographs).orderBy(desc(photographs.updatedAt)),
  ]);

  return {
    videosTotal: allVideos.length,
    videosPublished: allVideos.filter((v) => v.isPublished).length,
    videosDraft: allVideos.filter((v) => !v.isPublished).length,
    photosTotal: allPhotos.length,
    photosPublished: allPhotos.filter((p) => p.isPublished).length,
    photosDraft: allPhotos.filter((p) => !p.isPublished).length,
    recentVideos: allVideos.slice(0, 5),
  };
}

export async function getAdminVideosList(): Promise<VideoRow[]> {
  return db
    .select()
    .from(videos)
    .orderBy(asc(videos.category), asc(videos.sortOrder), desc(videos.updatedAt));
}

export async function getAdminVideoWithSnapshots(id: string): Promise<{
  video: VideoRow;
  snapshots: VideoSnapshotRow[];
} | null> {
  const [video] = await db
    .select()
    .from(videos)
    .where(eq(videos.id, id))
    .limit(1);

  if (!video) return null;

  const snapshots = await db
    .select()
    .from(videoSnapshots)
    .where(eq(videoSnapshots.videoId, video.id))
    .orderBy(asc(videoSnapshots.sortOrder), asc(videoSnapshots.createdAt));

  return { video, snapshots };
}

export async function getAdminPhotographsList(): Promise<PhotographRow[]> {
  return db
    .select()
    .from(photographs)
    .orderBy(asc(photographs.sortOrder), desc(photographs.updatedAt));
}

export async function getAdminPhotographById(
  id: string
): Promise<PhotographRow | null> {
  const [row] = await db
    .select()
    .from(photographs)
    .where(eq(photographs.id, id))
    .limit(1);

  return row ?? null;
}
