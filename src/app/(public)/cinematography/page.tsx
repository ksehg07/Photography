import type { Metadata } from "next";
import { Suspense } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { CategoryFilter } from "@/components/work/CategoryFilter";
import { FilteredProjectsView } from "@/components/work/FilteredProjectsView";
import { getProjectsByDiscipline } from "@/content";
import { createPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Cinematography",
  description:
    "Cinematography, showreels, and documentary films by Sarthak Rajkunwar Bharija.",
  path: "/cinematography",
});

async function CinematographyList() {
  const projects = await getProjectsByDiscipline("cinematography");
  const categories = Array.from(
    new Set(projects.map((p) => p.category).filter(Boolean))
  ) as string[];

  return (
    <>
      {categories.length > 1 && (
        <CategoryFilter categories={categories} basePath="/cinematography" />
      )}
      <FilteredProjectsView projects={projects} discipline="cinematography" />
    </>
  );
}

export default function CinematographyPage() {
  return (
    <PageShell>
      <h1 className="sr-only">Cinematography</h1>
      <Suspense
        fallback={
          <div className="flex flex-col gap-5">
            <div className="aspect-video w-full animate-pulse rounded-xl bg-surface-subtle" />
            <div className="aspect-video w-full animate-pulse rounded-xl bg-surface-subtle" />
          </div>
        }
      >
        <CinematographyList />
      </Suspense>
    </PageShell>
  );
}
