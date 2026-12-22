import type { ImageLoaderProps } from "next/image";
import type { CloudinaryAsset } from "@/types/media";

const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() ?? "";

export function isCloudinaryConfigured(): boolean {
  return CLOUD_NAME.length > 0;
}

export interface CloudinaryTransformOptions {
  width?: number;
  height?: number;
  crop?: "limit" | "fill";
  gravity?: CloudinaryAsset["gravity"];
  quality?: string;
  blur?: number;
}

export function buildCloudinaryUrl(
  publicId: string,
  options: CloudinaryTransformOptions = {}
): string {
  if (!CLOUD_NAME) {
    return "";
  }

  const transforms: string[] = [
    "f_auto",
    `q_${options.quality ?? "auto:good"}`,
    "fl_strip_profile",
    `c_${options.crop ?? "limit"}`,
  ];

  if (options.width) {
    transforms.push(`w_${options.width}`);
  }
  if (options.height) {
    transforms.push(`h_${options.height}`);
  }
  if (options.crop === "fill" && options.gravity) {
    transforms.push(`g_${options.gravity}`);
  }
  if (options.blur) {
    transforms.push(`e_blur:${options.blur}`);
  }

  const cleanId = publicId.replace(/^\/+/, "");
  return `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/${transforms.join(",")}/${cleanId}`;
}

export function cloudinaryLoader({ src, width, quality }: ImageLoaderProps): string {
  if (src.startsWith("http://") || src.startsWith("https://") || src.startsWith("/")) {
    return src;
  }

  return buildCloudinaryUrl(src, {
    width,
    quality: quality ? String(quality) : "auto",
    crop: "limit",
  });
}

export function getCloudinaryBlurUrl(publicId: string): string {
  return buildCloudinaryUrl(publicId, {
    width: 24,
    quality: "10",
    blur: 800,
  });
}

export function getCloudinaryOgImageUrl(publicId: string): string | undefined {
  if (!CLOUD_NAME) return undefined;
  return buildCloudinaryUrl(publicId, {
    width: 1200,
    height: 630,
    crop: "fill",
    gravity: "auto",
  });
}
