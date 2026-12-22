"use client";

import Image from "next/image";
import { useState } from "react";
import type { ContactBannerConfig } from "@/types/site";

interface ContactBannerProps {
  banner: ContactBannerConfig;
}

export function ContactBanner({ banner }: ContactBannerProps) {
  const [hasError, setHasError] = useState(false);

  const isPlaceholder =
    !banner.imageUrl ||
    banner.imageUrl.includes("YOUR_CLOUD_NAME") ||
    hasError;

  return (
      <div className="relative flex aspect-[16/10] min-h-[260px] max-h-[620px] w-full items-end overflow-hidden rounded-xl bg-[#1c1a17] sm:aspect-[2/1] sm:items-center md:aspect-[21/9]">
        {!isPlaceholder && (
          <Image
            src={banner.imageUrl}
            alt={banner.alt}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 96vw"
            onError={() => setHasError(true)}
            className="object-cover object-[62%_30%] sm:object-[56%_35%] md:object-center"
          />
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/15 sm:bg-gradient-to-r sm:from-black/75 sm:via-black/30 sm:to-transparent"
        />

        <div className="relative z-10 w-full p-6 sm:p-10 md:p-14 lg:p-16">
          <p className="max-w-lg whitespace-pre-line font-serif text-3xl font-normal uppercase leading-[1.08] tracking-[0.04em] text-white sm:text-4xl lg:text-5xl">
            {banner.heading}
          </p>
          <p className="mt-3 text-[11px] uppercase tracking-[0.18em] text-white/85 sm:mt-4 sm:text-xs">
            {banner.subheading}
          </p>
        </div>
      </div>
      );
}