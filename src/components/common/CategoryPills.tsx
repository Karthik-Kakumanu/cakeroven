"use client";

import { memo, useRef } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { MENU_CATEGORY_REPRESENTATIVE_IMAGES, MENU_CATEGORY_ICON_IMAGES, MENU_FILTER_CATEGORIES } from "@/data/cake-roven-menu";
import { CategoryId } from "@/types/cafe";

interface CategoryPillsProps {
  selectedCategory: CategoryId | "all";
  onSelectCategory: (id: CategoryId | "all") => void;
  compactOnMobile?: boolean;
}

function CategoryPillsComponent({ selectedCategory, onSelectCategory, compactOnMobile = false }: CategoryPillsProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const entries = [{ id: "all" as const, name: "All" }, ...MENU_FILTER_CATEGORIES];

  const moveCarousel = (direction: -1 | 1) => {
    if (!viewportRef.current) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    viewportRef.current.scrollBy({
      left: -direction * viewportRef.current.clientWidth * 0.72,
      behavior: reduced ? "auto" : "smooth",
    });
  };

  return (
    <div className="relative w-full">
      {compactOnMobile && (
        <div className="relative sm:hidden">
          <nav aria-label="Browse menu categories" className="no-scrollbar flex snap-x gap-1.5 overflow-x-auto overscroll-x-contain py-1">
            {entries.map((category) => {
              const active = selectedCategory === category.id;
              const image = MENU_CATEGORY_REPRESENTATIVE_IMAGES[category.id] ?? MENU_CATEGORY_ICON_IMAGES[category.id];
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => onSelectCategory(category.id)}
                  aria-pressed={active}
                  className={`group relative flex h-[74px] w-[68px] shrink-0 snap-start flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] ${
                    active ? "bg-[#fff2f4] text-[#9b3545] ring-1 ring-[#e8bbc3]" : "text-[#69483d] hover:text-[#9b3545]"
                  }`}
                >
                  <Image
                    src={image}
                    alt=""
                    aria-hidden="true"
                    width={54}
                    height={54}
                    sizes="54px"
                    className="h-[50px] w-[50px] shrink-0 object-contain mix-blend-multiply transition-transform duration-200 group-hover:scale-105"
                  />
                  <span className="line-clamp-1 text-center text-[10px] font-semibold leading-tight">{category.name}</span>
                </button>
              );
            })}
          </nav>
        </div>
      )}

      <div className={compactOnMobile ? "hidden sm:block" : "block"}>
        <div className="mb-3 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => moveCarousel(1)}
            aria-label="Show previous categories"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#f0d9dc] bg-white text-[#9b525e] shadow-sm transition hover:border-[#D54F62] hover:bg-[#fff7f8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => moveCarousel(-1)}
            aria-label="Show next categories"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#f0d9dc] bg-white text-[#9b525e] shadow-sm transition hover:border-[#D54F62] hover:bg-[#fff7f8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div ref={viewportRef} className="no-scrollbar snap-x overflow-x-auto overscroll-x-contain px-1 pb-2" aria-label="Menu categories">
          <div className="flex w-max gap-2 py-1 sm:gap-3">
            {entries.map((category) => {
              const active = selectedCategory === category.id;
              const image = MENU_CATEGORY_REPRESENTATIVE_IMAGES[category.id] ?? MENU_CATEGORY_ICON_IMAGES[category.id];
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => onSelectCategory(category.id)}
                  aria-pressed={active}
                  className={`group relative flex w-[132px] shrink-0 snap-start flex-col items-center rounded-2xl border px-2 py-2 text-center outline-none transition-[transform,border-color,box-shadow,background-color] duration-200 hover:-translate-y-0.5 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[#D54F62] sm:w-[148px] motion-reduce:transform-none ${
                    active
                      ? "border-[#e6b5bd] bg-[#fff5f6] text-[#9b3545] shadow-[0_12px_24px_-20px_rgba(120,60,45,.7)]"
                      : "border-[#f0e3dc] bg-white/80 text-[#56382f] hover:border-[#e6c4c8] hover:bg-[#fffaf8]"
                  }`}
                >
                  <span className="relative mb-1 flex h-[78px] w-full items-center justify-center">
                    <Image
                      src={image}
                      alt=""
                      aria-hidden="true"
                      width={96}
                      height={96}
                      sizes="80px"
                      className="h-[76px] w-[76px] object-contain mix-blend-multiply transition-transform duration-200 group-hover:scale-105"
                    />
                  </span>
                  <span className="relative block min-h-[2.3rem] px-0.5 pb-1 text-center text-[10px] font-semibold leading-[1.25] sm:text-[12px]">
                    {category.name}
                    <span
                      className={`absolute bottom-0 left-1/2 h-[3px] w-9 -translate-x-1/2 rounded-full bg-[#D54F62] transition-transform duration-200 ${
                        active ? "scale-x-100" : "scale-x-0"
                      }`}
                    />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="mt-1 flex items-center justify-center gap-2 text-[10px] font-medium tracking-wide text-[#a58b81] sm:hidden">
          <span className="h-px w-6 bg-[#efd8dc]" />DRAG TO EXPLORE<span className="h-px w-6 bg-[#efd8dc]" />
        </div>
      </div>
    </div>
  );
}

export const CategoryPills = memo(CategoryPillsComponent);
