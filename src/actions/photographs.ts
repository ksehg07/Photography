"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { photographs } from "@/db/schema";
import { assertAdmin } from "@/lib/auth/admin";
import {
  deleteCloudinaryAssetIfUnused,
  verifyCloudinaryAsset,
} from "@/lib/cloudinary-server";
import {
  photographFormSchema,
  uuidSchema,
  type PhotographFormInput,
} from "@/lib/validation/admin";
import type { ActionResponse } from "./videos";

function revalidatePhotoPaths(id?: string) {
  revalidatePath("/photography");
  revalidatePath("/admin");
  revalidatePath("/admin/photographs");
  if (id) {
    revalidatePath(`/admin/photographs/${id}/edit`);
  }
}

export async function createPhotographAction(
  input: PhotographFormInput
): Promise<ActionResponse<{ id: string }>> {
  await assertAdmin();

  const parsed = photographFormSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return {
      ok: false,
      message: "Please fix the highlighted fields.",
      fieldErrors,
    };
  }

  let resolvedImageUrl = parsed.data.imageUrl;
  let resolvedPublicId = parsed.data.cloudinaryPublicId;
  let resolvedWidth = parsed.data.width;
  let resolvedHeight = parsed.data.height;

  if (parsed.data.uploadedPublicId) {
    try {
      const verified = await verifyCloudinaryAsset(parsed.data.uploadedPublicId);
      resolvedImageUrl = verified.secureUrl;
      resolvedPublicId = verified.publicId;
      resolvedWidth = verified.width;
      resolvedHeight = verified.height;
    } catch (err) {
      return {
        ok: false,
        message:
          err instanceof Error
            ? err.message
            : "Failed to verify uploaded asset on Cloudinary.",
      };
    }
  }

  const [created] = await db
    .insert(photographs)
    .values({
      title: parsed.data.title,
      description: parsed.data.description,
      imageUrl: resolvedImageUrl,
      cloudinaryPublicId: resolvedPublicId,
      altText: parsed.data.altText ?? parsed.data.title,
      width: resolvedWidth,
      height: resolvedHeight,
      sortOrder: parsed.data.sortOrder,
      isPublished: parsed.data.isPublished,
    })
    .returning({ id: photographs.id });

  revalidatePhotoPaths();

  return {
    ok: true,
    message: "Photograph created.",
    data: { id: created.id },
  };
}

export async function updatePhotographAction(
  id: string,
  input: PhotographFormInput
): Promise<ActionResponse> {
  await assertAdmin();

  const idCheck = uuidSchema.safeParse(id);
  if (!idCheck.success) {
    return { ok: false, message: "Invalid photograph ID." };
  }

  const [existing] = await db
    .select()
    .from(photographs)
    .where(eq(photographs.id, id))
    .limit(1);

  if (!existing) {
    return { ok: false, message: "Photograph not found." };
  }

  const parsed = photographFormSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return {
      ok: false,
      message: "Please fix the highlighted fields.",
      fieldErrors,
    };
  }

  let resolvedImageUrl = parsed.data.imageUrl;
  let resolvedPublicId = parsed.data.cloudinaryPublicId;
  let resolvedWidth = parsed.data.width;
  let resolvedHeight = parsed.data.height;

  if (parsed.data.uploadedPublicId) {
    try {
      const verified = await verifyCloudinaryAsset(parsed.data.uploadedPublicId);
      resolvedImageUrl = verified.secureUrl;
      resolvedPublicId = verified.publicId;
      resolvedWidth = verified.width;
      resolvedHeight = verified.height;
    } catch (err) {
      return {
        ok: false,
        message:
          err instanceof Error
            ? err.message
            : "Failed to verify uploaded asset on Cloudinary.",
      };
    }
  }

  await db
    .update(photographs)
    .set({
      title: parsed.data.title,
      description: parsed.data.description,
      imageUrl: resolvedImageUrl,
      cloudinaryPublicId: resolvedPublicId,
      altText: parsed.data.altText,
      width: resolvedWidth,
      height: resolvedHeight,
      sortOrder: parsed.data.sortOrder,
      isPublished: parsed.data.isPublished,
    })
    .where(eq(photographs.id, id));

  // Safely clean up the previous Cloudinary asset only after DB save succeeds
  // and only if it changed and is not shared elsewhere.
  if (
    existing.cloudinaryPublicId &&
    existing.cloudinaryPublicId !== resolvedPublicId
  ) {
    await deleteCloudinaryAssetIfUnused(existing.cloudinaryPublicId);
  }

  revalidatePhotoPaths(id);

  return { ok: true, message: "Changes saved." };
}

export async function togglePhotographPublishAction(
  id: string,
  isPublished: boolean
): Promise<ActionResponse> {
  await assertAdmin();

  const idCheck = uuidSchema.safeParse(id);
  if (!idCheck.success) {
    return { ok: false, message: "Invalid photograph ID." };
  }

  const [updated] = await db
    .update(photographs)
    .set({ isPublished })
    .where(eq(photographs.id, id))
    .returning({ id: photographs.id });

  if (!updated) {
    return { ok: false, message: "Photograph not found." };
  }

  revalidatePhotoPaths(id);

  return {
    ok: true,
    message: isPublished ? "Photograph published." : "Moved to draft.",
  };
}

export async function deletePhotographAction(
  id: string
): Promise<ActionResponse> {
  await assertAdmin();

  const idCheck = uuidSchema.safeParse(id);
  if (!idCheck.success) {
    return { ok: false, message: "Invalid photograph ID." };
  }

  const [deleted] = await db
    .delete(photographs)
    .where(eq(photographs.id, id))
    .returning({
      id: photographs.id,
      cloudinaryPublicId: photographs.cloudinaryPublicId,
    });

  if (!deleted) {
    return { ok: false, message: "Photograph not found." };
  }

  await deleteCloudinaryAssetIfUnused(deleted.cloudinaryPublicId);
  revalidatePhotoPaths();

  return { ok: true, message: "Photograph deleted." };
}
