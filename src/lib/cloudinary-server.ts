import "server-only";

import crypto from "node:crypto";
import { eq, or } from "drizzle-orm";
import { db } from "@/db";
import { photographs, videoSnapshots } from "@/db/schema";

export const CLOUDINARY_PHOTO_FOLDER = "sarthak/photographs";
export const ALLOWED_PHOTO_FORMATS = ["jpg", "jpeg", "png", "webp", "avif"] as const;
export const MAX_PHOTO_BYTES = 15 * 1024 * 1024; // 15 MB

function getCloudinaryCredentials() {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Cloudinary upload credentials are not configured (NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET)."
    );
  }

  return { cloudName, apiKey, apiSecret };
}

function signParams(
  params: Record<string, string | number>,
  apiSecret: string
): string {
  const serialized = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");

  return crypto
    .createHash("sha1")
    .update(`${serialized}${apiSecret}`)
    .digest("hex");
}

export function generateSignedPhotoUploadParams() {
  const { cloudName, apiKey, apiSecret } = getCloudinaryCredentials();
  const timestamp = Math.floor(Date.now() / 1000);
  const allowedFormats = ALLOWED_PHOTO_FORMATS.join(",");

  const paramsToSign = {
    allowed_formats: allowedFormats,
    folder: CLOUDINARY_PHOTO_FOLDER,
    timestamp,
  };

  const signature = signParams(paramsToSign, apiSecret);

  return {
    cloudName,
    apiKey,
    timestamp,
    signature,
    folder: CLOUDINARY_PHOTO_FOLDER,
    allowedFormats: ALLOWED_PHOTO_FORMATS,
    maxFileBytes: MAX_PHOTO_BYTES,
  };
}

export interface VerifiedCloudinaryAsset {
  publicId: string;
  secureUrl: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
}

export async function verifyCloudinaryAsset(
  publicId: string
): Promise<VerifiedCloudinaryAsset> {
  if (!publicId.startsWith(`${CLOUDINARY_PHOTO_FOLDER}/`)) {
    throw new Error("Invalid Cloudinary asset folder.");
  }

  const { cloudName, apiKey, apiSecret } = getCloudinaryCredentials();
  const auth = Buffer.from(`${apiKey}:${apiSecret}`).toString("base64");
  const encodedId = publicId
    .split("/")
    .map((seg) => encodeURIComponent(seg))
    .join("/");

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/resources/image/upload/${encodedId}`,
    {
      headers: { Authorization: `Basic ${auth}` },
      cache: "no-store",
    }
  );

  if (!res.ok) {
    throw new Error("Uploaded asset could not be verified on Cloudinary.");
  }

  const data = (await res.json()) as {
    public_id: string;
    secure_url: string;
    width: number;
    height: number;
    format: string;
    bytes: number;
  };

  if (
    !ALLOWED_PHOTO_FORMATS.includes(
      data.format.toLowerCase() as (typeof ALLOWED_PHOTO_FORMATS)[number]
    )
  ) {
    throw new Error(`Unsupported image format: ${data.format}`);
  }

  if (data.bytes > MAX_PHOTO_BYTES) {
    throw new Error("Uploaded file exceeds the 15 MB limit.");
  }

  return {
    publicId: data.public_id,
    secureUrl: data.secure_url,
    width: data.width,
    height: data.height,
    format: data.format,
    bytes: data.bytes,
  };
}

export async function deleteCloudinaryAssetIfUnused(
  publicId: string | null | undefined
): Promise<void> {
  if (!publicId) return;

  const [photoRefs, snapRefs] = await Promise.all([
    db
      .select({ id: photographs.id })
      .from(photographs)
      .where(
        or(
          eq(photographs.cloudinaryPublicId, publicId),
          eq(photographs.imageUrl, publicId)
        )
      )
      .limit(1),
    db
      .select({ id: videoSnapshots.id })
      .from(videoSnapshots)
      .where(
        or(
          eq(videoSnapshots.cloudinaryPublicId, publicId),
          eq(videoSnapshots.imageUrl, publicId)
        )
      )
      .limit(1),
  ]);

  if (photoRefs.length > 0 || snapRefs.length > 0) {
    return;
  }

  try {
    const { cloudName, apiKey, apiSecret } = getCloudinaryCredentials();
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = signParams({ public_id: publicId, timestamp }, apiSecret);

    const body = new URLSearchParams({
      public_id: publicId,
      api_key: apiKey,
      timestamp: String(timestamp),
      signature,
    });

    await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`, {
      method: "POST",
      body,
    });
  } catch {
    // Keep database deletion intact even if remote Cloudinary cleanup fails
  }
}
