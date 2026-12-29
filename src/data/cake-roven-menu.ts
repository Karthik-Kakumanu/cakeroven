import { Category, CategoryId, CustomizationGroup, CustomizationOption, DietaryType, MenuItem } from "@/types/cafe";
import officialMenu from "@/data/official-menu.json";
import legacyIds from "@/data/legacy-menu-id-map.json";
import generatedProductImages from "@/data/generated-product-images.json";
import { getPizzaFallbackImage } from "@/lib/menu-image-fallback";
import { getDistinctProductImage } from "@/lib/menu-product-image";

const categoryIcons: Record<string, string> = Object.fromEntries(["cakes", "soups", "eggitarians", "veg-starters", "nonveg-starters", "seafood", "sandwiches", "burgers", "fried-chicken", "pasta", "maggi", "wraps", "pizza", "noodles", "fried-rice", "shakes", "beverages", "desserts", "pastries"].map((id) => [id, "food"]));

export const CATEGORIES: Category[] = [
  { id: "cakes", name: "Cakes", icon: "🍰", description: "Celebration cakes and customisable weights", itemCount: 0 },
  ...officialMenu.categories.map((category) => ({
    id: category.id as CategoryId,
    name: category.id === "shakes"
      ? "Mojitos"
      : category.id === "beverages"
        ? "Lemonades"
        : category.id === "desserts"
          ? "Desserts"
          : category.id === "pastries"
            ? "Pastries"
            : category.name,
    icon: categoryIcons[category.id] ?? "•",
    description: "",
    itemCount: category.itemCount,
  })),
];

const starterItemCount = CATEGORIES
  .filter((category) => category.id === "veg-starters" || category.id === "nonveg-starters")
  .reduce((total, category) => total + category.itemCount, 0);

export const MENU_FILTER_CATEGORIES: Category[] = CATEGORIES
  .filter((category) => category.id !== "nonveg-starters" && category.id !== "cakes")
  .map((category) => category.id === "veg-starters"
    ? { ...category, id: "starters" as CategoryId, name: "Starters", itemCount: starterItemCount }
    : category);

export const MENU_CATEGORY_IMAGES: Record<string, string> = {
  cakes: "/images/cakes-menu/belgium-chocolate.webp",
  soups: "/images/menu-generated/soups.webp",
  eggitarians: "/images/menu-generated/eggitarians.webp",
  "veg-starters": "/images/menu-generated/veg-starters.webp",
  "nonveg-starters": "/images/menu-generated/nonveg-starters.webp",
  seafood: "/images/menu-generated/seafood.webp",
  sandwiches: "/images/menu-generated/sandwiches.webp",
  burgers: "/images/menu-generated/burgers.webp",
  "fried-chicken": "/images/menu-generated/fried-chicken.webp",
  pasta: "/images/menu-generated/pasta.webp",
  maggi: "/images/menu-generated/maggi.webp",
  wraps: "/images/menu-generated/wraps.webp",
  pizza: "/images/menu-generated/pizza.webp",
  noodles: "/images/menu-generated/noodles.webp",
  "fried-rice": "/images/menu-generated/fried-rice.webp",
  shakes: "/images/menu-generated/shakes.webp",
  beverages: "/images/menu-generated/beverages.webp",
  desserts: "/images/menu-generated/desserts.webp",
  pastries: "/images/menu-generated/pastries.webp",
};

export const MENU_CATEGORY_ICON_IMAGES: Record<string, string> = {
  ...Object.fromEntries(officialMenu.categories.map(({ id, imagePath }) => [id, imagePath])),
  all: "/images/categories/all.webp",
  starters: "/images/categories/veg-starters.webp",
  pastries: "/images/categories/desserts.webp",
};
const soupAddOn = officialMenu.addOns.find((addOn) => addOn.id === "half-extra-soup");
const legacyIdMap = legacyIds as Record<string, string>;
const generatedImageMap = generatedProductImages as Record<string, string>;

// The original generated map used one pizza image for every pizza product.
// Keep uploaded/approved product URLs authoritative, but give catalog-seeded
// pizza items a stable, visually distinct fallback until a real product image
// is uploaded from the admin portal.
export const MENU_ITEMS: MenuItem[] = officialMenu.products.map((product) => {
  const variants = product.variants as { id: string; label: string; price: number; dietary?: string; imagePath?: string }[] | undefined;
  const isSuppliedSoupImage = product.categoryId === "soups" && product.imageStatus === "ai_generated_pending_client_approval";
  const individualImage = generatedImageMap[product.id];
  const hasRealGeneratedImage = Boolean(
    individualImage &&
    !individualImage.startsWith("/images/menu-generated/") &&
    !individualImage.startsWith("/images/categories/")
  );
  const variantImages = Object.fromEntries((variants ?? []).filter((variant) => variant.imagePath).map((variant) => [variant.id, variant.imagePath!]));
  const customizationGroups: CustomizationGroup[] = variants?.length
    ? [{
        id: "variant",
        name: product.categoryId === "soups"
          ? "Choose preparation"
          : product.categoryId === "fried-chicken"
            ? "Choose portion"
            : "Choose size",
        required: true,
        priceMode: "absolute" as const,
        options: variants.map((variant) => ({
          id: variant.id,
          name: variant.label,
          price: variant.price,
          priceIsAbsolute: true,
          dietary: (variant.dietary ?? null) as DietaryType | null,
        })),
      }]
    : [];

  if (product.categoryId === "soups" && soupAddOn) {
    const soupOptions: CustomizationOption[] = product.dietary === "veg" || product.dietary === "non-veg"
        ? [{
          id: `half-${product.dietary}`,
          name: "Add half soup",
          price: soupAddOn.priceByDietary[product.dietary],
          dietary: product.dietary,
        }]
      : (Object.entries(soupAddOn.priceByDietary) as ["veg" | "non-veg", number][]).map(([dietary, price]) => ({
          id: `half-${dietary}`,
          name: `Add half ${dietary === "veg" ? "vegetarian" : "non-vegetarian"} soup`,
          price,
          dietary,
        }));
    customizationGroups.push({
      id: "half-soup",
      name: "Half soup add-on",
      required: false,
      maxSelections: 1,
      priceMode: "add-on",
      options: soupOptions,
    });

    customizationGroups.push({
      id: "spice-level",
      name: "Spice level",
      required: true,
      minSelections: 1,
      maxSelections: 1,
      priceMode: "add-on",
      options: [
        { id: "less-spicy", name: "Less spicy", price: 0 },
        { id: "medium-spicy", name: "Medium", price: 0 },
        { id: "extra-spicy", name: "Extra spicy", price: 0 },
      ],
    });
  }

  if (product.categoryId === "pizza") {
    customizationGroups.push({
      id: "pizza-toppings",
      name: "Add toppings",
      required: false,
      maxSelections: 3,
      priceMode: "add-on",
      options: [
        { id: "extra-cheese", name: "Extra cheese", price: 50 },
        { id: "paneer-topping", name: "Paneer", price: 50 },
        { id: "extra-veggies", name: "Extra veggies", price: 50 },
      ],
    });
  }

  return {
    id: legacyIdMap[product.id] ?? product.id,
    name: product.name,
    slug: product.slug,
    description: product.ingredientsAsPrinted ?? "",
    price: product.price,
    categoryId: product.categoryId as CategoryId,
    dietary: product.dietary as DietaryType | null,
    image: isSuppliedSoupImage
      ? product.imagePath
      : hasRealGeneratedImage
        ? individualImage!
        : ["pizza", "noodles", "fried-rice", "shakes", "beverages", "desserts", "pastries"].includes(product.categoryId)
          ? getDistinctProductImage(product.categoryId, product.slug)
          : individualImage
          ?? (product.categoryId === "pizza" ? getPizzaFallbackImage(product) : undefined)
          ?? MENU_CATEGORY_ICON_IMAGES[product.categoryId]
          ?? MENU_CATEGORY_IMAGES[product.categoryId]
          ?? MENU_CATEGORY_ICON_IMAGES.desserts,
    imageIsPlaceholder: !isSuppliedSoupImage && !hasRealGeneratedImage,
    ...(Object.keys(variantImages).length ? { variantImages } : {}),
    plannedImagePath: product.imagePath,
    sourceGroup: product.sourceGroup,
    sourcePage: product.sourcePage,
    imageStatus: product.imageStatus,
    ingredientsAsPrinted: product.ingredientsAsPrinted,
    isAvailable: true,
    ...(customizationGroups.length ? { customizationGroups } : {}),
  };
});

/**
 * Use a real catalog item's image for category navigation instead of showing
 * one repeated category illustration. This keeps storefront and admin category
 * navigation aligned with the menu data and automatically follows approved
 * product-image changes.
 */
export const MENU_CATEGORY_REPRESENTATIVE_IMAGES: Record<string, string> = Object.fromEntries(
  Object.keys(MENU_CATEGORY_IMAGES).map((categoryId) => [
    categoryId,
    MENU_ITEMS.find((item) => item.categoryId === categoryId)?.image ?? MENU_CATEGORY_IMAGES[categoryId],
  ])
);

export const OFFICIAL_MENU_METADATA = {
  productCount: officialMenu.productCount,
  pricedConfigurations: officialMenu.pricedConfigurations,
  offers: officialMenu.offers,
  loyalty: officialMenu.loyalty,
  business: officialMenu.business,
  enquiryOnly: officialMenu.enquiryOnly,
} as const;

// Bundled prices are not specified by the official menu data.
export interface PopularCombo {
  id: string;
  name: string;
  tag: string;
  itemsText: string;
  price: number;
  originalPrice: number;
  savings: number;
  image: string;
}
export const POPULAR_COMBOS: PopularCombo[] = [];
