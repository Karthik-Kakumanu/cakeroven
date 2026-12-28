import type { Metadata } from "next";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Our Story — Best Neighbourhood Café & Bakery in Guntur Since 2021",
  description:
    "Founded by two brothers on Lakshmipuram Main Road, Cake Roven is loved by 1,098+ Guntur guests for custom celebration cakes, pizzas, pastries, desserts and cosy café ambience.",
  path: "/our-story",
  keywords: [
    "about Cake Roven Guntur",
    "best bakery story Guntur",
    "best hangout cafe Brindavan Gardens",
    "top rated restaurant Guntur",
  ],
  image: "/images/story/storefront.webp",
});

export default function OurStoryLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const breadcrumb = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Our Story", path: "/our-story" },
  ]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      {children}
    </>
  );
}
