import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-start px-6 py-24">
      <p className="text-xs uppercase tracking-widest text-primary">404</p>
      <h1 className="mt-2 font-serif text-3xl text-foreground">
        Page not found
      </h1>
      <p className="mt-3 text-sm text-ink-muted">
        The requested page could not be located.
      </p>
      <Link
        href="/cinematography"
        className="mt-6 border border-border px-4 py-2 text-xs uppercase tracking-widest text-foreground hover:border-primary hover:text-primary"
      >
        Return to Cinematography
      </Link>
    </div>
  );
}
