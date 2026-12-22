import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { createPageMetadata } from "@/lib/metadata";
import "./globals.css";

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

export const metadata: Metadata = createPageMetadata();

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
        {children}
      </body>
    </html>
  );
}
