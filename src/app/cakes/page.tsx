import type { Metadata } from "next";
import { CakeWorldExperience } from "@/components/cake/CakeWorldExperience";
import { BOUTIQUE_CAKES } from "@/components/cake/cake-boutique-data";

export const metadata: Metadata = {
  title: "Order Cakes Online & Custom Designs | Cake Roven, Guntur",
  description:
    "Order standard ½ kg and 1 kg cakes online, or enquire ahead for 2 kg+ custom and tiered celebration cakes from Cake Roven in Guntur.",
  alternates: {
    canonical: "/cakes",
  },
  openGraph: {
    title: "Handcrafted Celebration Cakes | Cake Roven, Guntur",
    description:
      "Every celebration deserves a masterpiece. Browse whole cakes, occasions, films, and 2 kg+ custom designs crafted in Guntur.",
    url: "/cakes",
    images: ["/images/cake-atelier/normalized/cr-cake-0059.webp"],
  },
};

export default function CakesPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Cake Roven Celebration Cakes",
    url: "https://www.cakeroven.com/cakes",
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
          image: `https://www.cakeroven.com${cake.image}`,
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

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <CakeWorldExperience />
    </>
  );
}
