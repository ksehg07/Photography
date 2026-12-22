import Link from "next/link";
import { Suspense } from "react";
import { PhotographsTableClient } from "@/components/admin/PhotographsTableClient";
import { getAdminPhotographsList } from "@/db/queries";
import { requireAdmin } from "@/lib/auth/admin";
import AdminLoading from "../loading";

async function AdminPhotographsContent() {
  await requireAdmin();
  const rows = await getAdminPhotographsList();

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div className="space-y-1">
          <h1 className="font-serif text-3xl text-foreground">Photographs</h1>
          <p className="text-xs text-ink-muted">
            Manage photographs stored in Neon PostgreSQL and Cloudinary.
          </p>
        </div>

        <Link
          href="/admin/photographs/new"
          className="rounded-full bg-primary px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-background transition-opacity hover:opacity-90"
        >
          + Add Photograph
        </Link>
      </header>

      <PhotographsTableClient initialPhotographs={rows} />
    </div>
  );
}

export default function AdminPhotographsPage() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminPhotographsContent />
    </Suspense>
  );
}
