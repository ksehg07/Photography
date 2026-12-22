import { Suspense } from "react";
import { VideoEditorForm } from "@/components/admin/VideoEditorForm";
import { requireAdmin } from "@/lib/auth/admin";
import AdminLoading from "../../loading";

async function NewVideoContent() {
  await requireAdmin();

  return (
    <div className="space-y-8">
      <header className="space-y-1 border-b border-border pb-6">
        <h1 className="font-serif text-3xl text-foreground">New Video</h1>
        <p className="text-xs text-ink-muted">
          Create a new Cinematography or AI Films entry.
        </p>
      </header>

      <VideoEditorForm mode="create" />
    </div>
  );
}

export default function NewVideoPage() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <NewVideoContent />
    </Suspense>
  );
}
