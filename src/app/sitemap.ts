import type { MetadataRoute } from "next";
import { getDetailProjects } from "@/content";
import { getProjectHref } from "@/lib/project-routes";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://sarthakrajkunwarbharija.in"
).replace(/\/$/, "");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/cinematography`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/photography`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/ai-videography`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];

  let projectRoutes: MetadataRoute.Sitemap = [];
  try {
    const projects = await getDetailProjects();
    projectRoutes = projects.map((project) => ({
      url: `${SITE_URL}${getProjectHref(project)}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    }));
  } catch {
    // Fallback gracefully if database is unreachable during offline build
    projectRoutes = [];
  }

  return [...staticRoutes, ...projectRoutes];
}
