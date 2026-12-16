import { contactPage, site } from "@/content/site";
import { mailtoUrl, whatsappUrl } from "@/lib/utils";
import { pageMetadata } from "@/app/_lib/metadata";
import { PageHero } from "@/components/sections/PageHero";
import { ContactForm } from "@/components/sections/ContactForm";

export const metadata = pageMetadata({
  title: "Contact",
  description: `Talk to DHRUVIK on WhatsApp. Based in Mumbai, working with clients anywhere.`,
  path: "/contact",
});

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title={contactPage.title}
        lead={contactPage.sub}
      />
      <section aria-label="Contact options" className="pb-24">
        <div className="mx-auto grid w-full max-w-[1200px] gap-10 px-5 sm:px-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="theme-fade rounded-[var(--radius-card)] border border-border bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8">
            <ContactForm source="contact" />
          </div>
          <aside aria-label="Direct contact" className="flex flex-col gap-4">
            <a
              href={whatsappUrl(
                site.contact.whatsappNumber,
                site.defaultWhatsappMessage,
              )}
              className="terminal group flex flex-col gap-2 p-6"
            >
              <span className="flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.14em] text-on-stage-muted">
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full bg-term-green"
                />{" "}
                WhatsApp
              </span>
              <span className="text-[22px] font-semibold tracking-[-0.02em] text-on-stage">
                Chat on WhatsApp{" "}
                <span
                  aria-hidden="true"
                  className="inline-block transition group-hover:translate-x-1"
                >
                  →
                </span>
              </span>
              <span className="text-[14.5px] text-on-stage-muted">
                Fastest way to reach us.{" "}
                {/* TODO(Jay): add a reply-time promise if you want one. */}
              </span>
            </a>
            {site.contact.email && (
              <a
                href={mailtoUrl(site.contact.email)}
                className="theme-fade flex flex-col gap-2 rounded-[var(--radius-card)] border border-border bg-surface p-6 hover:border-fg/25"
              >
                <span className="font-mono text-[12px] uppercase tracking-[0.14em] text-fg-muted">
                  Email
                </span>
                <span className="text-[20px] font-semibold tracking-[-0.02em] text-fg">
                  {site.contact.email}
                </span>
              </a>
            )}
            <div className="theme-fade flex flex-col gap-2 rounded-[var(--radius-card)] border border-border bg-surface-2 p-6">
              <span className="font-mono text-[12px] uppercase tracking-[0.14em] text-fg-muted">
                Location
              </span>
              <span className="text-[17px] text-fg">{site.location.note}</span>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
