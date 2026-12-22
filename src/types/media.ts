export type AspectRatio = "16/9" | "3/2" | "4/3" | "4/5" | "1/1" | "2.39/1";

export interface CloudinaryAsset {
  /** Cloudinary public ID, e.g. "sarthak/photography/ladakh/frame-01" */
  publicId: string;
  /** Descriptive alt text for screen readers and SEO */
  alt: string;
  /** Intrinsic pixel width (required to prevent CLS) */
  width: number;
  /** Intrinsic pixel height (required to prevent CLS) */
  height: number;
  /** Optional caption shown in lightbox or project detail */
  caption?: string;
  /** Optional focal point for cropped thumbnails (maps to Cloudinary g_*) */
  gravity?: "auto" | "center" | "face" | "faces";
}

export interface YouTubeVideo {
  /** 11-character YouTube video ID or full unlisted YouTube URL */
  videoId: string;
  /** Accessible title for iframe */
  title: string;
  /** Display duration, e.g. "03:42" */
  duration?: string;
  /** Frame aspect ratio, defaults to "16/9" */
  aspectRatio?: Extract<AspectRatio, "16/9" | "2.39/1" | "4/3">;
  /** Optional custom high-res still on Cloudinary */
  posterOverride?: CloudinaryAsset;
}
