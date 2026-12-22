"use client";

import { useRouter, useSearchParams } from "next/navigation";

interface CategoryFilterProps {
  categories: string[];
  basePath: string;
}

export function CategoryFilter({ categories, basePath }: CategoryFilterProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const active = searchParams.get("category") ?? "all";

  const handleSelect = (category: string) => {
    const url =
      category === "all"
        ? basePath
        : `${basePath}?category=${encodeURIComponent(category)}`;
    router.push(url, { scroll: false });
  };

  return (
    <div
      role="group"
      aria-label="Filter by category"
      className="mb-8 flex flex-wrap items-center gap-5"
    >
      {["all", ...categories].map((category) => {
        const isActive = active === category;
        return (
          <button
            key={category}
            type="button"
            aria-pressed={isActive}
            onClick={() => handleSelect(category)}
            className={`pb-1 text-[11px] uppercase tracking-[0.16em] transition-colors duration-200 ${
              isActive
                ? "border-b border-primary font-medium text-primary"
                : "text-ink-muted hover:text-foreground"
            }`}
          >
            {category}
          </button>
        );
      })}
    </div>
  );
}
