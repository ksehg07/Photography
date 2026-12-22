import { Suspense } from "react";
import { PhotographEditorForm } from "@/components/admin/PhotographEditorForm";
import { requireAdmin } from "@/lib/auth/admin";
import AdminLoading from "../../loading";

async function NewPhotographContent() {
  await requireAdmin();

  return (
    <div className="space-y-8">
      <header className="space-y-1 border-b border-border pb-6">
        <h1 className="font-serif text-3xl text-foreground">New Photograph</h1>
        <p className="text-xs text-ink-muted">
          Create a new photograph record in Neon PostgreSQL.
        </p>
      </header>

      <PhotographEditorForm mode="create" />
    </div>
  );
}

export default function NewPhotographPage() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <NewPhotographContent />
    </Suspense>
  );
}
