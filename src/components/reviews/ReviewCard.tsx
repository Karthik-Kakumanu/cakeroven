"use client";

import { useState } from "react";
import { ArrowUpRight, Quote, Star } from "lucide-react";
import { GOOGLE_MAPS_SEARCH_URL, type CustomerReview } from "@/data/reviews";

export function ReviewCard({ review, index = 0 }: { review: CustomerReview; index?: number }) {
  const [expanded, setExpanded] = useState(false);
  const longReview = review.reviewText.length > 250;

  return (
    <article
      className={`flex h-full min-w-0 flex-col rounded-[1.1rem] border p-3 shadow-[0_14px_32px_-28px_rgba(80,46,42,.4)] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_20px_42px_-28px_rgba(80,46,42,.34)] sm:rounded-[1.25rem] sm:p-4 lg:p-5 ${index % 2 ? "border-[#f0e5d5] bg-[#FFFCF5]" : "border-[#f2dfe2] bg-[#FFF7F8]"}`}
    >
      <div className="mb-2 flex items-start justify-between gap-1.5 sm:mb-3 sm:gap-3">
        <span className={`inline-flex min-w-0 items-center rounded-full border px-2 py-1 text-[8px] font-semibold uppercase tracking-[.08em] sm:px-2.5 sm:text-[10px] sm:tracking-[.12em] ${review.source === "Verified Order" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-[#ead7d7] bg-white/80 text-[#8c5d5c]"}`}>{review.source === "Verified Order" ? "Verified Order" : "Google review"}</span>
        <Quote aria-hidden="true" className="h-6 w-6 shrink-0 fill-[#D54F62]/10 text-[#D54F62]/65 sm:h-8 sm:w-8" />
      </div>
      <div className="mb-2 flex items-center gap-1 sm:mb-3 sm:gap-2" aria-label={review.rating ? `${review.rating} out of 5 stars` : "Star rating was not included with this review"}>
        <span className="inline-flex gap-0.5" aria-hidden="true">
          {Array.from({ length: 5 }, (_, starIndex) => <Star key={starIndex} className={`h-3 w-3 sm:h-3.5 sm:w-3.5 ${review.rating && starIndex < Math.round(review.rating) ? "fill-[#D6A649] text-[#D6A649]" : "fill-transparent text-[#cdbbb2]"}`} />)}
        </span>
        {review.rating ? <span className="text-[9px] font-semibold text-[#8c6b56] sm:text-[10px]">{review.rating.toFixed(1)}</span> : <span className="text-[9px] text-[#987c73] sm:text-[10px]">No rating</span>}
      </div>
      <p className={`whitespace-pre-line font-serif text-[12px] leading-5 text-[#50362f] sm:text-[14px] sm:leading-6 ${longReview && !expanded ? "line-clamp-5" : ""}`}>
        “{review.reviewText}”
      </p>
      {review.itemsSummary && <p className="mt-2 text-[10px] font-medium text-[#7c5f56]">Ordered: {review.itemsSummary}</p>}
      {review.isExcerpt && <p className="mt-2 text-[10px] font-medium text-[#987c73]">Supplied review excerpt</p>}
      {review.mixedFeedback && <p className="mt-2 text-[10px] font-semibold text-[#9a554d]">Includes constructive feedback</p>}
      {longReview && <button type="button" aria-expanded={expanded} onClick={() => setExpanded((value) => !value)} className="mt-2 text-xs font-bold text-[#B64152] underline decoration-[#e5b5ba] underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]">{expanded ? "Show less" : "Read full review"}</button>}
      <div className="mt-auto pt-3 sm:pt-4">
        <div className="mb-3 flex flex-wrap gap-1.5">
          {(review.tags?.length ? review.tags : review.categories).map((category) => <span key={category} className="rounded-full bg-white/75 px-2 py-1 text-[9px] font-medium text-[#92776f]">{category}</span>)}
        </div>
        <div className="flex items-end justify-between gap-3 border-t border-[#e9d9d6]/80 pt-3 sm:pt-4">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[#783C2D]">{review.reviewerName}</p>
          <p className="mt-0.5 text-[11px] text-[#927970]">{review.originalDateLabel}{review.localGuide ? " · Local Guide" : ""}</p>
          {review.reviewerMetadata && <p className="mt-0.5 text-[10px] text-[#a08b82]">{review.reviewerMetadata}</p>}
        </div>
        {review.source === "Verified Order" ? (
          <span className="shrink-0 text-[10px] font-semibold text-emerald-700">{review.orderNumber ? `#${review.orderNumber}` : "Verified"}</span>
        ) : (
          <a href={review.contributorUrl ?? GOOGLE_MAPS_SEARCH_URL} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center gap-1 text-[10px] font-semibold text-[#9b565e] hover:text-[#783C2D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]" aria-label={review.contributorUrl ? `Open ${review.reviewerName}'s Google contributor profile` : `Find Cake Roven on Google Maps`}>
            {review.contributorUrl ? "Google profile" : "Google source"}<ArrowUpRight className="h-3 w-3" />
          </a>
        )}
        </div>
      </div>
    </article>
  );
}
