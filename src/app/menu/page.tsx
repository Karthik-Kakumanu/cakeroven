"use client";

import React, { useState, useMemo, useCallback, useEffect } from "react";
import dynamic from "next/dynamic";
import { MENU_FILTER_CATEGORIES } from "@/data/cake-roven-menu";
import { sortMenuItemsByCategory } from "@/lib/menu-order";
import { useMenuCatalogState } from "@/store/menu-override-store";
import { CartItem, CategoryId, MenuItem } from "@/types/cafe";
import { FoodCard } from "@/components/common/FoodCard";
import { CategoryPills } from "@/components/common/CategoryPills";
import { VegModeToggle } from "@/components/common/VegModeToggle";
import { useUserStore } from "@/store/user-store";
import { Search, ChevronDown, Sparkles, ArrowUpRight, SlidersHorizontal, X } from "lucide-react";

const FoodDetailModal = dynamic(
  () => import("@/components/modal/FoodDetailModal").then((mod) => mod.FoodDetailModal),
  { ssr: false }
);

const INITIAL_BATCH_SIZE = 24;

export default function MenuPage() {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | "all">("all");
  const [dietaryFilter, setDietaryFilter] = useState<"all" | "veg" | "egg" | "non-veg">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"popular" | "price-low" | "price-high">("popular");
  const [activeModalItem, setActiveModalItem] = useState<MenuItem | null>(null);
  const [activeModalCartItem, setActiveModalCartItem] = useState<CartItem | null>(null);
  const [visibleCount, setVisibleCount] = useState<number>(INITIAL_BATCH_SIZE);

  const { isPureVegOnly } = useUserStore();
  const { items: menuItems, loading: menuLoading, error: menuLoadError } = useMenuCatalogState();

  // Reset visible slice count whenever filters or category change for instant rendering
  useEffect(() => {
    setVisibleCount(INITIAL_BATCH_SIZE);
  }, [selectedCategory, dietaryFilter, searchQuery, sortBy, isPureVegOnly]);

  useEffect(() => {
    const requestedCategory = new URLSearchParams(window.location.search).get("category");
    if (!requestedCategory) return;
    const normalizedCategory = requestedCategory === "veg-starters" || requestedCategory === "nonveg-starters"
      ? "starters"
      : requestedCategory;
    if (!MENU_FILTER_CATEGORIES.some((category) => category.id === normalizedCategory)) return;
    setSelectedCategory(normalizedCategory as CategoryId);
    requestAnimationFrame(() => document.getElementById("menu-category-navigation")?.scrollIntoView({ block: "start" }));
  }, []);

  const filteredItems = useMemo(() => {
    const matchingItems = menuItems.filter((item) => {
      // Celebration cakes have their own dedicated storefront at /cakes.
      if (item.categoryId === "cakes") return false;
      // Veg mode sync
      if (isPureVegOnly && item.dietary !== "veg") {
        return false;
      }
      // Category match
      const isSelectedStarter = selectedCategory === "starters"
        && (item.categoryId === "veg-starters" || item.categoryId === "nonveg-starters");
      if (selectedCategory !== "all" && !isSelectedStarter && item.categoryId !== selectedCategory) {
        return false;
      }
      // Dietary filter
      const classifications = [item.dietary, ...(item.customizationGroups ?? []).flatMap((group) => group.options.map((option) => option.dietary))];
      if (dietaryFilter !== "all" && !classifications.includes(dietaryFilter)) {
        return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.trim().toLowerCase();
        const matchesName = item.name.toLowerCase().includes(query);
        const matchesDesc = item.description.toLowerCase().includes(query);
        const matchesCat = item.categoryId.toLowerCase().includes(query);
        if (!matchesName && !matchesDesc && !matchesCat) {
          return false;
        }
      }
      return true;
    });
    const categorySorted = sortMenuItemsByCategory(matchingItems);
    if (sortBy === "price-low") return [...categorySorted].sort((a, b) => a.price - b.price);
    if (sortBy === "price-high") return [...categorySorted].sort((a, b) => b.price - a.price);
    return categorySorted;
  }, [selectedCategory, dietaryFilter, searchQuery, sortBy, isPureVegOnly, menuItems]);

  // Sliced items for 60fps ultra-fast initial render
  const renderedItems = useMemo(() => {
    return filteredItems.slice(0, visibleCount);
  }, [filteredItems, visibleCount]);

  const hasMore = visibleCount < filteredItems.length;
  const remainingCount = filteredItems.length - visibleCount;

  const handleOpenDetails = useCallback((item: MenuItem, cartItem?: CartItem) => {
    setActiveModalItem(item);
    setActiveModalCartItem(cartItem ?? null);
  }, []);

  const handleCloseModal = useCallback(() => {
    setActiveModalItem(null);
    setActiveModalCartItem(null);
  }, []);

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + INITIAL_BATCH_SIZE);
  };

  return (
    <div data-menu-page className="mx-auto flex max-w-7xl flex-col gap-4 px-4 pt-3 pb-[calc(5.25rem+env(safe-area-inset-bottom))] sm:gap-5 sm:px-6 sm:pt-6 sm:pb-16 lg:px-8">
      <h1 className="sr-only sm:hidden">Food menu</h1>
      {/* Search & Dietary Controls */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3">
        <div className="flex min-w-0 items-center gap-2 sm:flex-1">
          <div className="relative min-w-0 flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A7B4F] sm:h-5 sm:w-5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search food menu"
              placeholder="Search dishes, drinks and desserts..."
              className="min-h-11 w-full rounded-2xl border border-[#E8DCB8] bg-white py-2 pl-10 pr-14 text-base text-[#2B1D14] shadow-subtle outline-none placeholder:text-[#9A7B4F]/80 focus:border-[#D54F62] focus-visible:ring-2 focus-visible:ring-[#D54F62]/30 sm:pl-11 sm:text-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-1.5 top-1/2 flex min-h-10 min-w-10 -translate-y-1/2 items-center justify-center text-xs font-bold text-stone-500 hover:text-stone-700"
              >
                Clear
              </button>
            )}
          </div>
          <div className="shrink-0 sm:hidden"><VegModeToggle /></div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 sm:flex-initial sm:flex-nowrap">
          <div role="group" aria-label="Dietary filters" className="no-scrollbar flex max-w-full shrink-0 items-center overflow-x-auto rounded-2xl border border-[#E8DCB8] bg-white p-1">
            <button
              type="button"
              onClick={() => setDietaryFilter("all")}
              aria-pressed={dietaryFilter === "all"}
              className={`min-h-10 rounded-xl px-2.5 py-1 text-[11px] font-bold transition-all sm:px-3 sm:text-xs ${
                dietaryFilter === "all"
                  ? "bg-[#2B1D14] text-white shadow-xs"
                  : "text-[#5C4326] hover:text-[#2B1D14]"
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setDietaryFilter("veg")}
              aria-pressed={dietaryFilter === "veg"}
              className={`flex min-h-10 items-center gap-1.5 rounded-xl px-2.5 py-1 text-[11px] font-bold transition-all sm:px-3 sm:text-xs ${
                dietaryFilter === "veg"
                  ? "bg-emerald-700 text-white shadow-xs"
                  : "text-emerald-800 hover:bg-emerald-50"
              }`}
            >
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              <span>Veg</span>
            </button>
            <button
              type="button"
              onClick={() => setDietaryFilter("non-veg")}
              aria-pressed={dietaryFilter === "non-veg"}
              className={`flex min-h-10 items-center gap-1.5 rounded-xl px-2.5 py-1 text-[11px] font-bold transition-all sm:px-3 sm:text-xs ${
                dietaryFilter === "non-veg"
                  ? "bg-rose-800 text-white shadow-xs"
                  : "text-rose-900 hover:bg-rose-50"
              }`}
            >
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
              <span>Non-Veg</span>
            </button>
            <button
              type="button"
              onClick={() => setDietaryFilter("egg")}
              aria-pressed={dietaryFilter === "egg"}
              className={`flex min-h-10 items-center gap-1.5 rounded-xl px-2.5 py-1 text-[11px] font-bold transition-all sm:px-3 sm:text-xs ${dietaryFilter === "egg" ? "bg-amber-600 text-white shadow-xs" : "text-amber-800 hover:bg-amber-50"}`}
            >
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span>Egg</span>
            </button>
          </div>

          <div className="relative shrink-0">
            <SlidersHorizontal aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A7B4F] sm:h-5 sm:w-5" />
            <select
              aria-label="Sort food menu"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="min-h-11 rounded-2xl border border-[#E8DCB8] bg-white py-2 pl-9 pr-3 text-base font-semibold text-[#5C4326] outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]/30 sm:pl-10 sm:text-xs"
            >
              <option value="popular">Menu order</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
          <div className="hidden shrink-0 sm:block"><VegModeToggle /></div>
        </div>
      </div>

      {/* Slim Sticky Category Navigation Bar on Mobile */}
      <div
        id="menu-category-navigation"
        className="sticky top-[var(--roven-header-h,112px)] z-30 -mx-4 border-y border-[#f0e2e4] bg-[#fffaf8]/95 px-4 py-1 shadow-[0_8px_20px_-18px_rgba(74,37,44,.4)] backdrop-blur-md scroll-mt-28 sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0 sm:py-0 sm:shadow-none sm:backdrop-blur-none"
      >
        <CategoryPills
          selectedCategory={selectedCategory}
          onSelectCategory={(cat) => setSelectedCategory(cat)}
          compactOnMobile
        />
      </div>

      {/* Menu Items */}
      {menuLoading ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4" aria-label="Loading menu dishes" aria-busy="true">
          {Array.from({ length: 12 }, (_, index) => (
            <div key={index} className="overflow-hidden rounded-2xl border border-[#E8DCB8] bg-white" aria-hidden="true">
              <div className="aspect-square animate-pulse bg-[#f3e8df]" />
              <div className="space-y-2 p-3 sm:p-4">
                <div className="h-4 w-4/5 animate-pulse rounded bg-[#f3e8df]" />
                <div className="h-3 w-2/5 animate-pulse rounded bg-[#f3e8df]" />
                <div className="h-9 w-full animate-pulse rounded-xl bg-[#f8eee9]" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#E8DCB8] space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#fff1f3] text-[#D54F62]"><Search className="h-5 w-5" /></div>
          <p className="font-serif text-lg font-bold text-[#2B1D14]">{menuLoadError ? "Menu temporarily unavailable." : searchQuery.trim() ? "No Dishes Found." : "No dishes in this filter."}</p>
          <p className="text-xs text-[#7A5E38] max-w-sm mx-auto">
            We couldn’t find a dish matching your search. Try another search term.
          </p>
          {!menuLoadError && (() => {
            const query = searchQuery.trim().toLowerCase();
            if (query.length < 3) return null;
            const candidate = menuItems
              .map((item) => ({ name: item.name, distance: Math.min(...item.name.toLowerCase().split(/\s+/).map((word) => editDistance(word, query))) }))
              .filter((item) => item.distance <= Math.max(1, Math.floor(query.length / 3)))
              .sort((a, b) => a.distance - b.distance)[0]?.name;
            return candidate ? <button type="button" onClick={() => setSearchQuery(candidate)} className="mx-auto inline-flex items-center gap-1 rounded-full bg-[#fff5f5] px-3 py-2 text-xs font-semibold text-[#9d4352] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]">Did you mean {candidate}? <ArrowUpRight className="h-3.5 w-3.5" /></button> : null;
          })()}
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            {searchQuery && <button type="button" onClick={() => setSearchQuery("")} className="inline-flex items-center gap-1 rounded-xl border border-[#edd9dc] px-4 py-2 text-xs font-semibold text-[#9d4352]"><X className="h-3.5 w-3.5" />Clear Search</button>}
            <button type="button" onClick={() => { setSelectedCategory("all"); setSearchQuery(""); }} className="rounded-xl bg-[#783C2D] px-4 py-2 text-xs font-bold text-white">Explore Full Menu</button>
            {(selectedCategory !== "all" || dietaryFilter !== "all") && <button type="button" onClick={() => { setSelectedCategory("all"); setDietaryFilter("all"); }} className="rounded-xl border border-[#edd9dc] px-4 py-2 text-xs font-semibold text-[#765d55]">Reset filters</button>}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {renderedItems.map((item, index) => (
            <FoodCard
              key={item.id}
              item={item}
              layout="grid"
              menuExperience
              priority={index < 4}
              onOpenDetails={handleOpenDetails}
            />
          ))}
        </div>
      )}

      {/* Load More Button for Instant 60fps Experience */}
      {hasMore && (
        <div className="pt-4 pb-8 flex flex-col items-center gap-2">
            <button type="button"
            onClick={handleLoadMore}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-white hover:bg-[#FAF7F2] text-[#2B1D14] font-bold text-xs sm:text-sm border-2 border-[#E8DCB8] hover:border-[#DD6B20] shadow-warm active:scale-95 transition-all"
          >
            <Sparkles className="w-4 h-4 text-[#DD6B20]" />
            <span>Load More ({remainingCount} more dishes)</span>
            <ChevronDown className="w-4 h-4 text-[#9A7B4F]" />
          </button>
          <p className="text-[11px] text-[#9A7B4F]">
            Tap to reveal more kitchen delicacies
          </p>
        </div>
      )}

      {/* Food Detail Modal */}
      <FoodDetailModal
        item={activeModalItem}
        cartItem={activeModalCartItem ?? undefined}
        onClose={handleCloseModal}
      />
    </div>
  );
}

function editDistance(left: string, right: string) {
  const row = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let i = 1; i <= left.length; i++) {
    let diagonal = row[0];
    row[0] = i;
    for (let j = 1; j <= right.length; j++) {
      const above = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, diagonal + (left[i - 1] === right[j - 1] ? 0 : 1));
      diagonal = above;
    }
  }
  return row[right.length];
}
