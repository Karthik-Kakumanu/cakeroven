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
