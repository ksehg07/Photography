import type { Metadata } from "next";
import { ContactBanner } from "@/components/contact/ContactBanner";
import { PageShell } from "@/components/layout/PageShell";
import { siteConfig } from "@/content/site";
import { buildContactMailtoUrl } from "@/lib/mailto";
import { createPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = createPageMetadata({
  title: "Contact",
  description: `Connect with ${siteConfig.brandName} — ${siteConfig.availabilityNote ?? ""}`,
  path: "/contact",
});

export default function ContactPage() {
  const mailtoHref = buildContactMailtoUrl(siteConfig.email);

  return (
    <PageShell>
      <ContactBanner banner={siteConfig.contactBanner} />

      <div className="mx-auto max-w-2xl px-2 py-14 text-center sm:py-20">
        <h1 className="text-base font-normal uppercase tracking-[0.2em] text-foreground sm:text-lg">
          Filmmaker &amp; Creative Director
        </h1>

        <div className="mt-6 space-y-5 text-sm leading-relaxed text-ink-muted sm:text-[15px]">
          <p>
            Hi! I&rsquo;m{" "}
            <strong className="font-medium text-foreground">Sarthak</strong>,
            founder of Ekaa Devisers, a creative studio based in Delhi.
          </p>

          <p>
            I work with brands, artists and individuals who want to look as
            good as the work they do. Across podcasts, brand films, sports
            content, weddings and documentaries, I bring shooting, editing,
            design and AI-assisted workflows together, so your idea stays whole
            from first frame to final cut.
          </p>

          <blockquote className="py-2 font-serif text-xl italic tracking-wide text-foreground sm:text-2xl">
            &lsquo;People see you before they meet you.&rsquo;
          </blockquote>

          <p>
            Your website, your reels, your films: they&rsquo;re often the first
            conversation someone has with you. If that looks ordinary, they may
            never stay for the rest. Let&rsquo;s make yours cinematic,
            intentional and hard to ignore.
          </p>

          <p className="pt-1 text-foreground">Got a story? Let&rsquo;s talk.</p>
        </div>

        <div className="mt-8">
          <a
            href={mailtoHref}
            className="inline-flex items-center justify-center rounded-full bg-primary px-8 py-3 text-[11px] font-medium uppercase tracking-[0.16em] text-background transition-opacity duration-200 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            Let&rsquo;s Talk
          </a>
        </div>

        <p className="mt-6 text-xs tracking-wide text-ink-muted">
          <a
            href={mailtoHref}
            className="underline decoration-border underline-offset-4 transition-colors hover:text-primary"
          >
            {siteConfig.email}
          </a>{" "}
          · {siteConfig.location}
        </p>
      </div>
    </PageShell>
  );
}
