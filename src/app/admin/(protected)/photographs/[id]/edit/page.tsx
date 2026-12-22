import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PhotographEditorForm } from "@/components/admin/PhotographEditorForm";
import { getAdminPhotographById } from "@/db/queries";
import { requireAdmin } from "@/lib/auth/admin";
import { uuidSchema } from "@/lib/validation/admin";
import AdminLoading from "../../../loading";

async function EditPhotographContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;

  if (!uuidSchema.safeParse(id).success) {
    notFound();
  }

  const photo = await getAdminPhotographById(id);
  if (!photo) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <header className="space-y-1 border-b border-border pb-6">
        <h1 className="font-serif text-3xl text-foreground">{photo.title}</h1>
        <p className="text-xs text-ink-muted">Editing photograph record</p>
      </header>

      <PhotographEditorForm mode="edit" initialPhoto={photo} />
    </div>
  );
}

export default function EditPhotographPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <EditPhotographContent params={params} />
    </Suspense>
  );
}
