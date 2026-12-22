import type { Metadata } from "next";
import { Suspense } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { CategoryFilter } from "@/components/work/CategoryFilter";
import { FilteredProjectsView } from "@/components/work/FilteredProjectsView";
import { getProjectsByDiscipline } from "@/content";
import { createPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Photography",
  description:
    "Documentary, architectural, and editorial photography by Sarthak Rajkunwar Bharija.",
  path: "/photography",
});

async function PhotographyList() {
  const projects = await getProjectsByDiscipline("photography");
  const categories = Array.from(
    new Set(projects.map((p) => p.category).filter(Boolean))
  ) as string[];

  return (
    <>
      {categories.length > 1 && (
        <CategoryFilter categories={categories} basePath="/photography" />
      )}
      <FilteredProjectsView projects={projects} discipline="photography" />
    </>
  );
}

export default function PhotographyPage() {
  return (
    <PageShell
      title="Photography"
      subtitle="Documentary, architectural, and editorial still frames presented in their original proportions."
    >
      <Suspense fallback={null}>
        <PhotographyList />
      </Suspense>
    </PageShell>
  );
}
