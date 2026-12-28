"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import type { MenuItem } from "@/types/cafe";
import { FoodCard } from "@/components/common/FoodCard";
import { useUserStore } from "@/store/user-store";
import { ArrowRight } from "lucide-react";

const FoodDetailModal = dynamic(
  () => import("@/components/modal/FoodDetailModal").then((mod) => mod.FoodDetailModal),
  { ssr: false }
);

export function HomePopularDishes({
  defaultItems,
  vegItems,
  vegCount,
}: {
  defaultItems: MenuItem[];
  vegItems: MenuItem[];
  vegCount: number;
}) {
  const [activeModalItem, setActiveModalItem] = useState<MenuItem | null>(null);
  const isPureVegOnly = useUserStore((state) => state.isPureVegOnly);
  const popularItems = isPureVegOnly ? vegItems : defaultItems;

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8" aria-labelledby="home-popular-title">
      <div className="mb-4 flex items-end justify-between gap-4 sm:mb-5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[.2em] text-[#8f4d59]">A few kitchen favourites</p>
          <h2 id="home-popular-title" className="mt-1 font-serif text-2xl font-semibold text-[#783C2D] sm:text-4xl">Popular Dishes</h2>
          <p className="mt-1.5 text-sm text-[#806e66]">
            {popularItems.length > 0
              ? `${popularItems.length} handpicked ${popularItems.length === 1 ? "dish" : "dishes"} from the Cake Roven menu.`
              : "From the Cake Roven menu."}
          </p>
        </div>
        <Link href="/menu" className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-3 text-xs font-semibold text-[#783C2D] transition hover:bg-[#FFF3F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]">
          Full menu <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      {isPureVegOnly && (
        <div className="mb-4 rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs text-emerald-900">
          <span className="font-semibold">Pure Veg Mode is on</span>
          <span className="ml-2">Showing vegetarian dishes · {vegCount} dishes</span>
        </div>
      )}
      {popularItems.length > 0 ? (
        <div className="grid min-w-0 grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {popularItems.map((item) => (
            <FoodCard key={item.id} item={item} onOpenDetails={setActiveModalItem} />
          ))}
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed border-[#eadbd8] bg-white p-8 text-center text-sm text-[#806e66]">
          {isPureVegOnly
            ? "No vegetarian dishes match the current Popular Dishes list. Explore our full menu below."
            : "No popular dishes are featured right now. Explore our full menu below."}
        </p>
      )}
      <div className="mt-6 text-center">
        <Link href="/menu" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#38231C] px-6 text-sm font-semibold text-white transition hover:bg-[#4b3025] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]">
          Explore Our Menu <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {activeModalItem && <FoodDetailModal item={activeModalItem} onClose={() => setActiveModalItem(null)} />}
    </section>
  );
}
