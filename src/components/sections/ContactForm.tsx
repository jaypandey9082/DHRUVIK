"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import { z } from "zod";
import { site } from "@/content/site";
import { cn, mailtoUrl, whatsappUrl } from "@/lib/utils";
import { buttonClasses } from "@/components/ui/Button";

/**
 * Enquiry form. Sends NOTHING to a server or third party from this site:
 * on submit it opens WhatsApp (wa.me) or the visitor's email app with the
 * message pre-filled, and the visitor chooses whether to send it.
 */

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name.")
    .max(80, "Please keep your name under 80 characters."),
  business: z
    .string()
    .trim()
    .min(2, "Please enter your business name.")
    .max(120, "Please keep this under 120 characters."),
  problem: z
    .string()
    .trim()
    .min(10, "Tell us a little more (at least 10 characters).")
    .max(1000, "Please keep this under 1,000 characters."),
  channel: z.enum(["whatsapp", "email"], "Choose how you'd like us to reply."),
  consent: z.literal(true, "Please tick this box so we can reply to you."),
  marketing: z.boolean(),
});

type Values = Omit<z.input<typeof schema>, "consent"> & { consent: boolean };
type Field = keyof Values;
type Errors = Partial<Record<Field, string>>;

const initial: Values = {
  name: "",
  business: "",
  problem: "",
  channel: "whatsapp",
  consent: false,
  marketing: false,
};

function buildMessage(
  v: z.output<typeof schema>,
  source: "audit" | "contact",
  systemCode?: string | null,
) {
  const lines = [
    source === "audit"
      ? "Hi DHRUVIK, I'd like the free 30-minute AI audit."
      : "Hi DHRUVIK, I have an enquiry from your website.",
    "",
    `Name: ${v.name}`,
    `Business: ${v.business}`,
    `What I want to fix: ${v.problem}`,
    `Reply on: ${v.channel === "whatsapp" ? "WhatsApp" : "Email"}`,
    `Occasional updates from DHRUVIK: ${v.marketing ? "Yes" : "No"}`,
  ];
  if (systemCode) {
    lines.push(
      `My system from your configurator: ${site.url}/services/whatsapp-crm-lead-systems?sys=${encodeURIComponent(systemCode)}#build-your-system`,
    );
  }
  return lines.join("\n");
}

export function ContactForm({
  source = "contact",
  initialProblem,
}: {
  source?: "audit" | "contact";
  /** Prefills "What do you want to fix?" (e.g. from /audit?problem=<slug>). */
  initialProblem?: string;
}) {
  const uid = useId();
  const id = (f: string) => `${uid}-${f}`;
  const [values, setValues] = useState<Values>(() =>
    initialProblem ? { ...initial, problem: initialProblem } : initial,
  );
  const [errors, setErrors] = useState<Errors>({});
  const [sentLink, setSentLink] = useState<{
    href: string;
    channel: "whatsapp" | "email";
  } | null>(null);
  const summaryRef = useRef<HTMLDivElement>(null);

  const set = <K extends Field>(key: K, value: Values[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const result = schema.safeParse(values);
    if (!result.success) {
      const next: Errors = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as Field;
        if (!next[key]) next[key] = issue.message;
      }
      setErrors(next);
      setSentLink(null);
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }

    const data = result.data;
    // Configurator share code, if the visitor arrived from "Build your system".
    const systemCode = new URLSearchParams(window.location.search).get("sys");
    const text = buildMessage(
      data,
      source,
      systemCode && systemCode.length <= 200 ? systemCode : null,
    );
    const subject =
      source === "audit"
        ? "Free AI audit request"
        : `Enquiry from ${data.business}`;
    const href =
      data.channel === "whatsapp" || !site.contact.email
        ? whatsappUrl(site.contact.whatsappNumber, text)
        : mailtoUrl(site.contact.email, subject, text);

    setErrors({});
    setSentLink({ href, channel: data.channel });

    if (data.channel === "whatsapp") {
      const win = window.open(href, "_blank", "noopener,noreferrer");
      if (!win) window.location.href = href;
    } else {
      window.location.href = href;
    }
  };

  const errorList = Object.entries(errors).filter(([, m]) => !!m) as [
    Field,
    string,
  ][];

  const inputCls = (f: Field) =>
    cn(
      "w-full rounded-xl border bg-surface px-4 py-3 text-[16px] text-fg placeholder:text-fg-muted/70 transition-colors focus:border-orange focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange",
      errors[f] ? "border-orange-deep" : "border-border",
    );

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="flex flex-col gap-6"
      aria-describedby={id("privacy")}
    >
      {errorList.length > 0 && (
        <div
          ref={summaryRef}
          tabIndex={-1}
          role="alert"
          className="rounded-xl border border-orange-deep/40 bg-orange/10 p-4 text-[15px] text-fg"
        >
          <p className="font-medium">
            Please fix {errorList.length === 1 ? "this" : "these"}:
          </p>
          <ul className="mt-2 list-disc pl-5">
            {errorList.map(([f, m]) => (
              <li key={f}>
                <a href={`#${id(f)}`} className="underline underline-offset-2">
                  {m}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label
            htmlFor={id("name")}
            className="text-[14px] font-medium text-fg"
          >
            Your name
          </label>
          <input
            id={id("name")}
            name="name"
            autoComplete="name"
            value={values.name}
            onChange={(e) => set("name", e.target.value)}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? id("name-err") : undefined}
            className={inputCls("name")}
          />
          {errors.name && (
            <p id={id("name-err")} className="text-[13.5px] text-orange-deep">
              {errors.name}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor={id("business")}
            className="text-[14px] font-medium text-fg"
          >
            Business
          </label>
          <input
            id={id("business")}
            name="business"
            autoComplete="organization"
            value={values.business}
            onChange={(e) => set("business", e.target.value)}
            aria-invalid={!!errors.business}
            aria-describedby={errors.business ? id("business-err") : undefined}
            className={inputCls("business")}
          />
          {errors.business && (
            <p
              id={id("business-err")}
              className="text-[13.5px] text-orange-deep"
            >
              {errors.business}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor={id("problem")}
          className="text-[14px] font-medium text-fg"
        >
          What do you want to fix?
        </label>
        <p id={id("problem-hint")} className="text-[13.5px] text-fg-muted">
          For example: &ldquo;We type every supplier invoice into a sheet by
          hand.&rdquo;
        </p>
        <textarea
          id={id("problem")}
          name="problem"
          rows={5}
          value={values.problem}
          onChange={(e) => set("problem", e.target.value)}
          aria-invalid={!!errors.problem}
          aria-describedby={cn(
            id("problem-hint"),
            errors.problem && id("problem-err"),
          )}
          className={cn(inputCls("problem"), "resize-y")}
        />
        {errors.problem && (
          <p id={id("problem-err")} className="text-[13.5px] text-orange-deep">
            {errors.problem}
          </p>
        )}
      </div>

      {site.contact.email && (
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-1 text-[14px] font-medium text-fg">
            How should we reply?
          </legend>
          <div className="flex flex-wrap gap-3">
            {(
              [
                { v: "whatsapp", label: "WhatsApp" },
                { v: "email", label: "Email" },
              ] as const
            ).map((opt) => (
              <label
                key={opt.v}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-2.5 rounded-full border px-4 py-2.5 text-[15px] transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-orange",
                  values.channel === opt.v
                    ? "border-fg bg-fg text-bg"
                    : "border-border text-fg-2 hover:border-fg/40",
                )}
              >
                <input
                  type="radio"
                  name="channel"
                  value={opt.v}
                  checked={values.channel === opt.v}
                  onChange={() => set("channel", opt.v)}
                  className="sr-only"
                />
                {opt.v === "whatsapp" && (
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-full bg-term-green"
                  />
                )}
                {opt.label}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface-2 p-4 sm:p-5">
        <div className="flex flex-col gap-1.5">
          <label className="flex cursor-pointer items-start gap-3 text-[15px] text-fg">
            <input
              id={id("consent")}
              type="checkbox"
              name="consent"
              required
              checked={values.consent}
              onChange={(e) => set("consent", e.target.checked)}
              aria-invalid={!!errors.consent}
              aria-describedby={cn(
                id("consent-hint"),
                errors.consent && id("consent-err"),
              )}
              className="mt-1 size-4 shrink-0 accent-[var(--orange-deep)]"
            />
            <span>
              I agree that DHRUVIK can use these details to reply to this
              enquiry. <span className="text-fg-muted">(Required)</span>
            </span>
          </label>
          <p
            id={id("consent-hint")}
            className="pl-7 text-[13.5px] text-fg-muted"
          >
            Used only to reply to this enquiry. Not shared or sold.
          </p>
          {errors.consent && (
            <p
              id={id("consent-err")}
              className="pl-7 text-[13.5px] text-orange-deep"
            >
              {errors.consent}
            </p>
          )}
        </div>

        <label className="flex cursor-pointer items-start gap-3 text-[15px] text-fg">
          <input
            type="checkbox"
            name="marketing"
            checked={values.marketing}
            onChange={(e) => set("marketing", e.target.checked)}
            className="mt-1 size-4 shrink-0 accent-[var(--orange-deep)]"
          />
          <span>
            Send me occasional updates and AI ideas for my business.{" "}
            <span className="text-fg-muted">(Optional)</span>
          </span>
        </label>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <button type="submit" className={buttonClasses("whatsapp", "lg")}>
          {values.channel === "whatsapp"
            ? "Open WhatsApp with my message"
            : "Open my email app"}
        </button>
      </div>

      <p
        id={id("privacy")}
        className="text-[13.5px] leading-relaxed text-fg-muted"
      >
        Nothing is sent from this website. The button opens{" "}
        {values.channel === "whatsapp" ? "WhatsApp" : "your email app"} with
        your message filled in, and you decide whether to send it. See our{" "}
        <Link
          href="/privacy"
          className="text-fg-2 underline underline-offset-2 hover:text-fg"
        >
          privacy notice
        </Link>
        .
      </p>

      {sentLink && (
        <div
          role="status"
          className="rounded-xl border border-border bg-surface p-4 text-[15px] text-fg"
        >
          {sentLink.channel === "whatsapp"
            ? "WhatsApp should have opened. "
            : "Your email app should have opened. "}
          If it didn&rsquo;t,{" "}
          <a
            href={sentLink.href}
            target={sentLink.channel === "whatsapp" ? "_blank" : undefined}
            rel={
              sentLink.channel === "whatsapp"
                ? "noopener noreferrer"
                : undefined
            }
            className="font-medium underline underline-offset-2"
          >
            open it here
          </a>
          {sentLink.channel === "whatsapp" && site.contact.email && (
            <>
              {" "}
              or email us at{" "}
              <a
                href={mailtoUrl(site.contact.email)}
                className="font-medium underline underline-offset-2"
              >
                {site.contact.email}
              </a>
            </>
          )}
          .
        </div>
      )}
    </form>
  );
}
