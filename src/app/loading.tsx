export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-6 py-16">
      <div className="h-8 w-48 animate-pulse bg-surface-subtle" />
      <div className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-2">
        <div className="aspect-[3/2] animate-pulse border border-border bg-surface-subtle" />
        <div className="aspect-[3/2] animate-pulse border border-border bg-surface-subtle" />
      </div>
    </div>
  );
}
