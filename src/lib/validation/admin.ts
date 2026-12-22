import { z } from "zod";
import { extractYouTubeVideoId } from "@/lib/youtube";

export const uuidSchema = z.string().uuid("Invalid record ID.");

export const slugSchema = z
  .string()
  .trim()
  .min(2, "Slug must be at least 2 characters.")
  .max(120, "Slug must be 120 characters or fewer.")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug may only contain lowercase letters, numbers, and hyphens."
  );

export function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export const videoFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required.")
    .max(200, "Title must be 200 characters or fewer."),
  slug: slugSchema,
  description: z
    .string()
    .trim()
    .max(2000, "Description must be 2000 characters or fewer.")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  category: z.enum(["cinematography", "ai_videography"]),
  youtubeInput: z
    .string()
    .trim()
    .min(1, "YouTube video ID or URL is required.")
    .refine(
      (val) => {
        try {
          extractYouTubeVideoId(val);
          return true;
        } catch {
          return false;
        }
      },
      { message: "Enter a valid 11-character YouTube ID or YouTube URL." }
    ),
  coverImageUrl: z
    .string()
    .trim()
    .max(500, "Cover image URL/ID is too long.")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  year: z
    .union([z.number().int().min(1900).max(2100), z.null(), z.undefined()])
    .optional()
    .transform((v) => (typeof v === "number" && !Number.isNaN(v) ? v : null)),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  isPublished: z.boolean().default(false),
});

export const snapshotFormSchema = z.object({
  videoId: uuidSchema,
  imageUrl: z
    .string()
    .trim()
    .min(1, "Image URL or Cloudinary public ID is required.")
    .max(500),
  cloudinaryPublicId: z
    .string()
    .trim()
    .max(300)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  altText: z
    .string()
    .trim()
    .max(300)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

export const photographFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Title is required.")
      .max(200, "Title must be 200 characters or fewer."),
    description: z
      .string()
      .trim()
      .max(2000)
      .optional()
      .transform((v) => (v && v.length > 0 ? v : null)),
    uploadedPublicId: z
      .string()
      .trim()
      .max(300)
      .optional()
      .transform((v) => (v && v.length > 0 ? v : null)),
    imageUrl: z
      .string()
      .trim()
      .max(500)
      .optional()
      .transform((v) => (v && v.length > 0 ? v : "")),
    cloudinaryPublicId: z
      .string()
      .trim()
      .max(300)
      .optional()
      .transform((v) => (v && v.length > 0 ? v : null)),
    altText: z
      .string()
      .trim()
      .max(300)
      .optional()
      .transform((v) => (v && v.length > 0 ? v : null)),
    width: z
      .union([z.number().int().positive().max(20000), z.null(), z.undefined()])
      .optional()
      .transform((v) =>
        typeof v === "number" && !Number.isNaN(v) ? v : null
      ),
    height: z
      .union([z.number().int().positive().max(20000), z.null(), z.undefined()])
      .optional()
      .transform((v) =>
        typeof v === "number" && !Number.isNaN(v) ? v : null
      ),
    sortOrder: z.number().int().min(0).max(9999).default(0),
    isPublished: z.boolean().default(false),
  })
  .superRefine((data, ctx) => {
    if (!data.uploadedPublicId && data.imageUrl.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["imageUrl"],
        message: "Image URL or Cloudinary path is required.",
      });
    }
  });

export type VideoFormInput = z.input<typeof videoFormSchema>;
export type SnapshotFormInput = z.input<typeof snapshotFormSchema>;
export type PhotographFormInput = z.input<typeof photographFormSchema>;
