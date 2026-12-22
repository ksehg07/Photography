import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProjectDetailContent } from "@/components/work/ProjectDetailContent";
import { ProjectDetailSkeleton } from "@/components/work/ProjectDetailSkeleton";
import {
  getProjectByDisciplineAndSlug,
  getSlugsByDiscipline,
} from "@/content";
import { createPageMetadata } from "@/lib/metadata";

export async function generateStaticParams() {
  const slugs = await getSlugsByDiscipline("cinematography");
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectByDisciplineAndSlug("cinematography", slug);

  if (!project) {
    notFound();
  }

  return createPageMetadata({
    title: project.title,
    description: project.summary,
    path: `/cinematography/${project.slug}`,
    ogPublicId: project.coverImage?.publicId,
  });
}

export default function CinematographyProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<ProjectDetailSkeleton />}>
      <ProjectDetailContent params={params} discipline="cinematography" />
    </Suspense>
  );
}
