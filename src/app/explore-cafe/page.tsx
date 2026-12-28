import type { Metadata } from "next";
import { CafeExplorer } from "@/components/cafe-experience/CafeExplorer";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Explore One of the Best Hangout Cafés & Places in Guntur",
  description:
    "Tour Cake Roven's cosy seating lounges, dessert counter and themed celebration corners in Brindavan Gardens — a top hangout spot for friends, dates and families in Guntur.",
  path: "/explore-cafe",
  keywords: [
    "best places in Guntur",
    "best cafe ambience in Guntur",
    "best hangout spots in Guntur",
    "couples friendly cafe Guntur",
    "Brindavan Gardens cafe seating",
  ],
  image: "/images/cafe-experience/golden-seating.webp",
});

export default function ExploreCafePage() {
  const breadcrumb = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Explore Café", path: "/explore-cafe" },
  ]);
  return (
    <div className="mx-auto w-full max-w-7xl px-3 py-5 sm:px-6 sm:py-8 lg:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <CafeExplorer />
    </div>
  );
}
