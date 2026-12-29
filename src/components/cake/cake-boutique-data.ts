import mediaData from "@/data/cake-atelier-media.json";
import { STORE_CONFIG } from "@/store/store-config";
import type { CustomizationOption, MenuItem, SelectedCustomization } from "@/types/cafe";

export type CakePhotoMedia = (typeof mediaData.items)[number] & {
  publicVisible?: boolean;
  occasionTags?: string[];
  designTags?: string[];
  collectionIds?: string[];
  editorialDetail?: boolean;
  heroRole?: "center" | "left" | "right" | null;
  lookbookSpread?: number | null;
  lookbookPosition?: "left" | "right" | null;
  galleryDisplayOrder?: number;
};

const IMAGE_EXTENSIONS = /\.(avif|gif|jpe?g|png|webp)$/i;
const VIDEO_EXTENSIONS = /\.(m4v|mov|mp4|webm|ogg)$/i;

export const cakePhotos: CakePhotoMedia[] = (
  mediaData.items.filter(
    (item) =>
      item.mediaType === "photo" &&
      item.active &&
      (item as CakePhotoMedia).publicVisible === true &&
      IMAGE_EXTENSIONS.test(item.optimizedPath ?? item.sourcePath ?? "")
  ) as CakePhotoMedia[]
).sort(
  (a, b) =>
    (a.galleryDisplayOrder ?? a.displayOrder ?? 0) -
    (b.galleryDisplayOrder ?? b.displayOrder ?? 0)
);

// Keep the third source video excluded until an approved upright version replaces it.
export const cakeVideos: CakePhotoMedia[] = (
  mediaData.items.filter(
    (item) =>
      item.mediaType === "video" &&
      item.active &&
      VIDEO_EXTENSIONS.test(item.optimizedPath ?? item.sourcePath ?? "")
  ) as CakePhotoMedia[]
).filter((_, index) => index !== 2);

const photoById = new Map<string, CakePhotoMedia>(cakePhotos.map((p) => [p.id, p]));

export function getCakePhoto(id: string): CakePhotoMedia {
  return photoById.get(id) ?? cakePhotos[0];
}

export type CakeCategorySlug =
  | "all"
  | "classic"
  | "chocolate"
  | "signature"
  | "fruit"
  | "fusion"
  | "half-kg"
  | "pastries-jars";

export type CakeWeightValue = 0.5 | 1 | 1.5 | 2 | 3 | 4 | 5;

export interface CakeWeightOptionMeta {
  id: string;
  weightKg: CakeWeightValue;
  label: string;
  guests: string;
  price: number;
}

export interface BoutiqueCakeProduct {
  id: string;
  slug: string;
  name: string;
  tier: "classic" | "signature";
  halfPrice: number | null;
  fullPrice: number;
  summary: string;
  tastingNotes: string;
  image: string;
  imageWidth: number;
  imageHeight: number;
  imageAlt: string;
  categories: CakeCategorySlug[];
  menuItem?: MenuItem;
  managedSizeOptions?: CakeWeightOptionMeta[];
  isAvailable?: boolean;
  isSignatureHighlight?: boolean;
}

const STUDIO_IMAGES = {
  belgianChocolate: "/images/cakes-menu/belgium-chocolate.webp",
  redVelvet: "/images/cakes-menu/red-velvet.webp",
  rasmalai: "/images/cakes-menu/rasmalai.webp",
  freshFruit: "/images/cakes-menu/fresh-fruit.webp",
  blueberry: "/images/cakes-menu/blueberry-berry.webp",
  chocoSlice: "/images/menu-generated/pastries.webp",
  dessertBox: "/images/menu-generated/desserts.webp",
} as const;

interface RawCakeDefinition {
  name: string;
  tier: "classic" | "signature";
  halfPrice: number | null;
  fullPrice: number;
  summary: string;
  tastingNotes: string;
  image: string;
  categories: CakeCategorySlug[];
  isSignatureHighlight?: boolean;
}

const RAW_BOUTIQUE_CAKES: RawCakeDefinition[] = [
  {
    name: "Belgium Chocolate",
    tier: "signature",
    halfPrice: null,
    fullPrice: 2000,
    summary: "Silky European dark cocoa ganache over tender chocolate sponge.",
    tastingNotes: "Dark Belgian cocoa · Silky ganache finish",
    image: STUDIO_IMAGES.belgianChocolate,
    categories: ["signature", "chocolate"],
    isSignatureHighlight: true,
  },
  {
    name: "Rasmalai",
    tier: "signature",
    halfPrice: null,
    fullPrice: 1800,
    summary: "Cardamom-kissed sponge infused with saffron cream and pistachios.",
    tastingNotes: "Saffron milk · Cardamom · Pistachio crumb",
    image: STUDIO_IMAGES.rasmalai,
    categories: ["signature", "fusion"],
    isSignatureHighlight: true,
  },
  {
    name: "Red Velvet",
    tier: "signature",
    halfPrice: 700,
    fullPrice: 1300,
    summary: "Velvety cocoa crimson sponge finished with whipped cheese cream.",
    tastingNotes: "Crimson sponge · Velvety cream swirl",
    image: STUDIO_IMAGES.redVelvet,
    categories: ["signature", "half-kg"],
    isSignatureHighlight: true,
  },
  {
    name: "French Delight",
    tier: "signature",
    halfPrice: null,
    fullPrice: 2500,
    summary: "Cake Roven’s flagship patisserie gateau crafted for milestone celebrations.",
    tastingNotes: "Rich patisserie layers · Festive centerpiece",
    image: STUDIO_IMAGES.belgianChocolate,
    categories: ["signature"],
    isSignatureHighlight: true,
  },
  {
    name: "Choco Truffle",
    tier: "classic",
    halfPrice: 600,
    fullPrice: 1300,
    summary: "Smooth dark chocolate ganache glazed over moist cocoa layers.",
    tastingNotes: "Rich chocolate ganache · Classic favourite",
    image: STUDIO_IMAGES.chocoSlice,
    categories: ["classic", "chocolate", "half-kg"],
  },
  {
    name: "Ferrero Rocher",
    tier: "signature",
    halfPrice: null,
    fullPrice: 1800,
    summary: "Roasted hazelnut praline folded with crisp cocoa wafer notes.",
    tastingNotes: "Hazelnut praline · Cocoa crunch",
    image: STUDIO_IMAGES.belgianChocolate,
    categories: ["signature", "chocolate", "fusion"],
  },
  {
    name: "Nutella Cake",
    tier: "signature",
    halfPrice: null,
    fullPrice: 2000,
    summary: "Creamy chocolate-hazelnut ribbons layered into warm dark sponge.",
    tastingNotes: "Velvety hazelnut spread · Chocolate sponge",
    image: STUDIO_IMAGES.chocoSlice,
    categories: ["signature", "chocolate"],
  },
  {
    name: "Choco Fantasy",
    tier: "signature",
    halfPrice: null,
    fullPrice: 1800,
    summary: "Deep multi-textured chocolate cake finished with dark truffle gloss.",
    tastingNotes: "Intense cocoa · Triple texture",
    image: STUDIO_IMAGES.belgianChocolate,
    categories: ["signature", "chocolate"],
  },
  {
    name: "Full Chocolate",
    tier: "signature",
    halfPrice: null,
    fullPrice: 1800,
    summary: "All-chocolate sponge and fudge icing crafted for true cocoa lovers.",
    tastingNotes: "Double cocoa sponge · Glossy chocolate glaze",
    image: STUDIO_IMAGES.chocoSlice,
    categories: ["signature", "chocolate"],
  },
  {
    name: "White Chocolate",
    tier: "signature",
    halfPrice: null,
    fullPrice: 2000,
    summary: "Ivory cocoa butter cream paired with delicate vanilla sponge.",
    tastingNotes: "Silky ivory chocolate · Light crumb",
    image: STUDIO_IMAGES.redVelvet,
    categories: ["signature", "chocolate"],
  },
  {
    name: "Cheesecake",
    tier: "signature",
    halfPrice: null,
    fullPrice: 2000,
    summary: "Velvety cream cheese celebration cake with a delicate golden crust.",
    tastingNotes: "Creamy & tangy · Smooth baked finish",
    image: STUDIO_IMAGES.blueberry,
    categories: ["signature"],
  },
  {
    name: "Choco Dry Fruit Cake",
    tier: "signature",
    halfPrice: null,
    fullPrice: 2000,
    summary: "Rich cocoa cream studded with roasted almonds, cashews, and pistachios.",
    tastingNotes: "Roasted nuts · Smooth dark chocolate",
    image: STUDIO_IMAGES.dessertBox,
    categories: ["signature", "chocolate", "fusion"],
  },
  {
    name: "Gulab Jamun",
    tier: "signature",
    halfPrice: null,
    fullPrice: 1800,
    summary: "Fragrant cardamom sponge crowned with golden gulab jamun medallions.",
    tastingNotes: "Rose & cardamom cream · Festive Indian sweet",
    image: STUDIO_IMAGES.rasmalai,
    categories: ["signature", "fusion"],
  },
  {
    name: "Fondant Cake",
    tier: "signature",
    halfPrice: null,
    fullPrice: 1800,
    summary: "Hand-sculpted fondant finish tailored for clean editorial styling.",
    tastingNotes: "Smooth hand-rolled fondant · Custom detailing",
    image: STUDIO_IMAGES.redVelvet,
    categories: ["signature"],
  },
  {
    name: "KitKat",
    tier: "signature",
    halfPrice: null,
    fullPrice: 1600,
    summary: "Crisp wafer-rimmed celebration cake crowned with chocolate truffle.",
    tastingNotes: "Wafer crunch · Chocolate cream centre",
    image: STUDIO_IMAGES.chocoSlice,
    categories: ["signature", "chocolate"],
  },
  {
    name: "Hazelnut",
    tier: "signature",
    halfPrice: null,
    fullPrice: 1800,
    summary: "Toasted hazelnut sponge balanced with smooth pralined cream.",
    tastingNotes: "Nutty roast · Silky milk chocolate",
    image: STUDIO_IMAGES.belgianChocolate,
    categories: ["signature", "chocolate", "fusion"],
  },
  {
    name: "Fresh Fruit",
    tier: "signature",
    halfPrice: null,
    fullPrice: 1500,
    summary: "Whipped vanilla cream layered with crisp orchard seasonal fruits.",
    tastingNotes: "Light fresh cream · Seasonal fruit medley",
    image: STUDIO_IMAGES.freshFruit,
    categories: ["signature", "fruit"],
  },
  {
    name: "Mango",
    tier: "signature",
    halfPrice: null,
    fullPrice: 1500,
    summary: "Lush golden mango puree folded through airy whipped cream.",
    tastingNotes: "Ripe tropical mango · Light sponge",
    image: STUDIO_IMAGES.freshFruit,
    categories: ["signature", "fruit"],
  },
  {
    name: "Kiwi",
    tier: "signature",
    halfPrice: null,
    fullPrice: 1500,
    summary: "Refreshing tangy kiwi compote contrasted with ivory vanilla cream.",
    tastingNotes: "Bright kiwi · Cool whipped vanilla",
    image: STUDIO_IMAGES.freshFruit,
    categories: ["signature", "fruit"],
  },
  {
    name: "Litchi",
    tier: "signature",
    halfPrice: null,
    fullPrice: 1500,
    summary: "Fragrant chilled litchi notes layered in whisper-light sponge.",
    tastingNotes: "Floral litchi · Delicate cream finish",
    image: STUDIO_IMAGES.redVelvet,
    categories: ["signature", "fruit"],
  },
  {
    name: "Pineapple & Cherry",
    tier: "signature",
    halfPrice: null,
    fullPrice: 1500,
    summary: "Signature pineapple cream crowned with glossy ruby cherries.",
    tastingNotes: "Juicy pineapple · Glacé cherries",
    image: STUDIO_IMAGES.freshFruit,
    categories: ["signature", "fruit"],
  },
  {
    name: "Vanilla",
    tier: "classic",
    halfPrice: 600,
    fullPrice: 1000,
    summary: "Feather-light vanilla sponge wrapped in delicate whipped fresh cream.",
    tastingNotes: "Pure vanilla · Timeless light crumb",
    image: STUDIO_IMAGES.rasmalai,
    categories: ["classic", "half-kg"],
  },
  {
    name: "Butterscotch",
    tier: "classic",
    halfPrice: 600,
    fullPrice: 1000,
    summary: "Caramel cream sponge layered with golden butterscotch praline crunch.",
    tastingNotes: "Golden praline · Caramel drizzle",
    image: STUDIO_IMAGES.rasmalai,
    categories: ["classic", "half-kg"],
  },
  {
    name: "Pineapple",
    tier: "classic",
    halfPrice: 600,
    fullPrice: 1000,
    summary: "Bright juicy pineapple tidbits folded into fresh whipped cream.",
    tastingNotes: "Sweet orchard pineapple · Fresh cream",
    image: STUDIO_IMAGES.freshFruit,
    categories: ["classic", "fruit", "half-kg"],
  },
  {
    name: "Strawberry",
    tier: "classic",
    halfPrice: 600,
    fullPrice: 1000,
    summary: "Blush strawberry berry cream over soft pastel vanilla layers.",
    tastingNotes: "Sweet strawberry compote · Soft crumb",
    image: STUDIO_IMAGES.redVelvet,
    categories: ["classic", "fruit", "half-kg"],
  },
  {
    name: "Blueberry",
    tier: "classic",
    halfPrice: 600,
    fullPrice: 1000,
    summary: "Tangy wild blueberry swirl inside smooth whipped cream sponge.",
    tastingNotes: "Wild blueberry glaze · Velvet cream",
    image: STUDIO_IMAGES.blueberry,
    categories: ["classic", "fruit", "half-kg"],
  },
  {
    name: "Black Currant",
    tier: "classic",
    halfPrice: 600,
    fullPrice: 1000,
    summary: "Deep violet currant fruit notes paired with cool light cream.",
    tastingNotes: "Bold berry tang · Airy sponge",
    image: STUDIO_IMAGES.blueberry,
    categories: ["classic", "fruit", "half-kg"],
  },
  {
    name: "Black Forest",
    tier: "classic",
    halfPrice: 600,
    fullPrice: 1000,
    summary: "Dark chocolate sponge, cherry compote, and snow-white whipped cream.",
    tastingNotes: "Dark chocolate shavings · Cherry core",
    image: STUDIO_IMAGES.chocoSlice,
    categories: ["classic", "chocolate", "half-kg"],
  },
  {
    name: "White Forest",
    tier: "classic",
    halfPrice: 600,
    fullPrice: 1000,
    summary: "Ivory white chocolate curls over soft sponge and delicate vanilla cream.",
    tastingNotes: "Grated white cocoa · Light vanilla",
    image: STUDIO_IMAGES.redVelvet,
    categories: ["classic", "half-kg"],
  },
  {
    name: "Caramel & Nuts",
    tier: "classic",
    halfPrice: 600,
    fullPrice: 1000,
    summary: "Silky house caramel cream dotted with crunchy toasted tree nuts.",
    tastingNotes: "Buttery caramel · Crisp nuts",
    image: STUDIO_IMAGES.rasmalai,
    categories: ["classic", "fusion", "half-kg"],
  },
  {
    name: "Choco Nut",
    tier: "classic",
    halfPrice: 600,
    fullPrice: 1300,
    summary: "Chocolate truffle sponge paired with roasted nutty crunch.",
    tastingNotes: "Rich cocoa cream · Roasted nuts",
    image: STUDIO_IMAGES.dessertBox,
    categories: ["classic", "chocolate", "fusion", "half-kg"],
  },
  {
    name: "Choco Chip",
    tier: "classic",
    halfPrice: 600,
    fullPrice: 1300,
    summary: "Whipped chocolate sponge layered with dark chocolate chips throughout.",
    tastingNotes: "Chocolate chips · Rich cocoa cream",
    image: STUDIO_IMAGES.chocoSlice,
    categories: ["classic", "chocolate", "half-kg"],
  },
  {
    name: "Choco Oreo",
    tier: "classic",
    halfPrice: 600,
    fullPrice: 1300,
    summary: "Cookies-and-cream whipped frosting meets deep chocolate cake.",
    tastingNotes: "Crushed Oreo cookie · Creamy chocolate",
    image: STUDIO_IMAGES.belgianChocolate,
    categories: ["classic", "chocolate", "half-kg"],
  },
  {
    name: "Choco Almond",
    tier: "classic",
    halfPrice: 600,
    fullPrice: 1300,
    summary: "Velvety cocoa cream balanced by toasted almond slivers.",
    tastingNotes: "Toasted almonds · Dark chocolate cream",
    image: STUDIO_IMAGES.belgianChocolate,
    categories: ["classic", "chocolate", "fusion", "half-kg"],
  },
  {
    name: "Honey Almond",
    tier: "classic",
    halfPrice: 600,
    fullPrice: 1300,
    summary: "Warm floral honey cream layered with toasted golden almonds.",
    tastingNotes: "Golden honey · Toasted almond flakes",
    image: STUDIO_IMAGES.rasmalai,
    categories: ["classic", "fusion", "half-kg"],
  },
  {
    name: "Milky Badam",
    tier: "classic",
    halfPrice: 600,
    fullPrice: 1300,
    summary: "Rich milk-badam cream infused with aromatic Indian almonds.",
    tastingNotes: "Badam milk flavour · Fine almond finish",
    image: STUDIO_IMAGES.rasmalai,
    categories: ["classic", "fusion", "half-kg"],
  },
];

export const BOUTIQUE_CAKES: BoutiqueCakeProduct[] = RAW_BOUTIQUE_CAKES.map((def) => {
  const slug = def.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return {
    ...def,
    id: `cake-${slug}`,
    slug,
    imageWidth: 900,
    imageHeight: 1200,
    imageAlt: `${def.name} celebration cake at Cake Roven`,
  };
});

export interface CakeBoutiqueCategoryTab {
  id: CakeCategorySlug;
  label: string;
  subtitle: string;
  thumb: string;
}

export const CAKE_BOUTIQUE_CATEGORIES: CakeBoutiqueCategoryTab[] = [
  {
    id: "all",
    label: "All Whole Cakes",
    subtitle: `${BOUTIQUE_CAKES.length} Flavours`,
    thumb: STUDIO_IMAGES.belgianChocolate,
  },
  {
    id: "signature",
    label: "Signature Editions",
    subtitle: "Chef Highlights",
    thumb: STUDIO_IMAGES.rasmalai,
  },
  {
    id: "chocolate",
    label: "Belgian & Truffle",
    subtitle: "Cocoa Classics",
    thumb: STUDIO_IMAGES.belgianChocolate,
  },
  {
    id: "classic",
    label: "Fresh Cream",
    subtitle: "From ₹600",
    thumb: STUDIO_IMAGES.redVelvet,
  },
  {
    id: "fruit",
    label: "Fruit & Berry",
    subtitle: "Orchard Fresh",
    thumb: STUDIO_IMAGES.freshFruit,
  },
  {
    id: "fusion",
    label: "Indian Festive",
    subtitle: "Rasmalai & Nuts",
    thumb: STUDIO_IMAGES.rasmalai,
  },
  {
    id: "half-kg",
    label: "½ kg Express",
    subtitle: "Ready Formats",
    thumb: STUDIO_IMAGES.blueberry,
  },
  {
    id: "pastries-jars",
    label: "Pastries & Jars",
    subtitle: "Single Slices",
    thumb: STUDIO_IMAGES.chocoSlice,
  },
];

export interface OccasionShowcaseItem {
  id: string;
  label: string;
  kicker: string;
  caption: string;
  photo: CakePhotoMedia;
  count: number;
}

const occasionCopy: Record<string, { kicker: string; caption: string; photoId: string }> = {
  birthday: {
    kicker: "Birthdays",
    caption: "Fresh cream, gourmet truffle, and sculpted centerpiece cakes.",
    photoId: "CR-CAKE-0059",
  },
  "kids-birthday": {
    kicker: "Kids’ Milestones",
    caption: "Playful character silhouettes & vivid colour stories built by hand.",
    photoId: "CR-CAKE-0091",
  },
  wedding: {
    kicker: "Weddings & Engagements",
    caption: "Graceful multi-tier architectural silhouettes adorned with florals.",
    photoId: "CR-CAKE-0019",
  },
  anniversary: {
    kicker: "Anniversaries & Romance",
    caption: "Vintage hearts, rose accents, and delicate gold-leaf piping.",
    photoId: "CR-CAKE-0065",
  },
  achievements: {
    kicker: "Achievements & Promotions",
    caption: "Distinctive celebration cakes tailored for proud milestones.",
    photoId: "CR-CAKE-0007",
  },
  "special-occasions": {
    kicker: "Seasonal & Family",
    caption: "Warm festive gatherings and bespoke celebration tables.",
    photoId: "CR-CAKE-0077",
  },
};

export const OCCASION_SHOWCASE_ITEMS: OccasionShowcaseItem[] = Object.entries(occasionCopy)
  .map(([id, meta]) => {
    const count = cakePhotos.filter((p) => p.occasionTags?.includes(id)).length;
    return {
      id,
      label:
        id === "kids-birthday"
          ? "Kids’ Birthday"
          : id === "special-occasions"
          ? "Special Occasions"
          : meta.kicker,
      kicker: meta.kicker,
      caption: meta.caption,
      photo: getCakePhoto(meta.photoId),
      count,
    };
  })
  .filter((item) => item.count > 0);

const FULL_WEIGHT_SCALE: { weightKg: CakeWeightValue; label: string; guests: string }[] = [
  { weightKg: 1, label: "1 kg", guests: "8–10 guests" },
  { weightKg: 1.5, label: "1.5 kg", guests: "12–15 guests" },
  { weightKg: 2, label: "2 kg", guests: "18–22 guests" },
  { weightKg: 3, label: "3 kg", guests: "28–35 guests" },
  { weightKg: 4, label: "4 kg", guests: "36–44 guests" },
  { weightKg: 5, label: "5 kg", guests: "45–55 guests" },
];

export function getCakeWeightOptions(cake: BoutiqueCakeProduct): CakeWeightOptionMeta[] {
  if (cake.managedSizeOptions?.length) return cake.managedSizeOptions;
  const options: CakeWeightOptionMeta[] = [];
  if (cake.halfPrice != null) {
    options.push({
      id: `${cake.id}-0.5kg`,
      weightKg: 0.5,
      label: "½ kg",
      guests: "4–5 guests",
      price: cake.halfPrice,
    });
  }
  for (const w of FULL_WEIGHT_SCALE) {
    options.push({
      id: `${cake.id}-${w.weightKg}kg`,
      weightKg: w.weightKg,
      label: w.label,
      guests: w.guests,
      price: Math.round(cake.fullPrice * w.weightKg),
    });
  }
  return options;
}

export function buildCakeMenuItem(cake: BoutiqueCakeProduct): MenuItem {
  if (cake.menuItem) return cake.menuItem;
  return {
    id: cake.id,
    name: `${cake.name} Cake`,
    slug: cake.slug,
    description: `${cake.summary} Hand-finished at Cake Roven, Guntur.`,
    price: cake.fullPrice,
    categoryId: "pastries",
    dietary: null,
    image: cake.image,
    isAvailable: true,
  };
}

export function buildCakeWeightOption(
  cake: BoutiqueCakeProduct,
  weightKg: CakeWeightValue
): CustomizationOption {
  const options = getCakeWeightOptions(cake);
  const match = options.find((o) => o.weightKg === weightKg) ?? options[0];
  return {
    id: match.id,
    name: match.label,
    price: match.price,
    priceIsAbsolute: true,
  };
}

export function buildCakeAddOnCustomizations(options: {
  eggless: boolean;
  weightKg: CakeWeightValue;
}): SelectedCustomization[] {
  if (!options.eggless) return [];
  const addonPrice = Math.round(options.weightKg * 200);
  const weightTag = options.weightKg === 0.5 ? "0.5kg" : `${options.weightKg}kg`;

  return [
    {
      groupId: "cake-finish-addons",
      groupName: "Dietary Option",
      selectedOptions: [
        {
          id: `eggless-${weightTag}`,
          name: `Eggless Sponge (+₹${addonPrice})`,
          price: addonPrice,
        },
      ],
    },
  ];
}

export function buildWhatsAppCustomCakeUrl(params: {
  cakeName?: string;
  tierLabel?: string;
  weightNote?: string;
  flavourName?: string;
  eggless?: boolean;
  notes?: string;
}) {
  const lines = [
    "Hello Cake Roven! I would like to enquire about a custom celebration cake:",
    params.cakeName ? `• Reference Style: ${params.cakeName}` : null,
    params.tierLabel || params.weightNote
      ? `• Size / Structure: ${[params.tierLabel, params.weightNote].filter(Boolean).join(" · ")}`
      : "• Size: 2 kg+ Custom Order",
    params.flavourName ? `• Preferred Flavour: ${params.flavourName}` : null,
    params.eggless !== undefined
      ? `• Preference: ${params.eggless ? "Eggless (+₹200/kg)" : "Standard Fresh Cream"}`
      : null,
    params.notes?.trim() ? `• Special Notes: ${params.notes.trim()}` : null,
  ].filter(Boolean);

  return `https://wa.me/${STORE_CONFIG.phone.replace("+", "")}?text=${encodeURIComponent(
    lines.join("\n")
  )}`;
}
