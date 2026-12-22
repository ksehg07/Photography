import type { Project } from "@/types/project";

export function getProjectHref(project: Project): string {
  if (!project.hasDetailPage) {
    return `/${project.discipline}`;
  }
  return `/${project.discipline}/${project.slug}`;
}
