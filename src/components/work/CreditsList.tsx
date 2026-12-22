import type { ProjectCredit } from "@/types/project";

interface CreditsListProps {
  credits?: ProjectCredit[];
}

export function CreditsList({ credits }: CreditsListProps) {
  if (!credits || credits.length === 0) return null;

  return (
    <dl className="grid grid-cols-1 gap-4 border-t border-border pt-6 sm:grid-cols-2 md:grid-cols-3">
      {credits.map((credit) => (
        <div key={`${credit.role}-${credit.name}`}>
          <dt className="text-xs uppercase tracking-widest text-ink-muted">
            {credit.role}
          </dt>
          <dd className="mt-1 text-sm text-foreground">
            {credit.url ? (
              <a
                href={credit.url}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-border underline-offset-4 hover:text-primary"
              >
                {credit.name}
              </a>
            ) : (
              credit.name
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
