import Link from "next/link";
import { site } from "@/content/site";
import { mailtoUrl, whatsappUrl } from "@/lib/utils";
import { pageMetadata } from "@/app/_lib/metadata";
import { PageHero } from "@/components/sections/PageHero";

export const metadata = pageMetadata({
  title: "Privacy notice",
  description:
    "How DHRUVIK handles personal data, in plain language, in line with India's Digital Personal Data Protection Act, 2023.",
  path: "/privacy",
});

// TODO(Jay): review this notice before launch, and update it if you add analytics,
// a CRM, a newsletter tool or a hosted form.
const LAST_UPDATED = "17 December 2026";

export default function PrivacyPage() {
  const email = site.contact.email;
  // Contact link: email when a mailbox is set, otherwise WhatsApp.
  const contact = (subject: string) =>
    email
      ? mailtoUrl(email, subject)
      : whatsappUrl(
          site.contact.whatsappNumber,
          `Hi DHRUVIK, ${subject.toLowerCase()}:`,
        );
  const contactLabel = email ?? "WhatsApp";
  return (
    <>
      <PageHero
        eyebrow={`Last updated ${LAST_UPDATED}`}
        title="Privacy notice"
        lead="Short version: this website does not store what you type, does not track you and does not sell anything about you. The details are below."
      />

      <section aria-label="Privacy notice" className="pb-24">
        <div className="mx-auto w-full max-w-[760px] px-5 sm:px-8">
          <div className="flex flex-col gap-10 text-[16.5px] leading-relaxed text-fg-2 [&_h2]:mb-3 [&_h2]:text-[22px] [&_h2]:font-semibold [&_h2]:tracking-[-0.02em] [&_h2]:text-fg [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_ul]:mt-3 [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-2">
            <div>
              <h2>Who we are</h2>
              <p>
                DHRUVIK is a technology studio based in Mumbai, India, founded
                by {site.founder.name}. Under India&rsquo;s Digital Personal
                Data Protection Act, 2023 (the &ldquo;DPDP Act&rdquo;), we are
                the &ldquo;data fiduciary&rdquo; for personal data you share
                with us. You can reach us at{" "}
                <a
                  href={contact("Privacy question")}
                  className="underline underline-offset-2"
                >
                  {contactLabel}
                </a>
                .
              </p>
            </div>

            <div>
              <h2>What this website collects</h2>
              <p>
                The contact and audit forms on this site do not send your
                details to us or to any server. When you press the button, your
                phone or computer opens WhatsApp or your email app with the
                message filled in. Nothing reaches us unless you choose to send
                that message.
              </p>
              <p className="mt-3">
                This site does not use analytics, advertising cookies or
                tracking pixels. Fonts are served from our own domain, so
                loading a page does not contact Google or other font services.
                Our hosting provider may keep standard server logs (such as IP
                address, browser type and the time of the request) for a short
                period to keep the site secure and working.
              </p>
            </div>

            <div>
              <h2>What we collect when you contact us</h2>
              <p>
                When you send us a WhatsApp message or an email, we receive what
                you include, usually:
              </p>
              <ul>
                <li>your name and business name</li>
                <li>your phone number or email address</li>
                <li>what you want help with</li>
                <li>whether you&rsquo;d like occasional updates from us</li>
              </ul>
            </div>

            <div>
              <h2>Why we use it</h2>
              <p>
                We use these details only to reply to your enquiry and, if you
                go ahead, to plan and deliver the work. We send occasional
                updates only if you ticked the optional box, and you can ask us
                to stop at any time. We do not sell or rent your data, and we do
                not use it to train AI models.
              </p>
            </div>

            <div>
              <h2>Your consent</h2>
              <p>
                The form asks for your consent before it prepares a message. You
                can withdraw consent at any time by messaging or emailing us.
                Withdrawing is as easy as giving consent. It does not affect
                anything we did with your data before you withdrew.
              </p>
            </div>

            <div>
              <h2>Who else handles it</h2>
              <p>
                Messages reach us through WhatsApp (run by Meta) or our email
                provider, and those services handle them under their own privacy
                terms. If we start a project together, we may use tools such as
                a project tracker or a cloud database to deliver it; we&rsquo;ll
                tell you which ones before we put your data in them.
              </p>
            </div>

            <div>
              <h2>How long we keep it</h2>
              <p>
                We keep enquiry messages for as long as we need them to reply
                and to follow up on a possible project. If no project starts, we
                delete them when they are no longer needed, or sooner if you
                ask. Project records are kept for as long as the work and any
                legal or tax duties require.
              </p>
            </div>

            <div>
              <h2>Your rights</h2>
              <p>Under the DPDP Act you can ask us to:</p>
              <ul>
                <li>
                  tell you what personal data we hold about you and how we use
                  it
                </li>
                <li>correct, complete or update it</li>
                <li>erase it, where we no longer need to keep it</li>
                <li>stop sending you updates</li>
                <li>
                  let someone you nominate exercise these rights if you die or
                  become unable to
                </li>
              </ul>
              <p className="mt-3">
                {email ? "Email" : "Message us on"}{" "}
                <a
                  href={contact("Privacy request")}
                  className="underline underline-offset-2"
                >
                  {contactLabel}
                </a>{" "}
                with your request. We may ask you to confirm who you are before
                we act on it.
              </p>
            </div>

            <div>
              <h2>Complaints</h2>
              <p>
                If you have a concern about how we handle your data, write to us
                first at{" "}
                <a
                  href={contact("Privacy grievance")}
                  className="underline underline-offset-2"
                >
                  {contactLabel}
                </a>{" "}
                and we will try to resolve it. If you are not satisfied with our
                response, you can complain to the Data Protection Board of
                India.
              </p>
            </div>

            <div>
              <h2>Children</h2>
              <p>
                Our services are for businesses. We do not knowingly collect
                personal data from anyone under 18.
              </p>
            </div>

            <div>
              <h2>Changes to this notice</h2>
              <p>
                If we change how we handle data, for example by adding
                analytics, we will update this page and the date at the top.
                Questions?{" "}
                <Link href="/contact" className="underline underline-offset-2">
                  Contact us
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
