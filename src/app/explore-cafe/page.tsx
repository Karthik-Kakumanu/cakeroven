import type { Metadata } from "next";
import { CafeExplorer } from "@/components/cafe-experience/CafeExplorer";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({ title: "Best Cafe Experience in Guntur | Explore Cake Roven", description: "Explore Cake Roven's cafe seating, celebration spaces and Brindavan Gardens dining experience in Guntur.", path: "/explore-cafe", keywords: ["best cafe in Guntur", "cafes near Brindavan Gardens Guntur", "Cake Roven cafe"] });

export default function ExploreCafePage() {
  return <div className="mx-auto w-full max-w-7xl px-3 py-5 sm:px-6 sm:py-8 lg:px-8"><CafeExplorer /></div>;
}
