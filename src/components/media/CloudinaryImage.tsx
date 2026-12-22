import Image from "next/image";
import {
  cloudinaryLoader,
  getCloudinaryBlurUrl,
  isCloudinaryConfigured,
} from "@/lib/cloudinary";
import type { CloudinaryAsset } from "@/types/media";

interface CloudinaryImageProps {
  asset: CloudinaryAsset;
  sizes: string;
  priority?: boolean;
  fill?: boolean;
  className?: string;
}

export function CloudinaryImage({
  asset,
  sizes,
  priority = false,
  fill = false,
  className = "h-auto w-full object-cover",
}: CloudinaryImageProps) {
  if (!isCloudinaryConfigured()) {
    return (
      <div
        role="img"
        aria-label={asset.alt}
        style={
          fill ? undefined : { aspectRatio: `${asset.width} / ${asset.height}` }
        }
        className={`flex w-full items-center justify-center bg-surface-subtle p-6 text-center text-xs text-ink-muted ${
          fill ? "h-full" : ""
        }`}
      >
        <div className="max-w-md space-y-1">
          <p className="font-serif text-sm italic text-foreground/80">
            {asset.alt}
          </p>
          <p className="text-[11px] tracking-wide text-ink-muted/75">
            Placeholder · {asset.publicId} ({asset.width}&times;{asset.height})
          </p>
        </div>
      </div>
    );
  }

  const blurUrl = getCloudinaryBlurUrl(asset.publicId);

  if (fill) {
    return (
      <Image
        loader={cloudinaryLoader}
        src={asset.publicId}
        alt={asset.alt}
        fill
        sizes={sizes}
        priority={priority}
        placeholder={blurUrl ? "blur" : "empty"}
        blurDataURL={blurUrl || undefined}
        className={className}
      />
    );
  }

  return (
    <Image
      loader={cloudinaryLoader}
      src={asset.publicId}
      alt={asset.alt}
      width={asset.width}
      height={asset.height}
      sizes={sizes}
      priority={priority}
      placeholder={blurUrl ? "blur" : "empty"}
      blurDataURL={blurUrl || undefined}
      className={className}
    />
  );
}
