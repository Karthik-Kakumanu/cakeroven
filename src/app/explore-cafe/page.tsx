import type { Metadata } from "next";
import { CafeExplorer } from "@/components/cafe-experience/CafeExplorer";

export const metadata: Metadata = {
  title: "Explore Cake Roven Café",
  description: "Explore an interactive artistic visualization of Cake Roven's café, seating areas and celebration spaces.",
};

export default function ExploreCafePage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-3 py-5 sm:px-6 sm:py-8 lg:px-8">
      <CafeExplorer />
    </div>
  );
}
