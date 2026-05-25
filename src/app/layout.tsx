import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { CustomCursor } from "@/components/ui/CustomCursor";
import { GlobalInteractions } from "@/components/ui/GlobalInteractions";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

export const metadata: Metadata = {
  title: 'DHRUVIK — AI Systems & Digital Infrastructure | Mumbai',
  description: 'DHRUVIK builds AI automation, premium websites, and digital infrastructure for businesses ready to scale. Based in Mumbai. Working globally.',
  keywords: ['AI automation', 'digital infrastructure', 'business automation', 'AI agency India', 'website development', 'AI systems'],
  authors: [{ name: 'DHRUVIK' }],
  creator: 'DHRUVIK',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: 'https://dhruvik.in',
    title: 'DHRUVIK — AI Systems & Digital Infrastructure',
    description: 'AI-powered systems and digital infrastructure for scaling businesses.',
    siteName: 'DHRUVIK',
    images: [{
      url: '/og-image.png',
      width: 1200, height: 630,
      alt: 'DHRUVIK — AI Systems & Digital Infrastructure'
    }]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DHRUVIK — AI Systems & Digital Infrastructure',
    description: 'AI-powered systems for scaling businesses.',
    images: ['/og-image.png']
  },
  robots: {
    index: true, follow: true,
    googleBot: { index: true, follow: true }
  },
  icons: {
    icon: '/favicon.png',
    apple: '/apple-touch-icon.png',
  },
  verification: { google: 'ADD_LATER' },
  metadataBase: new URL('https://dhruvik.in'),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} dark`}
      suppressHydrationWarning
    >
      <body>
        <GlobalInteractions />
        <CustomCursor />
        {children}
      </body>
    </html>
  );
}
