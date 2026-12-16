import Link from "next/link";
import { site } from "@/content/site";
import { pillars, servicesByPillar } from "@/content/services";
import { mailtoUrl, whatsappUrl } from "@/lib/utils";
import { Logo } from "@/components/ui/Logo";

const company = [
  { label: "Work", href: "/work" },
  { label: "About", href: "/about" },
  { label: "Free AI audit", href: "/audit" },
  { label: "Contact", href: "/contact" },
  { label: "Responsible AI", href: "/responsible-ai" },
  { label: "Privacy", href: "/privacy" },
];

export function Footer() {
  return (
    <footer className="theme-fade relative z-10 border-t border-border bg-bg">
      <div className="mx-auto grid w-full max-w-[1200px] gap-12 px-5 py-16 sm:px-8 md:grid-cols-12">
        <div className="md:col-span-4">
          <Logo />
          <p className="mt-5 max-w-[34ch] text-[15px] leading-relaxed text-fg-muted">
            {site.tagline} Automations, apps, websites and AI content, built in Mumbai for
            businesses anywhere.
          </p>
        </div>

        <nav aria-label="Services" className="md:col-span-3">
          <h2 className="font-mono text-[12px] uppercase tracking-[0.14em] text-fg-muted">Services</h2>
          <div className="mt-4 flex flex-col gap-5">
            {pillars.map((p) => (
              <div key={p.id}>
                <p className="font-mono text-[11.5px] text-fg-muted">{p.name}</p>
                <ul className="mt-2 flex flex-col gap-2">
                  {servicesByPillar(p.id).map((s) => (
                    <li key={s.slug}>
                      <Link href={`/services/${s.slug}`} className="text-[15px] text-fg-2 hover:text-fg">
                        {s.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </nav>

        <nav aria-label="Company" className="md:col-span-2">
          <h2 className="font-mono text-[12px] uppercase tracking-[0.14em] text-fg-muted">Company</h2>
          <ul className="mt-4 flex flex-col gap-2.5">
            {company.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-[15px] text-fg-2 hover:text-fg">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-3">
          <h2 className="font-mono text-[12px] uppercase tracking-[0.14em] text-fg-muted">Contact</h2>
          <address className="mt-4 flex flex-col gap-2.5 text-[15px] not-italic text-fg-2">
            <a
              href={whatsappUrl(site.contact.whatsappNumber, site.defaultWhatsappMessage)}
              className="inline-flex w-fit items-center gap-2 rounded-full bg-ink px-4 py-2 text-[14px] font-medium text-cream transition hover:bg-ink-2"
            >
              <span aria-hidden="true" className="size-2 rounded-full bg-term-green" />
              Chat on WhatsApp
            </a>
            {site.contact.email && (
              <a href={mailtoUrl(site.contact.email)} className="hover:text-fg">
                {site.contact.email}
              </a>
            )}
            <span>{site.location.note}</span>
          </address>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-2 px-5 py-6 text-[13px] text-fg-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>© {new Date().getFullYear()} DHRUVIK. All rights reserved.</p>
          <p>
            Founded by{" "}
            <a
              href={site.founder.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="text-fg-2 underline decoration-fg/20 underline-offset-4 hover:text-fg"
            >
              {site.founder.name}
              <span className="sr-only"> on LinkedIn (opens in a new tab)</span>
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
