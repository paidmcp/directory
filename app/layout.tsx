import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import Script from "next/script";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { featureMenu } from "@/lib/content/client";
import { home } from "@/lib/content/home";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { themeColors, themeInitScript } from "@/lib/theme";
import "./globals.css";

// Variable fonts: one file per family covers every weight used.
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});
const grotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-grotesk",
  display: "swap",
});
// Used for labels and code, so it can arrive after first paint.
const jbmono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jbmono",
  display: "swap",
  preload: false,
});

// Defaults only. Each page sets its own title, description, canonical URL and
// share card with pageMetadata() from lib/metadata.ts.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${home.metaTitle} | ${SITE_NAME}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: home.summary,
  applicationName: SITE_NAME,
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: themeColors };

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // The theme script sets data-theme before React hydrates.
    <html
      lang="en"
      className={`${inter.variable} ${grotesk.variable} ${jbmono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-screen flex-col bg-bg font-sans text-ink">
        <SiteHeader menu={featureMenu} />
        <div className="flex-1">{children}</div>
        <SiteFooter />
        {process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN ? (
          <Script
            defer
            data-domain={process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN}
            src="https://plausible.io/js/script.js"
          />
        ) : null}
      </body>
    </html>
  );
}
