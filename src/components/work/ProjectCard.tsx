"use client";

import Link from "next/link";
import type { MouseEvent } from "react";
import { CloudinaryImage } from "@/components/media/CloudinaryImage";
import { YouTubeThumbnailImage } from "@/components/media/YouTubeThumbnailImage";
import { isCloudinaryConfigured } from "@/lib/cloudinary";
import { getProjectHref } from "@/lib/project-routes";
import type { Project } from "@/types/project";

interface ProjectCardProps {
  project: Project;
  priority?: boolean;
  /** "cinematic" = 16:9 near-full-width frame; "natural" = preserves original image proportions */
  variant?: "cinematic" | "natural";
  /** Controlled touch-reveal state for hover-incapable devices */
  isRevealed?: boolean;
  onTouchReveal?: (slug: string) => void;
}

export function ProjectCard({
  project,
  priority = false,
  variant = "cinematic",
  isRevealed = false,
  onTouchReveal,
}: ProjectCardProps) {
  const href = getProjectHref(project);
  const hasCustomCover =
    Boolean(project.coverImage) && isCloudinaryConfigured();

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (!onTouchReveal) return;
    const isTouchOnly = window.matchMedia("(hover: none)").matches;
    if (isTouchOnly && !isRevealed) {
      event.preventDefault();
      onTouchReveal(project.slug);
    }
  }

  return (
    <article data-project-slug={project.slug} className="group">
      <Link
        href={href}
        onClick={handleClick}
        aria-label={
          project.year ? `${project.title} (${project.year})` : project.title
        }
        className={`relative block w-full overflow-hidden rounded-xl bg-surface-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
          variant === "cinematic" ? "aspect-video" : ""
        }`}
      >
        {hasCustomCover && project.coverImage ? (
          variant === "cinematic" ? (
            <CloudinaryImage
              asset={project.coverImage}
              fill
              sizes="(max-width: 768px) 100vw, 96vw"
              priority={priority}
              className="object-cover"
            />
          ) : (
            <CloudinaryImage
              asset={project.coverImage}
              sizes="(max-width: 768px) 100vw, 48vw"
              priority={priority}
              className="h-auto w-full object-cover"
            />
          )
        ) : project.video ? (
          <YouTubeThumbnailImage
            videoId={project.video.videoId}
            alt={project.title}
            sizes="(max-width: 768px) 100vw, 96vw"
            priority={priority}
          />
        ) : project.coverImage ? (
          <CloudinaryImage
            asset={project.coverImage}
            sizes="(max-width: 768px) 100vw, 48vw"
            priority={priority}
            className="h-auto w-full object-cover"
          />
        ) : null}

        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 bg-gradient-to-br from-black/65 via-black/35 to-black/15 transition-opacity duration-300 [@media(hover:hover)]:group-hover:opacity-100 group-focus-visible:opacity-100 ${
            isRevealed ? "opacity-100" : "opacity-0"
          }`}
        />

        <div
          className={`pointer-events-none absolute inset-x-0 top-0 p-6 transition-opacity duration-300 [@media(hover:hover)]:group-hover:opacity-100 group-focus-visible:opacity-100 sm:p-8 md:p-10 ${
            isRevealed ? "opacity-100" : "opacity-0"
          }`}
        >
          {project.year !== undefined && (
            <p className="text-xs tracking-[0.14em] text-white/90">
              {project.year}
            </p>
          )}
          <h2
            className={`max-w-xl font-serif text-2xl font-normal leading-tight tracking-wide text-white sm:text-3xl md:text-4xl ${
              project.year !== undefined ? "mt-1.5" : ""
            }`}
          >
            {project.title}
          </h2>
        </div>
      </Link>
    </article>
  );
}
