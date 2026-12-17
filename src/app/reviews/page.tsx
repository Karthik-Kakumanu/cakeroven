"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Cake,
  ChevronRight,
  ExternalLink,
  Heart,
  Home,
  MessageSquareHeart,
  Quote,
  Sparkles,
  Star,
  UtensilsCrossed,
} from "lucide-react";
import {
  CUSTOMER_REVIEWS,
  FEATURED_REVIEWS,
  GOOGLE_MAPS_SEARCH_URL,
  GOOGLE_RATING_COUNT_SNAPSHOT,
  GOOGLE_RATING_SNAPSHOT,
  REVIEW_FILTERS,
  type CustomerReview,
  type ReviewFilter,
} from "@/data/reviews";
import { ReviewFilters } from "@/components/reviews/ReviewFilters";
import { ReviewWall } from "@/components/reviews/ReviewWall";

const CATEGORY_NOTES: Record<ReviewFilter, string> = {
  "Custom Cakes": "Ordered 10+ times for milestones",
  "Food & Beverages": "Pizzas, burgers, pastas & shakes",
  Desserts: "Honeyboats, apricot delight & brownies",
  Ambience: "Cosy golden light & seating",
  "Customer Service": "Warm counter care & responsiveness",
  Delivery: "On-time custom cake handoff",
  Celebrations: "First birthdays & family gatherings",
};

export default function ReviewsPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"All" | ReviewFilter>("All");
  const [liveReviews, setLiveReviews] = useState<CustomerReview[]>([]);

  useEffect(() => {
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
  }, []);

  const allReviews = useMemo(() => [...liveReviews, ...CUSTOMER_REVIEWS], [liveReviews]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const filter of REVIEW_FILTERS) {
      counts.set(
        filter,
        allReviews.filter((r) => r.categories.includes(filter) || r.category === filter).length
      );
    }
    return counts;
  }, [allReviews]);

  const filteredReviews = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return allReviews.filter((review) => {
      const categoryMatch = category === "All" || review.categories.includes(category);
      const queryMatch =
        !needle ||
        review.reviewerName.toLowerCase().includes(needle) ||
        review.reviewText.toLowerCase().includes(needle) ||
        review.category.toLowerCase().includes(needle) ||
        (review.itemsSummary || "").toLowerCase().includes(needle);
      return categoryMatch && queryMatch;
    });
  }, [allReviews, category, query]);

  const fiveStarCuratedCount = useMemo(
    () => allReviews.filter((r) => (r.rating ?? 0) >= 5).length,
    [allReviews]
  );

  const handleSelectHighlightCategory = (targetCategory: "All" | ReviewFilter) => {
    setCategory(targetCategory);
    const el = document.getElementById("curated-stories");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <main className="bg-[#FFF9F4] pb-16 text-[#2B1B17] sm:pb-6">
      {/* Compact Breadcrumb */}
      <div className="border-b border-[#EFE1D9] bg-white/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1 text-xs font-medium text-[#7A5B52]">
            <Link href="/" className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-full px-1.5 py-1 hover:text-[#D54F62]">
              <Home className="h-3.5 w-3.5" />
              <span>Home</span>
            </Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#C7B0A7]" />
            <span className="truncate font-semibold text-[#783C2D]" aria-current="page">
              Guest Stories
            </span>
          </nav>

          <Link
            href="/our-story"
            className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-full border border-[#EAD6CC] bg-[#FFF5EE] px-2.5 py-1 text-[11px] font-semibold text-[#783C2D] hover:border-[#D54F62]/40 hover:text-[#D54F62] sm:px-3 sm:text-xs"
          >
            Our Story
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Mobile-First Emotional Café Wall of Love Hero */}
      <section className="relative overflow-hidden bg-[#241614] text-[#FFF9F4]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(230,197,150,0.14),transparent_48%),radial-gradient(circle_at_bottom_right,rgba(213,79,98,0.18),transparent_48%)]"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-6 px-4 py-7 sm:px-6 sm:py-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12 lg:px-8 lg:py-16">
          {/* Spotlight photo leads on phones too (no text blocking the photograph) */}
          <div className="order-1 overflow-hidden rounded-[1.5rem] border border-white/15 bg-[#1B100E] shadow-2xl sm:rounded-[2rem] lg:order-2">
            <div className="relative aspect-[16/10] w-full sm:aspect-[4/3]">
              <Image
                src="/images/cafe-experience/golden-seating.webp"
                alt="Golden seating corner inside Cake Roven cafe in Guntur"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 44vw"
                className="object-cover"
              />
            </div>
            <div className="border-t border-white/10 bg-[#1B100E] p-4 sm:p-5">
              <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E6C596]">
                <Quote className="h-3 w-3" />
                Featured Memory · 10+ Orders
              </p>
              <p className="mt-1.5 font-serif text-sm leading-snug text-white sm:text-base">
                “Cake Roven never disappointed me in customized cakes, the output is always a print of what I expected!”
              </p>
              <p className="mt-1.5 text-[11px] text-[#D8C5BD] sm:text-xs">— chandra manasa · Google 5.0 ★</p>
            </div>
          </div>

          <div className="order-2 lg:order-1">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-[#E6C596]/30 bg-white/5 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E6C596] sm:text-[11px]">
              <Heart className="h-3 w-3 fill-[#D54F62] text-[#D54F62]" />
              Wall of Love · Real Guntur Voices
            </p>
            <h1 className="mt-3 font-serif text-[clamp(1.75rem,5.2vw,3.4rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-[#FFF9F4] sm:mt-4">
              Every celebration starts with a story{" "}
              <span className="block italic text-[#E6C596]">worth remembering.</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#E7D8D1] sm:mt-4 sm:text-base sm:leading-7">
              From a baby’s first birthday cake to late-evening coffees with friends, every quote below comes verbatim
              from Google—including honest notes that help us serve you better.
            </p>

            {/* Compact 3-pill strip on mobile */}
            <div className="mt-5 grid grid-cols-3 gap-2 sm:mt-6 sm:gap-3">
              <div className="rounded-xl border border-white/15 bg-white/[0.05] px-2.5 py-2.5 sm:rounded-2xl sm:px-4 sm:py-3.5">
                <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#CBB3AA] sm:text-[10px]">
                  Google Rating
                </p>
                <div className="mt-1 flex items-center gap-1.5">
                  <span className="font-serif text-lg font-semibold text-[#FFF9F4] sm:text-3xl">
                    {GOOGLE_RATING_SNAPSHOT}
                  </span>
                  <Star className="h-3.5 w-3.5 fill-[#E6C596] text-[#E6C596]" />
                </div>
                <p className="mt-0.5 truncate text-[10px] text-[#D8C5BD] sm:text-xs">
                  {GOOGLE_RATING_COUNT_SNAPSHOT.toLocaleString("en-IN")} ratings
                </p>
              </div>

              <div className="rounded-xl border border-white/15 bg-white/[0.05] px-2.5 py-2.5 sm:rounded-2xl sm:px-4 sm:py-3.5">
                <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#CBB3AA] sm:text-[10px]">
                  Curated
                </p>
                <p className="mt-1 font-serif text-lg font-semibold text-[#FFF9F4] sm:text-3xl">
                  {allReviews.length}
                </p>
                <p className="mt-0.5 truncate text-[10px] text-[#D8C5BD] sm:text-xs">
                  {fiveStarCuratedCount} five-star + mixed
                </p>
              </div>

              <div className="rounded-xl border border-white/15 bg-white/[0.05] px-2.5 py-2.5 sm:rounded-2xl sm:px-4 sm:py-3.5">
                <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#CBB3AA] sm:text-[10px]">
                  Loved For
                </p>
                <p className="mt-1 truncate font-serif text-xs font-semibold text-[#E6C596] sm:text-lg">Custom Cakes</p>
                <p className="mt-0.5 truncate text-[10px] text-[#D8C5BD] sm:text-xs">Food &amp; Ambience</p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:mt-6 sm:flex sm:flex-wrap sm:gap-3">
              <a
                href={GOOGLE_MAPS_SEARCH_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#D54F62] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#bf3e51] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C596]"
              >
                Read All on Google Maps
                <ExternalLink className="h-4 w-4" />
              </a>
              <Link
                href="/cakes"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#E6C596]/40 bg-white/[0.06] px-5 py-2.5 text-sm font-semibold text-[#FFF9F4] transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C596]"
              >
                Order Custom Cake
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Swipeable Mobile -> Grid Desktop Featured Celebration Moments */}
      <section className="mx-auto max-w-6xl px-4 pt-9 sm:px-6 sm:pt-14 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D54F62]">
              <Sparkles className="h-3.5 w-3.5" />
              Moments Guests Return For
            </p>
            <h2 className="mt-1 font-serif text-[clamp(1.45rem,3.2vw,2.3rem)] font-semibold text-[#4A2B26]">
              First birthdays to late-night desserts
            </h2>
          </div>
          <p className="text-[11px] text-[#7A5B52] sm:text-xs">Verbatim Google snapshot</p>
        </div>

        <div className="mt-5 flex snap-x snap-mandatory gap-3.5 overflow-x-auto pb-2 md:grid md:grid-cols-2 md:overflow-visible md:pb-0 lg:grid-cols-4">
          {FEATURED_REVIEWS.slice(0, 4).map((review) => (
            <article
              key={review.id}
              className="flex w-[82vw] max-w-[330px] shrink-0 snap-start flex-col justify-between rounded-[1.5rem] border border-[#EEDFD7] bg-white p-5 shadow-[0_10px_28px_rgba(74,43,38,0.04)] md:w-auto md:max-w-none md:rounded-[1.75rem]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#FFF2F4] px-3 py-1 text-[11px] font-semibold text-[#B34353]">
                    {review.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#783C2D]">
                    <Star className="h-3.5 w-3.5 fill-[#D99B26] text-[#D99B26]" />
                    {review.rating ?? "5"}.0
                  </span>
                </div>
                <blockquote className="mt-3.5 font-serif text-[14.5px] leading-relaxed text-[#4A2B26] sm:text-[15px]">
                  “{review.reviewText}”
                </blockquote>
              </div>
              <footer className="mt-4 flex items-center justify-between border-t border-[#F4E8E2] pt-3 text-xs text-[#7A5B52]">
                <span className="font-semibold text-[#4A2B26]">{review.reviewerName}</span>
                <span>{review.originalDateLabel}</span>
              </footer>
            </article>
          ))}
        </div>
      </section>

      {/* Mobile Swipe / Desktop 4-col Topic Jump Strip */}
      <section className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 sm:pt-12 lg:px-8">
        <div className="rounded-[1.5rem] border border-[#EAD6CC] bg-[#FFF4EE] p-4 sm:rounded-[2rem] sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#B34353] sm:text-[11px]">
                Explore Stories by Topic
              </p>
              <h2 className="mt-0.5 font-serif text-lg font-semibold text-[#4A2B26] sm:text-2xl">
                Jump straight to what matters
              </h2>
            </div>
            {category !== "All" && (
              <button
                type="button"
                onClick={() => setCategory("All")}
                className="min-h-10 rounded-full border border-[#DEC8BE] bg-white px-4 py-1.5 text-xs font-semibold text-[#783C2D] hover:border-[#D54F62] hover:text-[#D54F62]"
              >
                Show all
              </button>
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-3">
            {REVIEW_FILTERS.slice(0, 4).map((filter) => {
              const active = category === filter;
              const count = categoryCounts.get(filter) ?? 0;
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => handleSelectHighlightCategory(filter)}
                  className={`flex min-h-11 flex-col justify-between rounded-2xl border p-3 text-left transition-all sm:p-4 ${
                    active
                      ? "border-[#D54F62] bg-white shadow-sm ring-1 ring-[#D54F62]/30"
                      : "border-[#EAD6CC] bg-white/85 hover:border-[#D54F62]/45 hover:bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="font-serif text-sm font-semibold text-[#4A2B26] sm:text-base">{filter}</span>
                    <span className="shrink-0 rounded-full bg-[#FFF2F4] px-2 py-0.5 text-[10px] font-semibold text-[#B34353] sm:text-[11px]">
                      {count}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-[#6E544C] sm:text-xs">{CATEGORY_NOTES[filter]}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Search & Full Curated Wall of Love */}
      <section id="curated-stories" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-6 pt-8 sm:px-6 sm:pb-12 sm:pt-10 lg:px-8">
        <div className="mb-5">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D54F62]">
            <MessageSquareHeart className="h-3.5 w-3.5" />
            Complete Curated Archive
          </p>
          <h2 className="mt-1 font-serif text-xl font-semibold text-[#4A2B26] sm:text-3xl">
            {filteredReviews.length} {filteredReviews.length === 1 ? "Guest Story" : "Guest Stories"}
            {category !== "All" ? ` · ${category}` : ""}
          </h2>
        </div>

        <ReviewFilters
          query={query}
          onQueryChange={setQuery}
          selectedCategory={category}
          onCategoryChange={setCategory}
        />

        {filteredReviews.length ? (
          <ReviewWall reviews={filteredReviews} showHeader={false} showActions={false} />
        ) : (
          <div className="mx-auto flex max-w-lg flex-col items-center rounded-[1.5rem] border border-dashed border-[#E2CBC1] bg-white px-5 py-10 text-center">
            <p className="font-serif text-xl font-semibold text-[#783C2D] sm:text-2xl">No matching guest reviews found</p>
            <p className="mt-2 text-xs leading-relaxed text-[#7A5B52] sm:text-sm">
              Try clearing your search keyword or switching back to all categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("All");
              }}
              className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#D54F62] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-[#bf3e51]"
            >
              Reset Search &amp; Filters
            </button>
          </div>
        )}

        {/* Closing Warm CTA Banner */}
        <div className="mt-10 overflow-hidden rounded-[1.75rem] border border-[#EEDFD7] bg-[#241614] p-6 text-[#FFF9F4] sm:rounded-[2rem] sm:p-10">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E6C596]">
                Visited Cake Roven Recently?
              </p>
              <h2 className="mt-1.5 font-serif text-xl font-semibold leading-tight sm:text-3xl">
                Share your favourite slice or plan your next celebration table.
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#E7D8D1] sm:text-sm">
                Every kind note and honest suggestion helps our bakers and kitchen team make Guntur’s celebrations even
                more special.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:gap-3">
              <a
                href={GOOGLE_MAPS_SEARCH_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#D54F62] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#bf3e51]"
              >
                Leave a Google Review
                <ExternalLink className="h-4 w-4" />
              </a>
              <Link
                href="/cakes"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#E6C596]/40 bg-white/[0.06] px-5 py-2.5 text-sm font-semibold text-[#FFF9F4] hover:bg-white/10"
              >
                <Cake className="h-4 w-4 text-[#E6C596]" />
                Shop Cakes
              </Link>
              <Link
                href="/menu"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold text-[#E7D8D1] hover:border-white/35 hover:text-white"
              >
                <UtensilsCrossed className="h-4 w-4 text-[#E6C596]" />
                Café Menu
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
