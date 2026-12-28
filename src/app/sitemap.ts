import type { MetadataRoute } from "next";

const publicRoutes = ["", "/menu", "/cakes", "/explore-cafe", "/our-story", "/about", "/party-hall", "/reviews", "/rewards", "/contact", "/delivery-info", "/privacy-policy", "/refund-policy", "/cancellation-policy", "/terms"];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://www.cakeroven.com";
  return publicRoutes.map((route) => ({
    url: `${base}${route}`,
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : route === "/menu" || route === "/cakes" ? 0.9 : 0.7,
    lastModified: new Date("2026-12-17T00:00:00Z"),
  }));
}
