import type { Metadata } from "next";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "The Sweet Club Rewards — Earn Free Food Stamps in Guntur",
  description:
    "Join Cake Roven Sweet Club in Guntur. Collect 11 stamps on dine-in & online orders and unlock your 12th stamp worth ₹1,000 of free food plus a birthday bonus treat.",
  path: "/rewards",
  keywords: [
    "Cake Roven Sweet Club",
    "cafe loyalty rewards Guntur",
    "best cafe offers in Guntur",
  ],
});

export default function RewardsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const breadcrumb = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Rewards", path: "/rewards" },
  ]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      {children}
    </>
  );
}
