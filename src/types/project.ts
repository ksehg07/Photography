import type { CloudinaryAsset, YouTubeVideo } from "./media";

export type Discipline = "photography" | "cinematography" | "ai-videography";

export type ProjectCategory =
  | "editorial"
  | "documentary"
  | "portrait"
  | "architecture"
  | "commercial"
  | "narrative"
  | "music-video"
  | "showreel"
  | "experimental";

export interface ProjectCredit {
  role: string;
  name: string;
  url?: string;
}

export interface Project {
  /** Unique identifier */
  id: string;
  /** URL-safe unique identifier, e.g. "folkroom-edit" */
  slug: string;
  title: string;
  discipline: Discipline;
  /** Optional category tag */
  category?: ProjectCategory;
  /** Optional release year */
  year?: number;
  location?: string;
  client?: string;
  /** Appears in featured ordering */
  featured: boolean;
  /** Explicit sort order (lower = earlier) */
  order: number;
  /** Optional editorial logline / project description */
  summary?: string;
  /** Optional custom Cloudinary cover image (overrides YouTube thumbnail when configured) */
  coverImage?: CloudinaryAsset;
  /** Photo series frames (primarily for photography projects) */
  gallery?: CloudinaryAsset[];
  /** High-resolution cinematic stills displayed below video on video project pages */
  snapshots?: CloudinaryAsset[];
  /** Unlisted YouTube film (for cinematography and AI videography projects) */
  video?: YouTubeVideo;
  credits?: ProjectCredit[];
  /** Whether this item has a dedicated detail page */
  hasDetailPage: boolean;
}
