import type { Metadata, Viewport } from "next";
import "@fontsource-variable/heebo";
import "@fontsource-variable/noto-sans-arabic";
import SwRegister from "@/components/SwRegister";
import LangSync from "@/components/LangSync";
import AuthProvider from "@/lib/auth";
import "./globals.css";
import "./nasma.css";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const metadata: Metadata = {
  title: "רגע · Stilla · نسمة",
  description: "Guided meditation, breathing and sleep in Hebrew, Arabic and English. מדיטציה, נשימה ושינה בשלוש שפות. تأمل وتنفس ونوم بثلاث لغات.",
  openGraph: {
    title: "Stilla · רגע · نسمة",
    description: "A moment of calm, in your language. רגע של שקט, בשפה שלכם. لحظة هدوء بلغتك.",
    locale: "he_IL",
    alternateLocale: ["en_US", "ar_AR"],
    type: "website",
    images: [{ url: `${base}/img/og.jpg`, width: 1200, height: 630 }],
  },
  manifest: `${base}/manifest.webmanifest`,
  icons: {
    icon: [{ url: `${base}/icons/icon-192.png`, sizes: "192x192", type: "image/png" }],
    apple: [{ url: `${base}/icons/apple-touch-icon.png`, sizes: "180x180" }],
  },
  appleWebApp: { capable: true, title: "Stilla", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbf6f2" },
    { media: "(prefers-color-scheme: dark)", color: "#15152a" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl">
      <body>
        <AuthProvider>
          {children}
          <LangSync />
        </AuthProvider>
        <SwRegister />
      </body>
    </html>
  );
}
