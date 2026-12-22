"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-start px-6 py-24">
      <h1 className="font-serif text-3xl text-foreground">
        Something went wrong
      </h1>
      <p className="mt-3 text-sm text-ink-muted">
        An unexpected error occurred while rendering this page.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 bg-primary px-5 py-2 text-xs uppercase tracking-widest text-background"
      >
        Try Again
      </button>
    </div>
  );
}
