"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { AdminSignOutButton } from "./AdminSignOutButton";

interface AdminShellProps {
  adminEmail: string;
  children: ReactNode;
}

const ADMIN_NAV = [
  { label: "Overview", href: "/admin", short: "OV" },
  { label: "Videos", href: "/admin/videos", short: "VD" },
  { label: "Photographs", href: "/admin/photographs", short: "PH" },
];

const SEGMENT_LABELS: Record<string, string> = {
  admin: "Dashboard",
  videos: "Videos",
  products: "Videos",
  photographs: "Photographs",
  new: "New",
  edit: "Edit",
};

function getBreadcrumbs(pathname: string) {
  const segments = pathname.split("/").filter(Boolean);
  const crumbs: Array<{ label: string; href: string }> = [];

  let currentPath = "";
  for (let i = 0; i < segments.length; i += 1) {
    const seg = segments[i];
    currentPath += `/${seg}`;

    const isUuid =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        seg
      );
    const label = isUuid ? "Item" : SEGMENT_LABELS[seg] ?? seg;
    crumbs.push({ label, href: currentPath });
  }

  return crumbs;
}

export function AdminShell({ adminEmail, children }: AdminShellProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const breadcrumbs = getBreadcrumbs(pathname);

  const isNavActive = (href: string) =>
    href === "/admin"
      ? pathname === "/admin"
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Collapsible Sidebar */}
      <aside
        aria-label="Admin sidebar"
        className={`hidden shrink-0 flex-col border-r border-border bg-surface-subtle/40 transition-[width] duration-200 md:flex ${
          collapsed ? "w-16" : "w-60"
        }`}
      >
        <div className="flex h-14 items-center justify-between border-b border-border px-4">
          {!collapsed && (
            <Link
              href="/admin"
              className="truncate font-serif text-base italic tracking-wide text-foreground hover:text-primary"
            >
              Sarthak Studio
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="ml-auto rounded border border-border px-2 py-1 text-[10px] uppercase tracking-widest text-ink-muted hover:border-primary hover:text-primary"
          >
            {collapsed ? ">>" : "<<"}
          </button>
        </div>

        <nav aria-label="Admin primary" className="flex-1 p-3">
          <ul className="space-y-1">
            {ADMIN_NAV.map((item) => {
              const active = isNavActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    title={collapsed ? item.label : undefined}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2 text-xs uppercase tracking-[0.14em] transition-colors ${
                      active
                        ? "bg-primary text-background font-medium"
                        : "text-ink-muted hover:bg-surface-subtle hover:text-foreground"
                    }`}
                  >
                    <span className="shrink-0 font-mono text-[10px] opacity-80">
                      {item.short}
                    </span>
                    {!collapsed && <span>{item.label}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="space-y-3 border-t border-border p-4">
          {!collapsed && (
            <div className="space-y-1">
              <p className="text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                Signed in as
              </p>
              <p className="truncate text-xs text-foreground" title={adminEmail}>
                {adminEmail}
              </p>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <Link
              href="/cinematography"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] uppercase tracking-[0.14em] text-ink-muted transition-colors hover:text-primary"
            >
              {collapsed ? "Site ↗" : "View Website ↗"}
            </Link>
            {!collapsed && <AdminSignOutButton />}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar with Breadcrumbs & Mobile Menu Trigger */}
        <header className="flex h-14 items-center justify-between gap-4 border-b border-border px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label="Toggle admin menu"
              className="rounded border border-border px-2.5 py-1 text-[11px] uppercase tracking-[0.14em] text-ink-muted hover:border-primary hover:text-primary md:hidden"
            >
              {mobileOpen ? "Close" : "Menu"}
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs">
              {breadcrumbs.map((crumb, index) => {
                const isLast = index === breadcrumbs.length - 1;
                return (
                  <span key={crumb.href} className="flex items-center gap-2">
                    {index > 0 && (
                      <span aria-hidden="true" className="text-ink-muted/60">
                        /
                      </span>
                    )}
                    {isLast ? (
                      <span className="font-medium text-foreground">
                        {crumb.label}
                      </span>
                    ) : (
                      <Link
                        href={crumb.href}
                        className="text-ink-muted transition-colors hover:text-primary"
                      >
                        {crumb.label}
                      </Link>
                    )}
                  </span>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-4 md:hidden">
            <Link
              href="/cinematography"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] uppercase tracking-[0.14em] text-ink-muted hover:text-primary"
            >
              Site ↗
            </Link>
            <AdminSignOutButton />
          </div>
        </header>

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <nav
            aria-label="Mobile admin navigation"
            className="border-b border-border bg-surface-subtle/50 px-4 py-3 md:hidden"
          >
            <ul className="space-y-1">
              {ADMIN_NAV.map((item) => {
                const active = isNavActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`block rounded-lg px-3 py-2 text-xs uppercase tracking-[0.14em] ${
                        active
                          ? "bg-primary text-background font-medium"
                          : "text-ink-muted hover:text-foreground"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 border-t border-border pt-2 text-xs text-ink-muted">
              {adminEmail}
            </p>
          </nav>
        )}

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 md:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
