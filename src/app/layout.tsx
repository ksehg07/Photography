import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://sarthakrajkunwarbharija.in"
).replace(/\/$/, "");

const serifDisplay = Cormorant_Garamond({
  variable: "--font-serif-display",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

const sansUi = Inter({
  variable: "--font-sans-ui",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title:
    "Sarthak Raj Kunwar Bharija — Filmmaker, Cinematographer & Creative Director",
  description:
    "Official portfolio of Sarthak Raj Kunwar Bharija — filmmaker, cinematographer, photographer, and creative director based in Delhi, India.",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title:
      "Sarthak Raj Kunwar Bharija — Filmmaker, Cinematographer & Creative Director",
    description:
      "Official portfolio of Sarthak Raj Kunwar Bharija — filmmaker, cinematographer, photographer, and creative director based in Delhi, India.",
    url: SITE_URL,
    siteName: "Sarthak Raj Kunwar Bharija",
    type: "website",
  },
  twitter: {
    card: "summary",
    title:
      "Sarthak Raj Kunwar Bharija — Filmmaker, Cinematographer & Creative Director",
    description:
      "Official portfolio of Sarthak Raj Kunwar Bharija — filmmaker, cinematographer, photographer, and creative director based in Delhi, India.",
  },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Sarthak Raj Kunwar Bharija",
  alternateName: "Sarthak Rajkunwar Bharija",
  jobTitle: "Filmmaker, Cinematographer & Creative Director",
  url: "https://sarthakrajkunwarbharija.in",
  sameAs: [
    "https://www.instagram.com/sarthakbharija",
    "https://www.youtube.com/@sarthakbharija",
    "https://www.linkedin.com/in/sarthakbharija",
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${serifDisplay.variable} ${sansUi.variable} h-full antialiased`}
    >
      <body
        id="top"
        className="flex min-h-full flex-col bg-background text-foreground selection:bg-primary selection:text-background"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
