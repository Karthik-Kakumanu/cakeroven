import Link from "next/link";
import { HomepagePromoStrip } from "@/components/common/HomepagePromoStrip";
import { CinematicHero } from "@/components/common/CinematicHero";
import { SweetClubPreview } from "@/components/common/SweetClubPreview";
import {
  HomepageCafeLocation,
  HomepageCategoryNavigation,
  HomepagePartyInvitation,
  HomepageStoryPreview,
} from "@/components/common/HomepageSections";
import { HomepageLocalSeoSection } from "@/components/common/HomepageLocalSeoSection";
import { HomePopularDishes } from "@/components/common/HomePopularDishes";
import { CakeRunwayHomeFeature } from "@/components/cake/CakeRunwayHomeFeature";
import { ReviewWall } from "@/components/reviews/ReviewWall";
import { getPopularDishesState } from "@/lib/popular-dishes";
import { buildHomeStructuredData } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { items: popularItems } = await getPopularDishesState();
  const vegPopularItems = popularItems.filter((item) => item.dietary === "veg");
  const structuredData = buildHomeStructuredData(popularItems);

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
        defaultItems={popularItems}
        vegItems={vegPopularItems}
        vegCount={vegPopularItems.length}
      />

      <CakeRunwayHomeFeature />
      <HomepagePartyInvitation />
      <HomepageStoryPreview />
      <SweetClubPreview />
      <ReviewWall />
      {/* No genuine customer testimonial videos are present yet; stock demo clips are not shown as customer stories. */}
      <HomepageCafeLocation />
      <HomepageLocalSeoSection />
      <nav aria-label="About, contact and legal information" className="mx-auto flex max-w-7xl flex-wrap gap-x-5 gap-y-2 px-4 pb-8 text-xs text-[#783C2D] sm:px-6 lg:px-8">
        <Link href="/about" className="underline-offset-2 hover:underline">About Cake Roven</Link>
        <Link href="/contact" className="underline-offset-2 hover:underline">Contact</Link>
        <Link href="/terms" className="underline-offset-2 hover:underline">Terms</Link>
        <Link href="/privacy-policy" className="underline-offset-2 hover:underline">Privacy</Link>
      </nav>
    </div>
  );
}
