"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { CloudinaryImage } from "@/components/media/CloudinaryImage";
import { LightboxModal } from "@/components/media/LightboxModal";
import { ProjectCard } from "@/components/work/ProjectCard";
import type { CloudinaryAsset } from "@/types/media";
import type { Discipline, Project } from "@/types/project";

interface FilteredProjectsViewProps {
  projects: Project[];
  discipline: Discipline;
}

export function FilteredProjectsView({
  projects,
  discipline,
}: FilteredProjectsViewProps) {
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get("category") ?? "all";
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [revealedSlug, setRevealedSlug] = useState<string | null>(null);

  useEffect(() => {
    if (!revealedSlug) return;

    const handlePointerDownOutside = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      const card = target.closest("[data-project-slug]");
      if (!card || card.getAttribute("data-project-slug") !== revealedSlug) {
        setRevealedSlug(null);
      }
    };

    const handleScroll = () => {
      setRevealedSlug(null);
    };

    document.addEventListener("pointerdown", handlePointerDownOutside);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", handlePointerDownOutside);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [revealedSlug]);

  const filtered =
    activeCategory === "all"
      ? projects
      : projects.filter((p) => p.category === activeCategory);

  if (discipline === "photography") {
    const standaloneAssets: CloudinaryAsset[] = filtered
      .filter((p) => !p.hasDetailPage && p.coverImage)
      .map((p) => ({
        ...p.coverImage!,
        caption: p.year ? `${p.title} (${p.year})` : p.title,
      }));

    return (
      <>
        <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-2 md:gap-6">
          {filtered.map((project, index) => {
            if (project.hasDetailPage) {
              return (
                <ProjectCard
                  key={project.slug}
                  project={project}
                  variant="natural"
                  priority={index < 2}
                  isRevealed={revealedSlug === project.slug}
                  onTouchReveal={setRevealedSlug}
                />
              );
            }

            if (!project.coverImage) return null;

            const assetIndex = standaloneAssets.findIndex(
              (a) => a.publicId === project.coverImage!.publicId
            );
            const isRevealed = revealedSlug === project.slug;

            return (
              <article
                key={project.slug}
                data-project-slug={project.slug}
                className="group"
              >
                <button
                  type="button"
                  onClick={() => {
                    const isTouchOnly =
                      window.matchMedia("(hover: none)").matches;
                    if (isTouchOnly && !isRevealed) {
                      setRevealedSlug(project.slug);
                      return;
                    }
                    setRevealedSlug(null);
                    setLightboxIndex(assetIndex);
                  }}
                  aria-label={
                    project.year
                      ? `View ${project.title} (${project.year})`
                      : `View ${project.title}`
                  }
                  className="relative block w-full overflow-hidden rounded-xl bg-surface-subtle text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <CloudinaryImage
                    asset={project.coverImage}
                    sizes="(max-width: 768px) 100vw, 48vw"
                    priority={index < 2}
                    className="h-auto w-full object-cover"
                  />

                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 bg-gradient-to-br from-black/65 via-black/35 to-black/15 transition-opacity duration-300 [@media(hover:hover)]:group-hover:opacity-100 group-focus-visible:opacity-100 ${
                      isRevealed ? "opacity-100" : "opacity-0"
                    }`}
                  />

                  <div
                    className={`pointer-events-none absolute inset-x-0 top-0 p-6 transition-opacity duration-300 [@media(hover:hover)]:group-hover:opacity-100 group-focus-visible:opacity-100 sm:p-8 ${
                      isRevealed ? "opacity-100" : "opacity-0"
                    }`}
                  >
                    {project.year !== undefined && (
                      <p className="text-xs tracking-[0.14em] text-white/90">
                        {project.year}
                      </p>
                    )}
                    <h2
                      className={`font-serif text-2xl font-normal leading-tight tracking-wide text-white sm:text-3xl ${
                        project.year !== undefined ? "mt-1.5" : ""
                      }`}
                    >
                      {project.title}
                    </h2>
                  </div>
                </button>
              </article>
            );
          })}
        </div>

        <LightboxModal
          assets={standaloneAssets}
          activeIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={setLightboxIndex}
        />
      </>
    );
  }

  // Cinematography & AI Films: single-column near-full-width 16:9 clean thumbnails
  return (
    <div className="flex flex-col gap-4 sm:gap-5 md:gap-6">
      {filtered.map((project, index) => (
        <ProjectCard
          key={project.slug}
          project={project}
          variant="cinematic"
          priority={index === 0}
          isRevealed={revealedSlug === project.slug}
          onTouchReveal={setRevealedSlug}
        />
      ))}
    </div>
  );
}
