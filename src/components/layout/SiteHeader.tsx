import Link from "next/link";
import { siteConfig } from "@/content/site";
import { MobileNav } from "./MobileNav";
import { NavLinks } from "./NavLinks";

export function SiteHeader() {
  return (
    <header className="relative w-full bg-background">
      <div className="mx-auto w-full max-w-[1440px] px-4 pt-6 pb-5 sm:px-6 md:px-8">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/cinematography"
            className="font-serif text-xl italic uppercase tracking-[0.05em] text-foreground transition-colors duration-200 hover:text-primary sm:text-2xl"
          >
            {siteConfig.brandName}
          </Link>

          <MobileNav nav={siteConfig.nav} />
        </div>

        <div className="mt-2.5">
          <NavLinks nav={siteConfig.nav} />
        </div>
      </div>
    </header>
  );
}
