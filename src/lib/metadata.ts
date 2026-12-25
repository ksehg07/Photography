import type { Metadata } from "next";
import { siteConfig } from "@/content/site";
import { getCloudinaryOgImageUrl } from "@/lib/cloudinary";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://sarthakrajkunwarbharija.in"
).replace(/\/$/, "");

interface PageMetadataInput {
  title?: string;
  description?: string;
  path?: string;
  ogPublicId?: string;
}

export function createPageMetadata({
  title,
  description = siteConfig.description,
  path = "/",
  ogPublicId,
}: PageMetadataInput = {}): Metadata {
  const fullTitle = title
    ? `${title} — Sarthak Raj Kunwar Bharija`
    : `Sarthak Raj Kunwar Bharija — Filmmaker, Cinematographer & Creative Director`;

  const ogImage = ogPublicId ? getCloudinaryOgImageUrl(ogPublicId) : undefined;
  const canonicalUrl = new URL(path, SITE_URL).toString();

  return {
    title: fullTitle,
    description,
    metadataBase: new URL(SITE_URL),
    alternates: {
      canonical: canonicalUrl,
    },
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      title: fullTitle,
      description,
      url: canonicalUrl,
      siteName: "Sarthak Raj Kunwar Bharija",
      type: "website",
      ...(ogImage ? { images: [{ url: ogImage, width: 1200, height: 630 }] } : {}),
    },
    twitter: {
      card: ogImage ? "summary_large_image" : "summary",
      title: fullTitle,
      description,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
  };
}
