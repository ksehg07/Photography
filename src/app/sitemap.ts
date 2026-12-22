import type { MetadataRoute } from "next";
import { getDetailProjects } from "@/content";
import { getProjectHref } from "@/lib/project-routes";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    "/cinematography",
    "/photography",
    "/ai-videography",
    "/contact",
  ].map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date(),
  }));

  const projects = await getDetailProjects();
  const projectRoutes = projects.map((project) => ({
    url: `${SITE_URL}${getProjectHref(project)}`,
    lastModified: new Date(),
  }));

  return [...staticRoutes, ...projectRoutes];
}
