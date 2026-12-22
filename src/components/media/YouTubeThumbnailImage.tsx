"use client";

import Image from "next/image";
import { useState } from "react";
import { getYouTubePosterUrl } from "@/lib/youtube";

interface YouTubeThumbnailImageProps {
  videoId: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}

export function YouTubeThumbnailImage({
  videoId,
  alt,
  sizes,
  priority = false,
  className = "object-cover",
}: YouTubeThumbnailImageProps) {
  const [quality, setQuality] = useState<"maxresdefault" | "hqdefault" | "error">(
    "maxresdefault"
  );

  if (quality === "error") {
    return (
      <div
        role="img"
        aria-label={alt}
        className="flex h-full w-full items-center justify-center bg-surface-subtle p-6 text-center text-xs text-ink-muted"
      >
        <span className="font-serif text-sm italic text-foreground/80">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <Image
      src={getYouTubePosterUrl(videoId, quality)}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={className}
      onError={() => {
        setQuality((prev) =>
          prev === "maxresdefault" ? "hqdefault" : "error"
        );
      }}
    />
  );
}
