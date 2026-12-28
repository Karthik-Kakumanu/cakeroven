import type { Metadata } from "next";
import { CakeWorldExperience } from "@/components/cake/CakeWorldExperience";
import { BOUTIQUE_CAKES } from "@/components/cake/cake-boutique-data";
import { buildBreadcrumbSchema, buildPageMetadata, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Best Celebration & Custom Birthday Cakes Online in Guntur",
  description:
    "Order handcrafted ½ kg and 1 kg celebration cakes online, or enquire for 2 kg+ custom designer, wedding and theme birthday cakes in Guntur from Cake Roven.",
  path: "/cakes",
  keywords: [
    "best cakes in Guntur",
    "best custom cakes in Guntur",
    "birthday cake delivery Guntur",
    "eggless cakes Guntur",
    "wedding cakes Brindavan Gardens Guntur",
  ],
  image: "/images/cake-atelier/normalized/cr-cake-0059.webp",
});

export default function CakesPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Cake Roven Celebration Cakes",
    url: `${SITE_URL}/cakes`,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: BOUTIQUE_CAKES.length,
      itemListElement: BOUTIQUE_CAKES.slice(0, 10).map((cake, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "Product",
          name: `${cake.name} Cake`,
          description: cake.summary,
          image: `${SITE_URL}${cake.image}`,
          offers: {
            "@type": "Offer",
            priceCurrency: "INR",
            price: cake.halfPrice ?? cake.fullPrice,
            availability: "https://schema.org/InStock",
          },
        },
      })),
    },
  };
  const breadcrumb = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Celebration Cakes", path: "/cakes" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([structuredData, breadcrumb]) }}
      />
      <CakeWorldExperience />
    </>
  );
}
