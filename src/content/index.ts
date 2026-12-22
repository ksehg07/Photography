import "server-only";

import {
  getPublishedPhotographs,
  getPublishedVideoBySlug,
  getPublishedVideosByCategory,
  getPublishedVideoSlugs,
  type VideoDbCategory,
} from "@/db/queries";
import { photographyProjects } from "./photography";
import type { Discipline, Project } from "@/types/project";

function toVideoDbCategory(discipline: Discipline): VideoDbCategory | null {
  if (discipline === "cinematography") return "cinematography";
  if (discipline === "ai-videography") return "ai_videography";
  return null;
}

export async function getProjectsByDiscipline(
  discipline: Discipline
): Promise<Project[]> {
  const dbCategory = toVideoDbCategory(discipline);
  if (dbCategory) {
    return getPublishedVideosByCategory(dbCategory);
  }

  const dbPhotos = await getPublishedPhotographs();
  if (dbPhotos.length > 0) {
    return dbPhotos.map((p) => ({
      id: p.id,
      slug: p.id,
      title: p.title,
      discipline: "photography",
      summary: p.description ?? undefined,
      featured: true,
      order: p.sortOrder,
      coverImage: {
        publicId: p.cloudinaryPublicId || p.imageUrl,
        alt: p.altText || p.title,
        width: p.width ?? 1600,
        height: p.height ?? 1067,
        gravity: "auto",
      },
      hasDetailPage: false,
    }));
  }

  return photographyProjects
    .filter((project) => project.discipline === discipline)
    .sort((a, b) => a.order - b.order);
}

export async function getProjectByDisciplineAndSlug(
  discipline: Discipline,
  slug: string
): Promise<Project | undefined> {
  const dbCategory = toVideoDbCategory(discipline);
  if (dbCategory) {
    return getPublishedVideoBySlug(dbCategory, slug);
  }

  return photographyProjects.find(
    (project) =>
      project.discipline === discipline &&
      project.slug === slug &&
      project.hasDetailPage
  );
}

export async function getSlugsByDiscipline(
  discipline: Discipline
): Promise<string[]> {
  const dbCategory = toVideoDbCategory(discipline);
  if (dbCategory) {
    return getPublishedVideoSlugs(dbCategory);
  }

  return photographyProjects
    .filter((p) => p.discipline === discipline && p.hasDetailPage)
    .map((p) => p.slug);
}

export async function getDetailProjects(): Promise<Project[]> {
  const [cine, ai] = await Promise.all([
    getPublishedVideosByCategory("cinematography"),
    getPublishedVideosByCategory("ai_videography"),
  ]);
  const photo = photographyProjects.filter((p) => p.hasDetailPage);
  return [...cine, ...photo, ...ai];
}

export async function getAdjacentProjects(
  slug: string,
  discipline: Discipline
): Promise<{ previous: Project | null; next: Project | null }> {
  const projects = await getProjectsByDiscipline(discipline);
  const pool = projects.filter((p) => p.hasDetailPage);
  const index = pool.findIndex((p) => p.slug === slug);

  if (index === -1) {
    return { previous: null, next: null };
  }

  return {
    previous: index > 0 ? pool[index - 1] : null,
    next: index < pool.length - 1 ? pool[index + 1] : null,
  };
}
