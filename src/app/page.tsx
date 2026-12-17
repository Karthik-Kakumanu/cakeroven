import { HomepagePromoStrip } from "@/components/common/HomepagePromoStrip";
import { CinematicHero } from "@/components/common/CinematicHero";
import { SweetClubPreview } from "@/components/common/SweetClubPreview";
import {
  HomepageCafeLocation,
  HomepageCategoryNavigation,
  HomepagePartyInvitation,
  HomepageStoryPreview,
} from "@/components/common/HomepageSections";
import { HomePopularDishes } from "@/components/common/HomePopularDishes";
import { CakeRunwayHomeFeature } from "@/components/cake/CakeRunwayHomeFeature";
import { ReviewWall } from "@/components/reviews/ReviewWall";
import { MENU_ITEMS } from "@/data/cake-roven-menu";
import Link from "next/link";
import { STORE_CONFIG, STORE_MAP_URL } from "@/store/store-config";

const POPULAR_DISH_SLUGS = [
  "crispy-fried-chicken",
  "cake-roven-special-pizza",
  "mixed-sauce-pasta",
  "chicken-fried-rice",
  "kasturi-chicken",
  "italian-veg",
  "apricot-delight",
  "coffee-tiramisu-jar",
  "brownie",
  "cheese-maggi",
];
const INITIAL_DEFAULT_POPULAR = POPULAR_DISH_SLUGS
  .map((slug) => MENU_ITEMS.find((item) => item.slug === slug))
  .filter((item): item is (typeof MENU_ITEMS)[number] => Boolean(item));
const ALL_VEG_ITEMS = INITIAL_DEFAULT_POPULAR.filter((item) => item.dietary === "veg");
const INITIAL_VEG_POPULAR = ALL_VEG_ITEMS;

export default function HomePage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": "https://www.cakeroven.com/#organization", name: "Cake Roven", url: "https://www.cakeroven.com/", logo: "https://www.cakeroven.com/logo.png", telephone: STORE_CONFIG.phone, address: { "@type": "PostalAddress", streetAddress: STORE_CONFIG.address, addressLocality: STORE_CONFIG.city, addressRegion: STORE_CONFIG.state, postalCode: STORE_CONFIG.pinCode, addressCountry: "IN" }, sameAs: ["https://www.google.com/maps?cid=11723673970724649105"], contactPoint: { "@type": "ContactPoint", telephone: STORE_CONFIG.phone, contactType: "customer service", areaServed: "Guntur" } },
      { "@type": "Bakery", "@id": "https://www.cakeroven.com/#localbusiness", name: STORE_CONFIG.storeName, url: "https://www.cakeroven.com/", image: "https://www.cakeroven.com/logo.png", telephone: STORE_CONFIG.phone, email: STORE_CONFIG.email, address: { "@type": "PostalAddress", streetAddress: STORE_CONFIG.address, addressLocality: STORE_CONFIG.city, addressRegion: STORE_CONFIG.state, postalCode: STORE_CONFIG.pinCode, addressCountry: "IN" }, geo: { "@type": "GeoCoordinates", latitude: STORE_CONFIG.latitude, longitude: STORE_CONFIG.longitude }, hasMap: STORE_MAP_URL, parentOrganization: { "@id": "https://www.cakeroven.com/#organization" }, sameAs: ["https://www.google.com/maps?cid=11723673970724649105"], servesCuisine: ["Bakery", "Cakes", "Continental", "Pizza"] },
      { "@type": "WebSite", "@id": "https://www.cakeroven.com/#website", url: "https://www.cakeroven.com/", name: "Cake Roven", publisher: { "@id": "https://www.cakeroven.com/#organization" }, potentialAction: { "@type": "SearchAction", target: "https://www.cakeroven.com/search?q={search_term_string}", "query-input": "required name=search_term_string" } },
      { "@type": "WebPage", "@id": "https://www.cakeroven.com/#webpage", url: "https://www.cakeroven.com/", name: "Cake Roven — Bakery, Cakes & Celebrations in Guntur", isPartOf: { "@id": "https://www.cakeroven.com/#website" }, about: { "@id": "https://www.cakeroven.com/#localbusiness" } },
    ],
  };

  return (
    <div className="homepage space-y-0">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <div className="w-full pb-4 sm:pb-6">
        <CinematicHero />
      </div>
      <div className="px-4 sm:px-6 lg:px-8">
        <HomepagePromoStrip />
      </div>
      <HomepageCategoryNavigation />

      <HomePopularDishes
        defaultItems={INITIAL_DEFAULT_POPULAR}
        vegItems={INITIAL_VEG_POPULAR}
        vegCount={ALL_VEG_ITEMS.length}
      />

      <CakeRunwayHomeFeature />
      <HomepagePartyInvitation />
      <HomepageStoryPreview />
      <SweetClubPreview />
      <ReviewWall />
      {/* No genuine customer testimonial videos are present yet; stock demo clips are not shown as customer stories. */}
      <HomepageCafeLocation />
      <nav aria-label="About, contact and legal information" className="mx-auto flex max-w-7xl flex-wrap gap-x-5 gap-y-2 px-4 pb-8 text-xs text-[#783C2D] sm:px-6 lg:px-8">
        <Link href="/about" className="underline-offset-2 hover:underline">About Cake Roven</Link>
        <Link href="/contact" className="underline-offset-2 hover:underline">Contact</Link>
        <Link href="/terms" className="underline-offset-2 hover:underline">Terms</Link>
        <Link href="/privacy-policy" className="underline-offset-2 hover:underline">Privacy</Link>
      </nav>
    </div>
  );
}
