import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../fonts.css";
import "../globals.css";
import { hasLocale, htmlLang, isRtl, locales, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { Header, Footer, WhatsAppFab } from "@/components/SiteChrome";
import { CompareTray } from "@/components/CompareTray";
import { BottomNav } from "@/components/BottomNav";
import { siteUrl } from "@/lib/site";
import { alternates } from "@/lib/seo";

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const d = await getDictionary(lang);
  return {
    metadataBase: new URL(siteUrl),
    title: { default: d.meta.homeTitle, template: `%s · ${d.meta.siteName}` },
    description: d.meta.homeDescription,
    applicationName: d.meta.siteName,
    alternates: alternates(lang, ""),
    formatDetection: { telephone: false },
    icons: { icon: "/icon.svg" },
    verification: { google: process.env.GOOGLE_SITE_VERIFICATION, other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1B1340",
};

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const d = await getDictionary(lang);

  return (
    <html lang={htmlLang[lang]} dir={isRtl(lang) ? "rtl" : "ltr"} >
      <head>
        <link rel="preload" href="/fonts/onest-latin-wght-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/bricolage-grotesque-latin-wght-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body className="flex min-h-dvh flex-col">
        <Header lang={lang} d={d} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer lang={lang} d={d} />
        <CompareTray lang={lang as Locale} labels={{ compare: d.common.compareN, clear: d.common.clear }} />
        <BottomNav lang={lang} labels={{ match: d.r2.navShort, unis: d.nav.universities, countries: d.v4.nav_countries, compare: d.common.compare, menu: d.nav.menu }} />
        <WhatsAppFab text={`${d.meta.siteName}: `} label={d.common.whatsappUs} />
      </body>
    </html>
  );
}
