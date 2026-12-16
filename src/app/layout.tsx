import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { site } from "@/content/site";
import { pillars, servicesByPillar } from "@/content/services";
import { jsonLdString } from "@/lib/utils";
import { Header } from "@/components/sections/Header";
import { Footer } from "@/components/sections/Footer";
import { SmoothScroll } from "@/components/providers/SmoothScroll";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  display: "swap",
});

const defaultTitle = "DHRUVIK: AI studio for automation, apps and AI content, Mumbai";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: defaultTitle,
    template: "%s | DHRUVIK",
  },
  description: site.description,
  applicationName: site.name,
  keywords: [
    "AI studio Mumbai",
    "AI automation agency India",
    "AI agents and chatbots",
    "RAG systems India",
    "AI knowledge search",
    "WhatsApp lead system",
    "app development Mumbai",
    "internal tools and dashboards",
    "AI video production India",
    "AI product photography",
    "Next.js website Mumbai",
  ],
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: site.name,
    title: defaultTitle,
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description: site.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

export const viewport: Viewport = {
  themeColor: "#F8F7F3",
  colorScheme: "light",
};

const orgId = `${site.url}/#organization`;

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": orgId,
      name: site.name,
      url: site.url,
      logo: `${site.url}/icon-512.png`,
      ...(site.contact.email ? { email: site.contact.email } : {}),
      founder: {
        "@type": "Person",
        name: site.founder.name,
        sameAs: [site.founder.linkedin],
      },
      foundingDate: "2024",
      sameAs: [site.founder.linkedin],
    },
    {
      "@type": "ProfessionalService",
      "@id": `${site.url}/#business`,
      name: site.name,
      url: site.url,
      description: site.description,
      parentOrganization: { "@id": orgId },
      ...(site.contact.email ? { email: site.contact.email } : {}),
      address: {
        "@type": "PostalAddress",
        addressLocality: site.location.city,
        addressRegion: site.location.region,
        addressCountry: site.location.countryCode,
      },
      areaServed: "Worldwide",
      slogan: site.tagline,
      knowsAbout: [
        "AI automation",
        "AI agents",
        "Retrieval-augmented generation (RAG)",
        "n8n",
        "WhatsApp Business API",
        "CRM",
        "Web and mobile app development",
        "React Native",
        "Next.js",
        "Internal tools and dashboards",
        "AI video production",
        "AI avatars",
        "AI product photography",
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Services",
        itemListElement: pillars.map((p) => ({
          "@type": "OfferCatalog",
          name: p.name,
          itemListElement: servicesByPillar(p.id).map((s) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: s.name,
              description: s.short,
              url: `${site.url}/services/${s.slug}`,
            },
          })),
        })),
      },
    },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en-IN"
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Marks JS as available before first paint, so reveal text can hide until split. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="min-h-dvh antialiased">
        <a
          href="#main"
          className="fixed left-4 top-3 z-[100] -translate-y-20 rounded-full bg-ink px-4 py-2 text-[14px] font-medium text-cream transition-transform focus:translate-y-0"
        >
          Skip to content
        </a>
        <div aria-hidden="true" className="page-grid" />
        <Header />
        <main id="main" tabIndex={-1} className="relative outline-none">
          {children}
        </main>
        <Footer />
        <SmoothScroll />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      </body>
    </html>
  );
}
