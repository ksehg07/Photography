"use client";

import { useState } from "react";
import type { CloudinaryAsset } from "@/types/media";
import { CloudinaryImage } from "./CloudinaryImage";
import { LightboxModal } from "./LightboxModal";

interface MediaGridProps {
  assets: CloudinaryAsset[];
}

export function MediaGrid({ assets }: MediaGridProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  return (
    <>
      <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-2 md:gap-6">
        {assets.map((asset, index) => (
          <figure key={asset.publicId} className="group">
            <button
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`View ${asset.alt}`}
              className="block w-full overflow-hidden rounded-xl text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <CloudinaryImage
                asset={asset}
                sizes="(max-width: 768px) 100vw, 48vw"
                priority={index < 2}
                className="h-auto w-full object-cover"
              />
            </button>
            {asset.caption && (
              <figcaption className="mt-2 px-0.5 text-xs text-ink-muted">
                {asset.caption}
              </figcaption>
            )}
          </figure>
        ))}
      </div>

      <LightboxModal
        assets={assets}
        activeIndex={activeIndex}
        onClose={() => setActiveIndex(null)}
        onNavigate={setActiveIndex}
      />
    </>
  );
}
