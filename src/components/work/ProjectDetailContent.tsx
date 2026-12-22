import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { CloudinaryImage } from "@/components/media/CloudinaryImage";
import { MediaGrid } from "@/components/media/MediaGrid";
import { YouTubePlayer } from "@/components/media/YouTubePlayer";
import { CreditsList } from "@/components/work/CreditsList";
import { ProjectNav } from "@/components/work/ProjectNav";
import {
  getAdjacentProjects,
  getProjectByDisciplineAndSlug,
} from "@/content";
import type { Discipline } from "@/types/project";

const DISCIPLINE_LABEL: Record<Discipline, string> = {
  cinematography: "Cinematography",
  photography: "Photography",
  "ai-videography": "AI Films",
};

interface ProjectDetailContentProps {
  params: Promise<{ slug: string }>;
  discipline: Discipline;
}

export async function ProjectDetailContent({
  params,
  discipline,
}: ProjectDetailContentProps) {
  const { slug } = await params;
  const project = await getProjectByDisciplineAndSlug(discipline, slug);

  if (!project) {
    notFound();
  }

  const { previous, next } = await getAdjacentProjects(
    project.slug,
    discipline
  );
  const mediaFrames = project.snapshots ?? project.gallery;
  const backLabel = DISCIPLINE_LABEL[discipline];

  const metaParts = [
    project.year !== undefined ? String(project.year) : null,
    project.location ?? null,
    project.client ?? null,
  ].filter(Boolean);

  return (
    <PageShell>
      <div className="mb-6">
        <Link
          href={`/${discipline}`}
          className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-ink-muted transition-colors hover:text-primary"
        >
          <span aria-hidden="true">&larr;</span>
          <span>Back to {backLabel}</span>
        </Link>
      </div>

      <header className="mb-8 space-y-2">
        {metaParts.length > 0 && (
          <p className="text-xs tracking-[0.14em] text-ink-muted">
            {metaParts.join(" · ")}
          </p>
        )}
        <h1 className="font-serif text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
          {project.title}
        </h1>
        {project.summary && (
          <p className="max-w-2xl pt-1 text-sm leading-relaxed text-ink-muted">
            {project.summary}
          </p>
        )}
      </header>

      {project.video ? (
        <div className="mb-12">
          <YouTubePlayer video={project.video} />
        </div>
      ) : project.coverImage ? (
        <div className="mb-12 overflow-hidden rounded-xl bg-surface-subtle">
          <CloudinaryImage
            asset={project.coverImage}
            sizes="(max-width: 1024px) 100vw, 96vw"
            priority
          />
        </div>
      ) : null}

      {mediaFrames && mediaFrames.length > 0 && (
        <section aria-label="Stills and snapshots" className="mb-12">
          <h2 className="mb-5 text-[11px] uppercase tracking-[0.16em] text-ink-muted">
            Stills &amp; Snapshots
          </h2>
          <MediaGrid assets={mediaFrames} />
        </section>
      )}

      <CreditsList credits={project.credits} />
      <ProjectNav previous={previous} next={next} />
    </PageShell>
  );
}
