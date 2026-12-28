import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

const PUBLIC_ROUTES: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "", changeFrequency: "daily", priority: 1.0 },
  { path: "/menu", changeFrequency: "daily", priority: 0.95 },
  { path: "/cakes", changeFrequency: "weekly", priority: 0.95 },
  { path: "/party-hall", changeFrequency: "weekly", priority: 0.85 },
  { path: "/explore-cafe", changeFrequency: "monthly", priority: 0.8 },
  { path: "/reviews", changeFrequency: "weekly", priority: 0.8 },
  { path: "/our-story", changeFrequency: "monthly", priority: 0.75 },
  { path: "/delivery-info", changeFrequency: "monthly", priority: 0.75 },
  { path: "/rewards", changeFrequency: "monthly", priority: 0.7 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.75 },
  { path: "/privacy-policy", changeFrequency: "yearly", priority: 0.4 },
  { path: "/cancellation-policy", changeFrequency: "yearly", priority: 0.4 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.4 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-28T00:00:00Z");
  return PUBLIC_ROUTES.map((route) => ({
    url: `${SITE_URL}${route.path}`,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
    lastModified,
  }));
}
