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

const explicitSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
const isLocalPlaceholder =
  !explicitSiteUrl || explicitSiteUrl.includes("localhost");

const resolvedSiteUrl = !isLocalPlaceholder
  ? explicitSiteUrl
  : process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : process.env.NODE_ENV === "production"
        ? "https://wedding-of-ernaandri.vercel.app"
        : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(resolvedSiteUrl),
  title: "The Wedding of Erna & Andri — Undangan Pernikahan",
  description:
    "Assalamu'alaikum Wr. Wb. Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i menghadiri pernikahan Erna Yuningsih, S.Pd. & Andri Mulyadi • Sabtu, 02 Januari 2027 di Sumedang.",
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Undangan Pernikahan Erna & Andri",
    url: "/",
    title: "The Wedding of Erna & Andri — Undangan Pernikahan",
    description:
      "Assalamu'alaikum Wr. Wb. Dengan memohon rahmat dan ridho Allah SWT, kami mengundang Bapak/Ibu/Saudara/i menghadiri pernikahan Erna Yuningsih, S.Pd. & Andri Mulyadi • Sabtu, 02 Januari 2027 di Sumedang.",
    images: [
      {
        url: "/assets/images/og-cover.jpg",
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: "Undangan Pernikahan Erna Yuningsih, S.Pd. & Andri Mulyadi",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Wedding of Erna & Andri — Undangan Pernikahan",
    description:
      "Assalamu'alaikum Wr. Wb. Kami mengundang Bapak/Ibu/Saudara/i menghadiri pernikahan Erna Yuningsih, S.Pd. & Andri Mulyadi • Sabtu, 02 Januari 2027.",
    images: ["/assets/images/og-cover.jpg"],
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
