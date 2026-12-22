import Link from "next/link";
import { getProjectHref } from "@/lib/project-routes";
import type { Project } from "@/types/project";

interface ProjectNavProps {
  previous: Project | null;
  next: Project | null;
}

export function ProjectNav({ previous, next }: ProjectNavProps) {
  if (!previous && !next) return null;

  return (
    <nav
      aria-label="Project navigation"
      className="mt-16 flex items-center justify-between border-t border-border pt-6 text-xs uppercase tracking-widest"
    >
      <div>
        {previous && (
          <Link
            href={getProjectHref(previous)}
            className="text-ink-muted transition-colors hover:text-primary"
          >
            &larr; {previous.title}
          </Link>
        )}
      </div>
      <div>
        {next && (
          <Link
            href={getProjectHref(next)}
            className="text-ink-muted transition-colors hover:text-primary"
          >
            {next.title} &rarr;
          </Link>
        )}
      </div>
    </nav>
  );
}
