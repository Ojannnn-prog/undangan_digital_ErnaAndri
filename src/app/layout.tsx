import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  Great_Vibes,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const greatVibes = Great_Vibes({
  variable: "--font-great-vibes",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const resolvedSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(resolvedSiteUrl),
  title: "The Wedding of Erna & Andri",
  description:
    "Undangan pernikahan digital Erna Yuningsih, S.Pd. & Andri Mulyadi • Sabtu, 02 Januari 2027.",
  openGraph: {
    title: "The Wedding of Erna & Andri",
    description:
      "Dengan penuh suka cita kami mengundang Anda menghadiri pernikahan Erna Yuningsih, S.Pd. & Andri Mulyadi (Sabtu, 02 Januari 2027).",
    images: ["/assets/images/hero-couple-violet.jpg"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${cormorant.variable} ${greatVibes.variable} ${plusJakarta.variable} h-full antialiased`}
    >
      <body className="min-h-full selection:bg-purple-500/40 selection:text-purple-50">
        {children}
      </body>
    </html>
  );
}
