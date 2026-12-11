import React from "react";

export function SkeletonCard() {
  return (
    <div aria-hidden="true" className="bg-white rounded-3xl p-4 border border-[#E8DCB8]/60 shadow-subtle space-y-3">
      <div className="w-full aspect-[4/3] rounded-2xl animate-shimmer" />
      <div className="space-y-2">
        <div className="h-4 w-3/4 rounded-md animate-shimmer" />
        <div className="h-3 w-full rounded-md animate-shimmer" />
        <div className="h-3 w-1/2 rounded-md animate-shimmer" />
      </div>
      <div className="pt-2 flex items-center justify-between">
        <div className="h-5 w-16 rounded-md animate-shimmer" />
        <div className="h-8 w-20 rounded-xl animate-shimmer" />
      </div>
    </div>
  );
}
