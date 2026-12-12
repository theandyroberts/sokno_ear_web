import type { Metadata } from "next";
import "./globals.css";
import { fontVars } from "@/lib/fonts";
import { Analytics } from "@/components/Analytics";
import { Footer } from "@/components/Footer";
import { SITE_PAUSED } from "@/lib/site-paused";

export const metadata: Metadata = {
  metadataBase: new URL("https://soknoear.com"),
  title: "The South Knoxville Ear",
  description:
    "South Knoxville's weekly roundup — events, openings, and neighborhood news for Sevier Avenue, Ijams Nature Center, Kern's, and the river.",
  applicationName: "The South Knoxville Ear",
  keywords: [
    "South Knoxville", "SoKno", "Sevier Avenue", "Old Sevier", "Ijams Nature Center",
    "Urban Wilderness", "Suttree Landing", "Knoxville events", "South Waterfront",
  ],
  openGraph: { type: "website", siteName: "The South Knoxville Ear", locale: "en_US" },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVars}>
      <body>
        {children}
        <Footer paused={SITE_PAUSED} />
        <Analytics />
      </body>
    </html>
  );
}
