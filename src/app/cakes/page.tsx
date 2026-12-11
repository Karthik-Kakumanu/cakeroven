import type { Metadata } from "next";
import { CakeWorldExperience } from "@/components/cake/CakeWorldExperience";
import { BOUTIQUE_CAKES } from "@/components/cake/cake-boutique-data";

export const metadata: Metadata = {
  title: "Handcrafted Celebration Cakes | Cake Roven, Guntur",
  description:
    "Explore Cake Roven handcrafted celebration cakes in ½ kg, 1 kg, and 2 kg+ bespoke designs. Choose fresh cream classics, Belgian chocolate, eggless options, and photo cakes in Guntur.",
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
