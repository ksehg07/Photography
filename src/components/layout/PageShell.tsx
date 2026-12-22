import type { ReactNode } from "react";

interface PageShellProps {
  title?: string;
  subtitle?: string;
  children: ReactNode;
}

export function PageShell({ title, subtitle, children }: PageShellProps) {
  return (
    <section className="mx-auto w-full max-w-[1440px] px-4 pb-6 sm:px-6 md:px-8">
      {(title || subtitle) && (
        <header className="mb-6 pt-2">
          {title && (
            <h1 className="font-serif text-2xl tracking-tight text-foreground sm:text-3xl">
              {title}
            </h1>
          )}
          {subtitle && (
            <p className="mt-1.5 max-w-2xl text-xs leading-relaxed tracking-wide text-ink-muted sm:text-sm">
              {subtitle}
            </p>
          )}
        </header>
      )}
      {children}
    </section>
  );
}
