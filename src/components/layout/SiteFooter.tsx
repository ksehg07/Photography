import { siteConfig } from "@/content/site";
import { BackToTop } from "./BackToTop";

const COPYRIGHT_YEAR = 2026;

export function SiteFooter() {
  return (
    <footer className="mt-auto w-full bg-background">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center gap-5 px-4 py-14 text-center sm:px-6 sm:py-20 md:px-8">
        <BackToTop />

        <div className="flex flex-wrap items-center justify-center gap-6">
          {siteConfig.socials.map((social) => (
            <a
              key={social.platform}
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-serif text-sm italic tracking-wide text-ink-muted transition-colors duration-200 hover:text-primary"
            >
              {social.label}
            </a>
          ))}
          <a
            href={`mailto:${siteConfig.email}`}
            className="font-serif text-sm italic tracking-wide text-ink-muted transition-colors duration-200 hover:text-primary"
          >
            Email
          </a>
        </div>

        <p className="text-[11px] tracking-[0.08em] text-ink-muted/80">
          &copy; {COPYRIGHT_YEAR} {siteConfig.brandName}
        </p>
      </div>
    </footer>
  );
}
