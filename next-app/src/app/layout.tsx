import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { config } from "@fortawesome/fontawesome-svg-core";
import SiteChrome from "@/components/SiteChrome";

config.autoAddCss = false;

const inter = localFont({
  src: "./fonts/Inter-Variable.ttf",
  variable: "--font-inter",
  weight: "100 900",
  style: "normal",
  display: "swap",
});

const fraunces = localFont({
  src: [
    { path: "./fonts/Fraunces-Variable.ttf", weight: "100 900", style: "normal" },
    { path: "./fonts/Fraunces-Italic-Variable.ttf", weight: "100 900", style: "italic" },
  ],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://brandonsanders.org"),
  title: {
    default: "Brandon Sanders, CISSP | IT Security Leader & Manager",
    template: "%s | Brandon Sanders, CISSP",
  },
  description:
    "Portfolio of Brandon Sanders, CISSP, IT Security Leader and Cybersecurity Professional with expertise in risk management, GRC, infrastructure strategy, and compliance. Targeting IT Manager and CTO roles.",
  keywords: [
    "Brandon Sanders",
    "CISSP",
    "IT Manager",
    "CTO",
    "Cybersecurity Leader",
    "Risk Management",
    "GRC",
    "Compliance",
    "HIPAA",
    "IT Security",
    "Salina KS",
  ],
  icons: {
    icon: [
      { url: "/files/images/bs-logo.svg", type: "image/svg+xml" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/manifest.webmanifest",
  openGraph: {
    type: "website",
    url: "https://brandonsanders.org",
    siteName: "Brandon Sanders, CISSP",
    title: "Brandon Sanders, CISSP | IT Security Leader & Manager",
    description:
      "Portfolio of Brandon Sanders, CISSP, IT Security Leader and Cybersecurity Professional with expertise in risk management, GRC, infrastructure strategy, and compliance. Targeting IT Manager and CTO roles.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Brandon Sanders, CISSP | IT Security Leader & Manager",
    description:
      "Portfolio of Brandon Sanders, CISSP, IT Security Leader and Cybersecurity Professional with expertise in risk management, GRC, infrastructure strategy, and compliance. Targeting IT Manager and CTO roles.",
  },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Brandon Sanders",
  honorificSuffix: "CISSP",
  jobTitle: "IT Security Leader & Manager",
  url: "https://brandonsanders.org",
  image: "https://brandonsanders.org/files/images/Brandon_Sanders-cropped.png",
  sameAs: ["https://www.linkedin.com/in/brandonsanders48", "https://github.com/brandonsanders48"],
  address: {
    "@type": "PostalAddress",
    addressLocality: "Salina",
    addressRegion: "KS",
    addressCountry: "US",
  },
  hasCredential: {
    "@type": "EducationalOccupationalCredential",
    credentialCategory: "certification",
    name: "Certified Information Systems Security Professional (CISSP)",
  },
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "Western Governors University",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans bg-white">
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <a
          href="#content"
          className="absolute top-2.5 left-2.5 -translate-y-[200%] focus:translate-y-0 transition-transform z-[9999] bg-white text-brand text-sm font-semibold px-3 py-2.5 rounded-[10px] shadow-lg"
        >
          Skip to content
        </a>
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
