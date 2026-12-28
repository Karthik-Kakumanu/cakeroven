import type { Metadata } from "next";
import type { MenuItem } from "@/types/cafe";
import { STORE_CONFIG, STORE_MAP_URL } from "@/store/store-config";
import { GOOGLE_RATING_COUNT_SNAPSHOT, GOOGLE_RATING_SNAPSHOT } from "@/data/reviews";

export const SITE_URL = "https://www.cakeroven.com";

export const PRIMARY_SEO_KEYWORDS: string[] = [
  "Cake Roven",
  "Cake Roven Guntur",
  "best cafe in Guntur",
  "best places in Guntur",
  "best restaurant in Guntur",
  "best bakery in Guntur",
  "best cake shop in Guntur",
  "best hangout place in Guntur",
  "best family cafe in Guntur",
  "cafe in Brindavan Gardens Guntur",
  "bakery on Lakshmipuram Main Road Guntur",
  "best custom cakes in Guntur",
  "best birthday cakes in Guntur",
  "best pastries in Guntur",
  "best desserts in Guntur",
  "best apricot delight in Guntur",
  "best honeyboat dessert in Guntur",
  "best pizza in Guntur",
  "best crispy fried chicken in Guntur",
  "best burgers in Guntur",
  "best pasta in Guntur",
  "best Indo-Chinese noodles in Guntur",
  "best fried rice in Guntur",
  "best thick shakes in Guntur",
  "best mojitos in Guntur",
  "best lemonades in Guntur",
  "best party hall in Guntur",
  "birthday celebration venue Guntur",
  "online food delivery in Guntur",
  "online cake delivery in Guntur",
];

export const GUNTUR_SERVICE_AREAS = [
  "Brindavan Gardens",
  "Lakshmipuram",
  "Brodipet",
  "Arundelpet",
  "Koretipadu",
  "Pattabhipuram",
  "Vidyanagar",
  "Gujjanagundla",
  "Syamala Nagar",
  "Guntur",
] as const;

export const LOCAL_FAQ_ITEMS = [
  {
    question: "Why is Cake Roven known as one of the best cafés, bakeries and restaurants in Guntur?",
    answer:
      "Located on Lakshmipuram Main Road in Brindavan Gardens, Cake Roven brings handcrafted celebration cakes, pastries, desserts like Apricot Delight and Tiramisu Jars, pizzas, crispy fried chicken, burgers, pastas, Indo-Chinese noodles, fried rice, mojitos, and a cosy party hall together under one roof — rated 4.2★ across 1,098+ Google reviews.",
  },
  {
    question: "What are the best-selling food and cake items to try at Cake Roven Guntur?",
    answer:
      "Guest favourites include Cake Roven Special Pizza, Crispy Fried Chicken, Chicken Fried Rice, Mixed Sauce Pasta, Kasturi Chicken, Italian Veg Pizza, Apricot Delight, Coffee Tiramisu Jar, Fudge Brownie, Cheese Maggi, freshly brewed shakes, mojitos, and custom celebration cakes.",
  },
  {
    question: "Does Cake Roven deliver food and cakes across Guntur?",
    answer: `Yes! We deliver fresh kitchen plates, desserts and half-kg / 1-kg cakes within a ${STORE_CONFIG.deliveryRadiusKm} km radius of our Brindavan Gardens kitchen (${STORE_CONFIG.deliveryHours} daily). Orders of ₹${STORE_CONFIG.freeDeliveryThreshold} or more qualify for free delivery.`,
  },
  {
    question: "Can I order custom birthday cakes or book a party space in Guntur?",
    answer:
      "Yes. Standard ½ kg and 1 kg celebration cakes can be ordered directly online, while 2 kg+ custom tiered cakes and private birthday or anniversary gatherings in our café seating & party space can be planned directly with our team.",
  },
] as const;

export const CATEGORY_SEO_HIGHLIGHTS = [
  {
    title: "Best Custom Cakes & Pastries in Guntur",
    href: "/cakes",
    cta: "Explore Cake Studio",
    items: ["Custom Birthday & Tier Cakes", "Belgian Chocolate & Truffle Pastries", "Fruit & Signature Fresh Cream Cakes"],
    description: "Handcrafted egg and eggless celebration cakes, daily pastry slices, and bespoke custom designs.",
  },
  {
    title: "Best Café Pizzas, Burgers & Fried Chicken",
    href: "/menu?category=pizza",
    cta: "Order Café Pizzas",
    items: ["Cake Roven Special Pizza", "Crispy Fried Chicken", "Chicken Cheese Burger & Mixed Sauce Pasta"],
    description: "Oven-fresh pizzas, creamy continental pastas, sandwiches, Maggi specials, and crunch-fried chicken.",
  },
  {
    title: "Best Indo-Chinese Noodles & Fried Rice",
    href: "/menu?category=noodles",
    cta: "Explore Indo-Chinese",
    items: ["Chicken Fried Rice", "Schezwan & Veg Hakka Noodles", "Starters & Sizzler Bites"],
    description: "Wok-tossed Indo-Chinese noodles, aromatic fried rice, crispy starters, and flavourful soups.",
  },
  {
    title: "Best Desserts, Mojitos & Thick Shakes",
    href: "/menu?category=desserts",
    cta: "View Desserts & Drinks",
    items: ["Apricot Delight & Honeyboats", "Coffee Tiramisu Jar & Warm Brownies", "Virgin Mojitos, Lemonades & Thick Shakes"],
    description: "Guntur’s favourite sweet jars, warm brownie treats, refreshing citrus coolers, and café shakes.",
  },
] as const;

export function buildPageMetadata({
  title,
  description,
  path,
  keywords = [],
  image = "/images/hero/cakeroven-final.webp",
}: {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  image?: string;
}): Metadata {
  const canonicalPath = path.startsWith("/") ? path : `/${path}`;
  const fullUrl = `${SITE_URL}${canonicalPath === "/" ? "/" : canonicalPath}`;
  const absoluteImage = image.startsWith("http") ? image : `${SITE_URL}${image}`;

  return {
    title,
    description,
    keywords: Array.from(new Set([...keywords, ...PRIMARY_SEO_KEYWORDS.slice(0, 14)])),
    alternates: { canonical: canonicalPath },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: "Cake Roven",
      title,
      description,
      url: fullUrl,
      images: [
        {
          url: absoluteImage,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [absoluteImage],
    },
  };
}

export function buildBreadcrumbSchema(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

export function buildHomeStructuredData(popularItems: MenuItem[]) {
  const address = {
    "@type": "PostalAddress",
    streetAddress: STORE_CONFIG.address,
    addressLocality: STORE_CONFIG.city,
    addressRegion: STORE_CONFIG.state,
    postalCode: STORE_CONFIG.pinCode,
    addressCountry: "IN",
  };

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "Cake Roven",
        url: `${SITE_URL}/`,
        logo: `${SITE_URL}/icons/icon-512.png`,
        telephone: STORE_CONFIG.phone,
        email: STORE_CONFIG.email,
        address,
        sameAs: ["https://www.google.com/maps?cid=11723673970724649105", STORE_MAP_URL],
        contactPoint: {
          "@type": "ContactPoint",
          telephone: STORE_CONFIG.phone,
          contactType: "customer service",
          areaServed: "Guntur",
          availableLanguage: ["English", "Telugu", "Hindi"],
        },
      },
      {
        "@type": ["Restaurant", "Bakery", "CafeOrCoffeeShop"],
        "@id": `${SITE_URL}/#localbusiness`,
        name: "Cake Roven — Café, Bakery & Kitchen",
        description:
          "Best café, artisan bakery, celebration cake studio, and multi-cuisine restaurant in Brindavan Gardens, Guntur serving custom cakes, pastries, pizzas, burgers, fried chicken, pastas, Indo-Chinese noodles, fried rice, mojitos, and desserts.",
        url: `${SITE_URL}/`,
        image: `${SITE_URL}/images/hero/cakeroven-final.webp`,
        telephone: STORE_CONFIG.phone,
        email: STORE_CONFIG.email,
        priceRange: "₹₹",
        address,
        geo: {
          "@type": "GeoCoordinates",
          latitude: STORE_CONFIG.latitude,
          longitude: STORE_CONFIG.longitude,
        },
        hasMap: STORE_MAP_URL,
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
            opens: "10:00",
            closes: "22:00",
          },
        ],
        servesCuisine: ["Bakery", "Custom Cakes", "Cafe", "Continental", "Pizza", "Indo-Chinese", "Desserts", "Beverages"],
        acceptsReservations: true,
        hasMenu: `${SITE_URL}/menu`,
        areaServed: GUNTUR_SERVICE_AREAS.map((area) => ({ "@type": "Place", name: `${area}, Andhra Pradesh` })),
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: GOOGLE_RATING_SNAPSHOT,
          reviewCount: GOOGLE_RATING_COUNT_SNAPSHOT,
          bestRating: 5,
          worstRating: 1,
        },
        parentOrganization: { "@id": `${SITE_URL}/#organization` },
        sameAs: ["https://www.google.com/maps?cid=11723673970724649105", STORE_MAP_URL],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: "Cake Roven",
        description: "Best café, bakery, custom cakes and multi-cuisine food ordering in Guntur.",
        publisher: { "@id": `${SITE_URL}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE_URL}/search?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}/#webpage`,
        url: `${SITE_URL}/`,
        name: "Cake Roven — Best Café, Bakery, Restaurant & Custom Cakes in Guntur",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#localbusiness` },
      },
      ...(popularItems.length > 0
        ? [
            {
              "@type": "ItemList",
              "@id": `${SITE_URL}/#popular-dishes`,
              name: "Popular Dishes at Cake Roven Guntur",
              numberOfItems: popularItems.length,
              itemListElement: popularItems.map((item, index) => ({
                "@type": "ListItem",
                position: index + 1,
                item: {
                  "@type": "MenuItem",
                  name: item.name,
                  description: item.description || `${item.name} from Cake Roven, Guntur`,
                  image: item.image.startsWith("http") ? item.image : `${SITE_URL}${item.image}`,
                  url: `${SITE_URL}/menu?category=${item.categoryId}`,
                  offers: {
                    "@type": "Offer",
                    priceCurrency: "INR",
                    price: item.price,
                    availability:
                      item.isAvailable === false ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
                  },
                },
              })),
            },
          ]
        : []),
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}/#faq`,
        mainEntity: LOCAL_FAQ_ITEMS.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    ],
  };
}
