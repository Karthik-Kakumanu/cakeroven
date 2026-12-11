"use client";

import React, { useState, useMemo } from "react";
import { MENU_FILTER_CATEGORIES } from "@/data/cake-roven-menu";
import { useMenuCatalog } from "@/store/menu-override-store";
import { FoodCard } from "@/components/common/FoodCard";
import { FoodDetailModal } from "@/components/modal/FoodDetailModal";
import { VegModeToggle } from "@/components/common/VegModeToggle";
import { useUserStore } from "@/store/user-store";
import { MenuItem } from "@/types/cafe";
import { Search, Sparkles, TrendingUp, X } from "lucide-react";
import { PremiumIcon, PremiumIconName } from "@/components/common/PremiumIcon";

const TRENDING_SEARCHES = [
  "Tomato Soup",
  "Chilli Egg",
  "French Fries",
  "Crispy Fried Chicken",
  "Simple Veg Pizza",
  "Chicken Noodles",
  "Pastries",
];

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [activeModalItem, setActiveModalItem] = useState<MenuItem | null>(null);
  const { isPureVegOnly } = useUserStore();
  const menuItems = useMenuCatalog();

  const searchResults = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase().trim();

    return menuItems.filter((item) => {
      if (isPureVegOnly && item.dietary !== "veg") return false;
      const matchesName = item.name.toLowerCase().includes(q);
      const matchesDesc = item.description.toLowerCase().includes(q);
      const matchesCat = item.categoryId.toLowerCase().includes(q);
      return matchesName || matchesDesc || matchesCat;
    });
  }, [query, isPureVegOnly, menuItems]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-6">
      {/* Search Header Bar (Swiggy Search Layout) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h1 className="font-serif text-2xl font-bold text-[#2B1D14]">
            Search Dishes &amp; Roasts
          </h1>
          <VegModeToggle />
        </div>

        <div className="relative">
          <Search className="w-5 h-5 text-[#9A7B4F] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for coffee, burgers, pizza, sourdough, desserts..."
            className="min-h-12 w-full pl-12 pr-11 py-3 rounded-2xl bg-white border border-[#E8DCB8] text-base sm:text-sm text-[#2B1D14] placeholder:text-[#9A7B4F]/70 shadow-warm focus:border-[#DD6B20] focus:ring-2 focus:ring-[#DD6B20]/20 outline-none transition-all"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* When Empty: Show Trending Searches & Quick Jump Categories */}
      {!query.trim() ? (
        <div className="space-y-6 pt-2">
          {/* Trending Searches */}
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#7A5E38] uppercase tracking-wider">
              <TrendingUp className="w-4 h-4 text-[#DD6B20]" />
              <span>Trending Searches</span>
            </div>

            <div className="flex flex-wrap gap-2">
              {TRENDING_SEARCHES.map((term) => (
                <button
                  key={term}
                  onClick={() => setQuery(term)}
                  className="px-3.5 py-2 rounded-xl bg-white hover:bg-[#FEEBC8]/30 border border-[#E8DCB8] hover:border-[#DD6B20] text-xs font-semibold text-[#5C4326] hover:text-[#DD6B20] transition-all shadow-xs active:scale-95 flex items-center gap-1.5"
                >
                  <Search className="w-3 h-3 text-[#9A7B4F]" />
                  <span>{term}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Quick Categories Grid */}
          <div className="space-y-3">
            <span className="text-xs font-bold text-[#7A5E38] uppercase tracking-wider block">
              Popular Categories
            </span>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {MENU_FILTER_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setQuery(cat.name)}
                  className="p-3 rounded-2xl bg-white border border-[#E8DCB8] hover:border-[#DD6B20] text-left transition-all shadow-xs hover:shadow-warm flex items-center gap-2.5 group"
                >
                  <PremiumIcon name={cat.icon as PremiumIconName} className="h-10 w-10" />
                  <div>
                    <strong className="text-xs font-bold text-[#2B1D14] block group-hover:text-[#DD6B20]">
                      {cat.name}
                    </strong>
                    <span className="text-[10px] text-[#9A7B4F]">
                      {cat.itemCount} items
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Search Results in Swiggy List Format */
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-[#7A5E38]">
            <span>
              Found <strong>{searchResults.length}</strong> {searchResults.length === 1 ? "result" : "results"} for &ldquo;{query}&rdquo;
            </span>
            <button
              onClick={() => setQuery("")}
              className="text-[#DD6B20] font-bold hover:underline"
            >
              Clear Search
            </button>
          </div>

          {searchResults.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center border border-[#E8DCB8] space-y-3">
              <p className="font-serif text-lg font-bold text-[#2B1D14]">
                No dishes found matching &ldquo;{query}&rdquo;
              </p>
              <p className="text-xs text-[#7A5E38] max-w-sm mx-auto">
                Check for typos or try popular searches like Cortado, Burger, Sourdough, or Cheesecake.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {searchResults.map((item) => (
                <FoodCard
                  key={item.id}
                  item={item}
                  layout="list"
                  onOpenDetails={(i) => setActiveModalItem(i)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal Customizer */}
      <FoodDetailModal
        item={activeModalItem}
        onClose={() => setActiveModalItem(null)}
      />
    </div>
  );
}
