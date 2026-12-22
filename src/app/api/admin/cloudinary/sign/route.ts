import { NextResponse } from "next/server";
import { z } from "zod";
import { assertAdmin } from "@/lib/auth/admin";
import {
  ALLOWED_PHOTO_FORMATS,
  generateSignedPhotoUploadParams,
  MAX_PHOTO_BYTES,
} from "@/lib/cloudinary-server";
import { checkRateLimit } from "@/lib/rate-limit";

const signRequestSchema = z.object({
  fileName: z.string().trim().min(1).max(255),
  fileSize: z.number().int().positive().max(MAX_PHOTO_BYTES, {
    message: "File exceeds the 15 MB maximum upload size.",
  }),
  mimeType: z
    .string()
    .refine(
      (type) =>
        [
          "image/jpeg",
          "image/jpg",
          "image/png",
          "image/webp",
          "image/avif",
        ].includes(type.toLowerCase()),
      {
        message: `Unsupported file type. Allowed: ${ALLOWED_PHOTO_FORMATS.join(", ")}.`,
      }
    ),
});

export async function POST(request: Request) {
  let adminId: string;
  try {
    const admin = await assertAdmin();
    adminId = admin.authUserId;
  } catch (err) {
    const code = err instanceof Error && err.message === "FORBIDDEN" ? 403 : 401;
    return NextResponse.json({ message: "Unauthorized." }, { status: code });
  }

  const rate = checkRateLimit(`cld-sign:${adminId}`, 30, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { message: "Too many upload requests. Please wait a minute." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Invalid request payload." },
      { status: 400 }
    );
  }

  const parsed = signRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        message:
          parsed.error.issues[0]?.message || "Invalid upload file parameters.",
      },
      { status: 400 }
    );
  }

  try {
    const signed = generateSignedPhotoUploadParams();
    return NextResponse.json(signed, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      {
        message:
          err instanceof Error
            ? err.message
            : "Cloudinary upload is not configured.",
      },
      { status: 500 }
    );
  }
}
