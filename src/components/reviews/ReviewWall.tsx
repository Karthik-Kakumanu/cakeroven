"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, MessageSquareQuote } from "lucide-react";
import { FEATURED_REVIEWS, GOOGLE_MAPS_SEARCH_URL, GOOGLE_RATING_COUNT_SNAPSHOT, GOOGLE_RATING_SNAPSHOT, type CustomerReview } from "@/data/reviews";
import { ReviewCard } from "./ReviewCard";

export function ReviewWall({ reviews, showHeader = true, showActions = true, limit }: { reviews?: CustomerReview[]; showHeader?: boolean; showActions?: boolean; limit?: number }) {
  const [liveReviews, setLiveReviews] = useState<CustomerReview[]>([]);

  useEffect(() => {
    if (reviews) return;
    let cancelled = false;
    fetch("/api/reviews", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { reviews: [] }))
      .then((data: { reviews?: CustomerReview[] }) => {
        if (!cancelled && Array.isArray(data.reviews)) {
          setLiveReviews(data.reviews);
        }
      })
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, [reviews]);

  const displayReviews = (reviews ?? [...liveReviews.slice(0, 4), ...FEATURED_REVIEWS].slice(0, 8)).slice(0, limit);

  return (
    <section data-review-wall className="mx-auto w-full max-w-7xl rounded-[1.75rem] bg-[#fffaf8] px-4 py-8 sm:rounded-[2rem] sm:px-6 sm:py-12 lg:px-8" aria-labelledby={showHeader ? "review-wall-title" : undefined}>
      {showHeader && <div className="mx-auto mb-6 max-w-2xl text-center sm:mb-9">
        <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.22em] text-[#D54F62]"><MessageSquareQuote className="h-4 w-4" />The Wall of Love</span>
        <h2 id="review-wall-title" className="mt-2.5 font-serif text-3xl font-semibold leading-tight text-[#783C2D] sm:mt-3 sm:text-4xl">Made with Love. Loved by You.</h2>
        <p className="mx-auto mt-2.5 max-w-xl text-sm leading-6 text-[#826b62]">Real experiences, sweet memories and stories shared by our customers.</p>
        <p className="mt-1.5 text-[10px] leading-5 text-[#a08b82]">Selected Google reviews · authentic customer voices from Cake Roven, Guntur.</p>
      </div>}
      {showHeader && <div className="mx-auto mb-5 flex w-fit items-center gap-2 rounded-full border border-[#ecd8b1] bg-[#fffdf5] px-3.5 py-2" aria-label={`Google rating ${GOOGLE_RATING_SNAPSHOT} out of 5 from ${GOOGLE_RATING_COUNT_SNAPSHOT} ratings`}>
        <span className="inline-flex gap-0.5" aria-hidden="true">{Array.from({ length: 5 }, (_, index) => <span key={index} className={`text-sm leading-none ${index < Math.floor(GOOGLE_RATING_SNAPSHOT) ? "text-[#D6A649]" : "text-[#d6c9b7]"}`}>★</span>)}</span>
        <span className="text-[11px] font-bold text-[#765638]">{GOOGLE_RATING_SNAPSHOT.toFixed(1)} Google rating</span>
        <span className="text-[10px] text-[#9b806a]">({GOOGLE_RATING_COUNT_SNAPSHOT.toLocaleString()} ratings)</span>
      </div>}
      <div className="grid grid-cols-2 items-stretch gap-2.5 sm:gap-4 lg:grid-cols-4">
        {displayReviews.map((review, index) => <ReviewCard key={review.id} review={review} index={index} />)}
      </div>
      {showActions && <div className="mt-7 flex flex-col items-stretch justify-center gap-2.5 sm:flex-row sm:items-center sm:gap-3">
        <Link href="/reviews" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#783C2D] px-5 text-sm font-semibold text-white transition hover:bg-[#5d3027] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] focus-visible:ring-offset-2">Read all selected reviews <ArrowRight className="h-4 w-4" /></Link>
        <a href={GOOGLE_MAPS_SEARCH_URL} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#e6cdd0] bg-white px-5 text-sm font-semibold text-[#9f4755] transition hover:bg-[#FFF3F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]">Read more reviews on Google</a>
      </div>}
    </section>
  );
}
