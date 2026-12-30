import type { Metadata, Viewport } from "next";
import { SiteChrome } from "@/components/common/SiteChrome";
import { PageMain } from "@/components/common/PageMain";
import { DemoRuntime } from "@/components/common/DemoRuntime";
import { OfflineStatusBanner } from "@/components/common/OfflineStatusBanner";
import { ChunkLoadRecovery } from "@/components/common/ChunkLoadRecovery";
import { CustomerSessionHydrator } from "@/components/common/CustomerSessionHydrator";
import { CartDrawerMount } from "@/components/cart/CartDrawerMount";
import { WebMcpRegistration } from "@/components/common/WebMcpRegistration";
import { PwaInstallPrompt } from "@/components/common/PwaInstallPrompt";
import { PRIMARY_SEO_KEYWORDS, SITE_URL } from "@/lib/seo";
import "./globals.css";

const googleVerification =
  process.env.GOOGLE_SITE_VERIFICATION || process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined;
const bingVerification =
  process.env.BING_SITE_VERIFICATION || process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION || undefined;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Cake Roven — Best Café, Bakery, Restaurant & Custom Cakes in Guntur",
    template: "%s | Cake Roven, Guntur",
  },
  description:
    "Visit Cake Roven in Brindavan Gardens — one of the best cafés, bakeries & restaurants in Guntur for custom celebration cakes, pizzas, crispy fried chicken, burgers, pasta, Indo-Chinese noodles, fried rice, mojitos, desserts and party hall bookings.",
  keywords: PRIMARY_SEO_KEYWORDS,
  applicationName: "Cake Roven",
  authors: [{ name: "Cake Roven", url: SITE_URL }],
  creator: "Cake Roven",
  publisher: "Cake Roven",
  category: "Restaurant, Bakery & Cafe",
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  verification: {
    ...(googleVerification ? { google: googleVerification } : {}),
    ...(bingVerification ? { other: { "msvalidate.01": bingVerification } } : {}),
  },
  formatDetection: {
    telephone: false,
    date: false,
    address: false,
    email: false,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Cake Roven",
    title: "Cake Roven · Best Café, Bakery, Restaurant & Cakes in Guntur",
    description:
      "Handcrafted custom cakes, wood-fired style pizzas, crispy fried chicken, Indo-Chinese noodles, shakes, desserts & party hall in Brindavan Gardens, Guntur.",
    url: `${SITE_URL}/`,
    images: [
      {
        url: "/images/hero/cakeroven-final.webp",
        alt: "Cake Roven — Best Café, Bakery & Custom Cakes in Guntur",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Cake Roven · Best Café, Bakery & Cakes in Guntur",
    description:
      "Handcrafted celebration cakes, pizzas, fried chicken, Indo-Chinese noodles, thick shakes & desserts in Brindavan Gardens, Guntur.",
    images: ["/images/hero/cakeroven-final.webp"],
  },
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icons/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: [{ url: "/icons/icon-192.png", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    title: "Cake Roven",
    statusBarStyle: "default",
  },
  other: {
    "mobile-web-app-capable": "yes",
    "geo.region": "IN-AP",
    "geo.placename": "Guntur, Andhra Pradesh",
    "geo.position": "16.3135;80.42086",
    ICBM: "16.3135, 80.42086",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#2B1D14",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased min-h-[100dvh] bg-white text-[#351c23] flex flex-col selection:bg-[#ffdce5] selection:text-[#b92f4b]">
        <DemoRuntime />
        <WebMcpRegistration />
        <CustomerSessionHydrator />
        <ChunkLoadRecovery />
        <OfflineStatusBanner />
        <SiteChrome position="top" />
        <PageMain>{children}</PageMain>
        <SiteChrome position="bottom" />
        <CartDrawerMount />
        <PwaInstallPrompt />
      </body>
    </html>
  );
}
