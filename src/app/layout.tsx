import type { Metadata, Viewport } from "next";
import { SiteChrome } from "@/components/common/SiteChrome";
import { PageMain } from "@/components/common/PageMain";
import { DemoRuntime } from "@/components/common/DemoRuntime";
import { OfflineStatusBanner } from "@/components/common/OfflineStatusBanner";
import { ChunkLoadRecovery } from "@/components/common/ChunkLoadRecovery";
import { CustomerSessionHydrator } from "@/components/common/CustomerSessionHydrator";
import { CartDrawerMount } from "@/components/cart/CartDrawerMount";
import { WebMcpRegistration } from "@/components/common/WebMcpRegistration";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.cakeroven.com"),
  title: "Cake Roven — Bakery & Continental | Custom Cakes & Celebrations, Guntur",
  description:
    "Order customized celebration cakes, pizzas, burgers, fried chicken, Indo-Chinese noodles, thick shakes and book private party hall at Brindavan Gardens, Guntur.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Cake Roven",
    title: "Cake Roven · Bakery, Café & Celebrations in Guntur",
    description: "Discover handcrafted cakes, café favourites and celebrations at Cake Roven, Guntur.",
    url: "https://www.cakeroven.com/",
  },
  twitter: { card: "summary_large_image", title: "Cake Roven · Bakery, Café & Celebrations in Guntur", description: "Discover handcrafted cakes, café favourites and celebrations at Cake Roven, Guntur." },
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/logo.png", type: "image/png", sizes: "512x512" },
    ],
    apple: "/logo.png",
  },
  appleWebApp: {
    title: "Cake Roven",
    statusBarStyle: "default",
  },
  other: {
    "mobile-web-app-capable": "yes",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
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
      <body className="antialiased min-h-screen bg-white text-[#351c23] flex flex-col selection:bg-[#ffdce5] selection:text-[#b92f4b]">
        <DemoRuntime />
        <WebMcpRegistration />
        <CustomerSessionHydrator />
        <ChunkLoadRecovery />
        <OfflineStatusBanner />
        <SiteChrome position="top" />
        <PageMain>{children}</PageMain>
        <SiteChrome position="bottom" />
        <CartDrawerMount />
      </body>
    </html>
  );
}
