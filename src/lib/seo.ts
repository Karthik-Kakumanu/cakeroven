import type { Metadata } from "next";

export const SITE_URL = "https://www.cakeroven.com";

// Human-readable local search intent. Repetition and unsupported superlatives are deliberately avoided.
export const LOCAL_SEARCH_TERMS = [
  "best bakery in Guntur",
  "best cafe in Guntur",
  "best restaurant in Guntur",
  "cakes in Guntur",
  "custom birthday cakes Guntur",
  "pizza and burgers in Guntur",
  "party hall in Guntur",
  "food delivery in Guntur",
];

export const defaultSocialImage = `${SITE_URL}/logo.png`;

export function pageMetadata({ title, description, path, keywords = LOCAL_SEARCH_TERMS }: { title: string; description: string; path: string; keywords?: string[] }): Metadata {
  const url = `${SITE_URL}${path}`;
  return {
    title,
    description,
    keywords,
    alternates: { canonical: path },
    openGraph: { type: "website", locale: "en_IN", siteName: "Cake Roven", title, description, url, images: [{ url: defaultSocialImage, width: 512, height: 512, alt: "Cake Roven logo" }] },
    twitter: { card: "summary_large_image", title, description, images: [defaultSocialImage] },
  };
}
