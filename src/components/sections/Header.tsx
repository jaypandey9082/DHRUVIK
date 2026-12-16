import Link from "next/link";
import { nav, site } from "@/content/site";
import { whatsappUrl } from "@/lib/utils";
import { Logo } from "@/components/ui/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { MobileMenu } from "./MobileMenu";

export function Header() {
  return (
    <header className="theme-fade fixed inset-x-0 top-0 z-50 border-b border-border bg-[color-mix(in_srgb,var(--bg)_82%,transparent)] backdrop-blur-md">
      <div className="mx-auto flex h-[var(--header-h)] w-full max-w-[1200px] items-center justify-between gap-6 px-5 sm:px-8">
        <Link href="/" aria-label="DHRUVIK home" className="rounded-md">
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-7">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-[14px] text-fg-2 transition-colors hover:text-fg"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <ButtonLink
            href={whatsappUrl(site.contact.whatsappNumber, site.defaultWhatsappMessage)}
            variant="secondary"
            className="h-10 px-4 text-[14px]"
          >
            WhatsApp
          </ButtonLink>
          <ButtonLink href="/audit" className="h-10 px-4 text-[14px]">
            Free audit
          </ButtonLink>
        </div>

        <MobileMenu />
      </div>
    </header>
  );
}
