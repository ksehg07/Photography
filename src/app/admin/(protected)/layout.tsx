import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdmin } from "@/lib/auth/admin";

export const metadata: Metadata = {
  title: "Owner Dashboard — Sarthak Rajkunwar Bharija",
  robots: { index: false, follow: false },
};

async function AdminGuardWrapper({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();

  return <AdminShell adminEmail={admin.email}>{children}</AdminShell>;
}

export default function AdminProtectedLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background px-4 text-xs uppercase tracking-[0.16em] text-ink-muted">
          Verifying owner session...
        </div>
      }
    >
      <AdminGuardWrapper>{children}</AdminGuardWrapper>
    </Suspense>
  );
}
