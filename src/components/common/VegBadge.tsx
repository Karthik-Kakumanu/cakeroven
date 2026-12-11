import React from "react";
import { DietaryType } from "@/types/cafe";
import { Flame } from "lucide-react";

interface VegBadgeProps {
  type: DietaryType | null | undefined;
  className?: string;
  isSpicy?: boolean;
}

export function VegBadge({ type, className = "", isSpicy = false }: VegBadgeProps) {
  return (
    <div className={`inline-flex items-center gap-1.5 ${className}`}>
      {type === "veg" && (
        <span title="Vegetarian" aria-label="Vegetarian" className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-800">
          <span className="flex h-4 w-4 items-center justify-center rounded-sm border-2 border-emerald-700 bg-emerald-50 p-0.5"><span className="block h-2 w-2 rounded-full bg-emerald-700" /></span>Veg
        </span>
      )}
      {type === "non-veg" && (
        <span title="Non-vegetarian" aria-label="Non-vegetarian" className="inline-flex items-center gap-1 text-[10px] font-medium text-[#783C2D]">
          <span className="flex h-4 w-4 items-center justify-center rounded-sm border-2 border-[#783C2D] bg-[#fff3ef] p-0.5"><span className="block h-0 w-0 border-b-[7px] border-l-[4px] border-r-[4px] border-l-transparent border-r-transparent border-b-[#783C2D]" /></span>Non-Veg
        </span>
      )}
      {type === "egg" && (
        <span title="Egg" aria-label="Egg" className="inline-flex items-center gap-1 text-[10px] font-medium text-amber-800">
          <span className="flex h-4 w-4 items-center justify-center rounded-sm border-2 border-amber-700 bg-amber-50 p-0.5"><span className="block h-2 w-2 rounded-full bg-amber-700" /></span>Egg
        </span>
      )}
      {type == null && (
        <span title="Dietary classification varies by option" className="inline-flex h-4 items-center rounded border border-[#e3d7cd] bg-white/95 px-1.5 text-[9px] font-semibold leading-none text-[#785e54]">Select choice</span>
      )}
      {isSpicy && (
        <span
          title="Spicy"
          className="inline-flex items-center gap-0.5 text-[10px] font-bold text-red-600 bg-red-100/70 px-1.5 py-0.5 rounded-full"
        >
          <Flame className="w-3 h-3 text-red-500 fill-red-500" />
          Spicy
        </span>
      )}
    </div>
  );
}
