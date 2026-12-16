import type { Metadata, Viewport } from "next";
import "./globals.css";

const SITE_URL = "https://seberai.com";
const SITE_NAME = "Seber AI";
const DEFAULT_TITLE = "Seber AI | Ethiopian Legal Research";
const DEFAULT_DESCRIPTION =
  "Search official Ethiopian laws, Federal Negarit Gazeta proclamations, directives, and Supreme Court Cassation decisions in Amharic and English with verified PDF citations.";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#101214" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: {
    default: DEFAULT_TITLE,
    template: "%s | Seber AI",
  },
  description: DEFAULT_DESCRIPTION,
  keywords: [
    "Seber AI",
    "Ethiopian law",
    "Ethiopian legal research",
    "Federal Negarit Gazeta",
    "Ethiopian proclamations",
    "Federal Supreme Court Cassation decisions",
    "Ethiopian Commercial Code",
    "Ethiopian Civil Code",
    "National Bank of Ethiopia directives",
    "Amharic legal research",
    "Ethiopia legal AI",
  ],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/icon.svg`,
      email: "dereje@seberai.com",
      founder: {
        "@type": "Person",
        name: "Dereje Seifu",
      },
      areaServed: {
        "@type": "Country",
        name: "Ethiopia",
      },
      sameAs: [
        "https://t.me/SeberAIBot",
        "https://www.linkedin.com/company/seberai",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      description: DEFAULT_DESCRIPTION,
      inLanguage: ["en", "am"],
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${SITE_URL}/#app`,
      name: SITE_NAME,
      url: SITE_URL,
      applicationCategory: "ReferenceApplication",
      operatingSystem: "Web, Telegram",
      description: DEFAULT_DESCRIPTION,
      inLanguage: ["en", "am"],
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "ETB",
        description: "Free monthly research credits for Ethiopian legal research.",
      },
      featureList: [
        "Bilingual Amharic and English Ethiopian legal research",
        "One-click official Federal Negarit Gazeta and Directive PDF verification",
        "Federal Supreme Court Cassation binding precedents (5-Judge and 7-Judge Special Bench)",
        "Automated repealed and amended law status warnings",
        "Unified Web workspace and @SeberAIBot Telegram bot",
      ],
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/#faq`,
      mainEntity: [
        {
          "@type": "Question",
          name: "What is Seber AI?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Seber AI is a bilingual (Amharic and English) Ethiopian legal research platform that answers legal, tax, labour, commercial, and criminal law questions with clickable citations to official Ethiopian law PDFs and Federal Supreme Court Cassation decisions.",
          },
        },
        {
          "@type": "Question",
          name: "What Ethiopian laws does Seber AI cover?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Seber AI covers 1,000+ verified Ethiopian legal documents including the FDRE Constitution, Civil Code, Commercial Code (Proc. 1243/2021), Criminal Code (Proc. 414/2004), Criminal Procedure and Evidence Code (Proc. 1410/2026), Labour Proclamation (1156/2019), Tax and Startup Proclamations, Council of Ministers Regulations (including Reg. 586/2026), NBE Directives, Sentencing Guideline No. 3/2017, Addis Ababa Directives, and Federal Supreme Court Cassation volumes.",
          },
        },
        {
          "@type": "Question",
          name: "Does Seber AI warn about repealed Ethiopian laws?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. Seber AI tracks repealed and amended statutes in its legal graph (such as Reg. 517/2022 repealed by Reg. 586/2026 and Proc. 25/1996 repealed by Proc. 1234/2021) so active searches prioritize currently in-force Ethiopian law.",
          },
        },
        {
          "@type": "Question",
          name: "Can I use Seber AI on Telegram and in Amharic?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. Seber AI works in both Amharic and English across the web app at seberai.com and on Telegram via @SeberAIBot, sharing one account, research history, and credit balance.",
          },
        },
      ],
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="overflow-x-hidden">
      <body className="min-h-full flex flex-col antialiased bg-white text-[#0a0a0a] overflow-x-hidden min-w-0">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        {children}
      </body>
    </html>
  );
}
