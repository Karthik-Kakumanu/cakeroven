"use client";

import { Search, X } from "lucide-react";
import { REVIEW_FILTERS, type ReviewFilter } from "@/data/reviews";

export function ReviewFilters({ query, onQueryChange, selectedCategory, onCategoryChange }: {
  query: string;
  onQueryChange: (value: string) => void;
  selectedCategory: ReviewFilter | "All";
  onCategoryChange: (value: ReviewFilter | "All") => void;
}) {
  return <div className="space-y-3" aria-label="Filter reviews">
    <div className="relative">
      <Search aria-hidden="true" className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a17f77]" />
      <input value={query} onChange={(event) => onQueryChange(event.target.value)} type="search" placeholder="Search names or review text" aria-label="Search reviews by name or text" className="min-h-12 w-full rounded-2xl border border-[#eadcda] bg-white pl-11 pr-11 text-base sm:text-sm text-[#50362f] outline-none transition focus:border-[#D54F62] focus:ring-2 focus:ring-[#D54F62]/15" />
      {query && <button type="button" onClick={() => onQueryChange("")} aria-label="Clear review search" className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-[#987a72] hover:bg-[#FFF3F5]"><X className="h-4 w-4" /></button>}
    </div>
    <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Review category">
      {(["All", ...REVIEW_FILTERS] as const).map((category) => <button key={category} type="button" aria-pressed={selectedCategory === category} onClick={() => onCategoryChange(category)} className={`min-h-10 shrink-0 rounded-full border px-3.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] ${selectedCategory === category ? "border-[#D54F62] bg-[#D54F62] text-white" : "border-[#eadbd5] bg-white text-[#72554d] hover:border-[#D54F62]"}`}>{category}</button>)}
    </div>
  </div>;
}
