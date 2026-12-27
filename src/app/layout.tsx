import type { Metadata, Viewport } from "next";
import { SiteChrome } from "@/components/common/SiteChrome";
import { PageMain } from "@/components/common/PageMain";
import { DemoRuntime } from "@/components/common/DemoRuntime";
import { OfflineStatusBanner } from "@/components/common/OfflineStatusBanner";
import { ChunkLoadRecovery } from "@/components/common/ChunkLoadRecovery";
import { CustomerSessionHydrator } from "@/components/common/CustomerSessionHydrator";
import { CartDrawerMount } from "@/components/cart/CartDrawerMount";
import { WebMcpRegistration } from "@/components/common/WebMcpRegistration";
import { LOCAL_SEARCH_TERMS, SITE_URL, defaultSocialImage } from "@/lib/seo";
import "maplibre-gl/dist/maplibre-gl.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Cake Roven — Bakery, Cafe & Restaurant in Guntur | Custom Cakes",
  description: "Cake Roven is a bakery, cafe and restaurant in Brindavan Gardens, Guntur. Order custom cakes, pizza, burgers, desserts and party-hall celebrations online.",
  keywords: LOCAL_SEARCH_TERMS,
  alternates: { canonical: "/" },
  verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
  openGraph: { type: "website", locale: "en_IN", siteName: "Cake Roven", title: "Cake Roven — Bakery, Cafe & Celebrations in Guntur", description: "Discover handcrafted cakes, cafe favourites and celebrations at Cake Roven, Guntur.", url: `${SITE_URL}/`, images: [{ url: defaultSocialImage, width: 512, height: 512, alt: "Cake Roven logo" }] },
  twitter: { card: "summary_large_image", title: "Cake Roven — Bakery, Cafe & Celebrations in Guntur", description: "Discover handcrafted cakes, cafe favourites and celebrations at Cake Roven, Guntur.", images: [defaultSocialImage] },
  manifest: "/manifest.json",
  icons: { icon: [{ url: "/favicon.svg", type: "image/svg+xml" }, { url: "/logo.png", type: "image/png", sizes: "512x512" }], apple: "/logo.png" },
  appleWebApp: { title: "Cake Roven", statusBarStyle: "default", startupImage: [{ url: "/logo.png" }] },
  formatDetection: { telephone: false },
  other: { "mobile-web-app-capable": "yes" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#2B1D14" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><body className="antialiased min-h-screen bg-white text-[#351c23] flex flex-col selection:bg-[#ffdce5] selection:text-[#b92f4b]"><DemoRuntime /><WebMcpRegistration /><CustomerSessionHydrator /><ChunkLoadRecovery /><OfflineStatusBanner /><SiteChrome position="top" /><PageMain>{children}</PageMain><SiteChrome position="bottom" /><CartDrawerMount /></body></html>;
}
