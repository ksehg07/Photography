"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/types/site";

interface NavLinksProps {
  nav: NavItem[];
}

export function NavLinks({ nav }: NavLinksProps) {
  const pathname = usePathname();

  return (
    <nav aria-label="Primary" className="hidden sm:block">
      <ul className="flex flex-wrap items-center gap-6 md:gap-8">
        {nav.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`text-[11px] uppercase tracking-[0.16em] transition-colors duration-200 ${
                  isActive
                    ? "font-medium text-primary"
                    : "text-ink-muted hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
