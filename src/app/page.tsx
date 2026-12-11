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

const INITIAL_DEFAULT_POPULAR = MENU_ITEMS.slice(0, 8);
const ALL_VEG_ITEMS = MENU_ITEMS.filter((item) => item.dietary === "veg");
const INITIAL_VEG_POPULAR = ALL_VEG_ITEMS.slice(0, 8);

export default function HomePage() {
  return (
    <div className="homepage space-y-0">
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
    </div>
  );
}
