import type { Metadata } from "next";
import { Suspense } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { CategoryFilter } from "@/components/work/CategoryFilter";
import { FilteredProjectsView } from "@/components/work/FilteredProjectsView";
import { getProjectsByDiscipline } from "@/content";
import { createPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = createPageMetadata({
  title: "AI Films",
  description:
    "AI films and generative moving-image projects by Sarthak Rajkunwar Bharija.",
  path: "/ai-videography",
});

async function AIVideographyList() {
  const projects = await getProjectsByDiscipline("ai-videography");
  const categories = Array.from(
    new Set(projects.map((p) => p.category).filter(Boolean))
  ) as string[];

  return (
    <>
      {categories.length > 1 && (
        <CategoryFilter categories={categories} basePath="/ai-videography" />
      )}
      <FilteredProjectsView projects={projects} discipline="ai-videography" />
    </>
  );
}

export default function AIVideographyPage() {
  return (
    <PageShell>
      <h1 className="sr-only">AI Films</h1>
      <Suspense
        fallback={
          <div className="flex flex-col gap-5">
            <div className="aspect-video w-full animate-pulse rounded-xl bg-surface-subtle" />
          </div>
        }
      >
        <AIVideographyList />
      </Suspense>
    </PageShell>
  );
}
