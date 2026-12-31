import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { SiteCredit } from "@/components/layout/site-credit";
import "./globals.css";

const displayFont = localFont({
  src: "../styles/fonts/cormorant-garamond-latin.woff2",
  variable: "--font-cormorant",
  weight: "400 600",
  style: "normal",
  display: "swap",
  fallback: ["Georgia", "Times New Roman", "serif"],
  adjustFontFallback: "Times New Roman",
});

const bodyFont = localFont({
  src: "../styles/fonts/manrope-latin.woff2",
  variable: "--font-manrope",
  weight: "400 700",
  style: "normal",
  display: "swap",
  fallback: ["Arial", "Helvetica", "sans-serif"],
});

export const metadata: Metadata = {
  title: "Happy New Year — Vœux professionnels pour 2027",
  description: "Des pages de vœux professionnels personnalisées, gratuites et sans inscription, pour remercier vos clients et célébrer 2027.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="fr" className={`${displayFont.variable} ${bodyFont.variable}`}>
      <body>
        <a className="skip-link" href="#contenu">Aller au contenu</a>
        {children}
        <SiteCredit />
      </body>
    </html>
  );
}
