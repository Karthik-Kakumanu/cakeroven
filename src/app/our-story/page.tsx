"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Award,
  Cake,
  ChevronRight,
  Clock,
  Coffee,
  Heart,
  Home,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
  Star,
  Users,
  X,
} from "lucide-react";
import { FEATURED_REVIEWS, GOOGLE_MAPS_SEARCH_URL, GOOGLE_RATING_COUNT_SNAPSHOT, GOOGLE_RATING_SNAPSHOT } from "@/data/reviews";
import { STORE_CONFIG, STORE_DIRECTIONS_URL } from "@/store/store-config";
import { PortraitVideoPlayer } from "@/components/common/PortraitVideoPlayer";

interface StoryChapter {
  number: string;
  era: string;
  title: string;
  subtitle: string;
  body: string;
  highlight: string;
  image: string;
  alt: string;
}

const CHAPTERS: StoryChapter[] = [
  {
    number: "01",
    era: "Jan 8, 2021 · Brindavan Gardens",
    title: "Where It All Began",
    subtitle: "Two brothers, one dream, and a promise to bake memories.",
    body: "Started by two brothers with a shared dream, Cake Roven opened its doors on Lakshmipuram Main Road with a simple belief: celebrations feel richer when the food is honest, fresh, and served with warmth. Every sponge was frosted carefully by hand, and every guest was welcomed like family.",
    highlight: "Born from late-night recipe trials, family support, and the joy of watching someone smile at their birthday table.",
    image: "/images/story/storefront.webp",
    alt: "Cake Roven cafe storefront on Lakshmipuram Main Road, Brindavan Gardens, Guntur",
  },
  {
    number: "02",
    era: "Growing Together With Guntur",
    title: "Growing with Passion",
    subtitle: "From classic cakes to bespoke artistry and warm café plates.",
    body: "With every milestone our guests trusted us with—first birthdays, surprise proposals, college farewells, and quiet Sunday coffees—our kitchen grew alongside our community. We expanded into pizzas, creamy pastas, crisp burgers, thick shakes, and signature desserts that turn casual catch-ups into traditions.",
    highlight: "Today, 1,098+ guests have shared their stories on Google with a 4.2-star rating—each review shaping how we bake and serve.",
    image: "/images/story/cafe-counter.webp",
    alt: "Warm dessert counter inside Cake Roven displaying freshly crafted celebration cakes and pastries",
  },
  {
    number: "03",
    era: "Your Neighbourhood Third Place",
    title: "Where Taste Meets Togetherness",
    subtitle: "Unhurried conversations, golden light, and sweet traditions.",
    body: "Today Cake Roven is more than a bakery—it is a warm café in Guntur where evening light glows against cosy booths, friends share loaded platters over milkshakes, and families gather around celebration cakes. Whether you stay for two hours or pick up a cake in ten minutes, we want every visit to leave your day sweeter.",
    highlight: "Handcrafted whole cakes up to 5 kg, cosy café seating, and celebration planning built for your people.",
    image: "/images/story/cafe-seating.webp",
    alt: "Comfortable warm cafe seating tables inside Cake Roven in Guntur",
  },
];

interface CafeCorner {
  title: string;
  subtitle: string;
  caption: string;
  image: string;
  alt: string;
}

const CAFE_CORNERS: CafeCorner[] = [
  {
    title: "Warm Welcome at the Entrance",
    subtitle: "Lakshmipuram Main Road",
    caption: "Warmly lit glass doors welcoming evening families, students, and weekend dessert cravings.",
    image: "/images/cafe-experience/exterior.webp",
    alt: "Cake Roven exterior entrance illuminated in warm evening light",
  },
  {
    title: "Golden Seating Corner",
    subtitle: "Unhurried Booths",
    caption: "Plush caramel seating and amber glow made for deep conversations over brownies and shakes.",
    image: "/images/cafe-experience/golden-seating.webp",
    alt: "Golden Seating Corner inside Cake Roven cafe",
  },
  {
    title: "Main Café Lounge",
    subtitle: "Dining & Hangouts",
    caption: "Spacious tables built for sharing pizzas, steaming pastas, crisp fries, and laughter.",
    image: "/images/cafe-experience/cafe-lounge.webp",
    alt: "Main Cafe Lounge seating area at Cake Roven",
  },
  {
    title: "Themed Celebrations Corner",
    subtitle: "Candid Moments",
    caption: "Playful backdrop details where birthday wishes, polaroids, and cake-cutting videos come to life.",
    image: "/images/cafe-experience/themed-seating.webp",
    alt: "Themed seating corner inside Cake Roven",
  },
];

const FOUR_PILLARS = [
  {
    icon: Cake,
    title: "Handcrafted Whole Cakes",
    description:
      "Belgian chocolate, fresh cream, Red Velvet, and Rasmalai cakes crafted from ½ kg to 5 kg with eggless options.",
    href: "/cakes",
    cta: "Explore Cakes",
  },
  {
    icon: Coffee,
    title: "Fresh Kitchen & Shakes",
    description:
      "Creamy pastas, burgers, pizzas, crisp starters, shakes, and warm chocolate desserts made fresh to order.",
    href: "/menu",
    cta: "Browse Menu",
  },
  {
    icon: Users,
    title: "Spaces for Milestones",
    description:
      "Celebrate surprise dinners, anniversaries, or birthday parties with friends in a welcoming Guntur space.",
    href: "/party-hall",
    cta: "Plan Party",
  },
  {
    icon: Award,
    title: "Sweet Club Loyalty",
    description:
      "Earn stamps on ₹500+ dine-in visits and ₹1,000+ online orders toward a 12th free reward.",
    href: "/rewards",
    cta: "Sweet Club",
  },
];

export default function OurStoryPage() {
  const [lightboxImage, setLightboxImage] = useState<{ src: string; alt: string; caption?: string } | null>(null);
  const closeLightboxRef = useRef<HTMLButtonElement | null>(null);
  const whatsappUrl = `https://wa.me/${STORE_CONFIG.phone.replace(/\D/g, "")}?text=${encodeURIComponent(
    "Hi Cake Roven! I just read your story and would love to plan a visit or cake order."
  )}`;

  useEffect(() => {
    if (!lightboxImage) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeLightboxRef.current?.focus();
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxImage(null);
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [lightboxImage]);

  return (
    <main className="bg-[#FFF9F4] pb-16 text-[#2B1B17] sm:pb-8">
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
              Our Story
            </span>
          </nav>

          <Link
            href="/reviews"
            className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-full border border-[#EAD6CC] bg-[#FFF5EE] px-2.5 py-1 text-[11px] font-semibold text-[#783C2D] hover:border-[#D54F62]/40 hover:text-[#D54F62] sm:px-3 sm:text-xs"
          >
            <Star className="h-3.5 w-3.5 fill-[#D99B26] text-[#D99B26]" />
            <span>
              {GOOGLE_RATING_SNAPSHOT} · {GOOGLE_RATING_COUNT_SNAPSHOT.toLocaleString("en-IN")}
            </span>
          </Link>
        </div>
      </div>

      {/* Mobile-First Editorial Hero (photo stays immediately visible on phones) */}
      <section className="relative overflow-hidden bg-[#241614] text-[#FFF9F4]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(213,79,98,0.18),transparent_48%),radial-gradient(circle_at_bottom_left,rgba(230,197,150,0.12),transparent_52%)]"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-6 px-4 py-7 sm:px-6 sm:py-12 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12 lg:px-8 lg:py-16">
          {/* Mobile-first visual lead: shows storefront photo first on phones, right side on desktop */}
          <div className="order-1 lg:order-2">
            <button
              type="button"
              onClick={() =>
                setLightboxImage({
                  src: "/images/story/storefront.webp",
                  alt: "Cake Roven cafe storefront on Lakshmipuram Main Road, Brindavan Gardens, Guntur",
                  caption: "Our original Cake Roven storefront on Lakshmipuram Main Road, Brindavan Gardens, Guntur.",
                })
              }
              aria-label="Enlarge storefront photo"
              className="group relative block w-full overflow-hidden rounded-[1.5rem] border border-white/15 bg-[#190F0D] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C596] sm:rounded-[2rem]"
            >
              <div className="relative aspect-[16/10] w-full sm:aspect-[4/3]">
                <Image
                  src="/images/story/storefront.webp"
                  alt="Cake Roven cafe storefront on Lakshmipuram Main Road, Brindavan Gardens, Guntur"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="border-t border-white/10 bg-[#190F0D] px-4 py-3 sm:px-5 sm:py-3.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E6C596]">
                  Lakshmipuram Main Rd · Tap to view
                </p>
                <p className="mt-0.5 font-serif text-sm font-medium text-white sm:text-base">
                  Where Guntur gathers for coffee &amp; first slices.
                </p>
              </div>
            </button>
          </div>

          <div className="order-2 lg:order-1">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-[#E6C596]/30 bg-white/5 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E6C596] sm:text-[11px]">
              <Heart className="h-3 w-3 fill-[#D54F62] text-[#D54F62]" />
              Our Story · Cake Roven Café
            </p>
            <h1 className="mt-3 font-serif text-[clamp(1.75rem,5.2vw,3.45rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-[#FFF9F4] sm:mt-4">
              Two Brothers. One Dream.{" "}
              <span className="block italic text-[#E6C596]">Countless Sweet Memories.</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#E7D8D1] sm:mt-4 sm:text-base sm:leading-7">
              What started on January 8, 2021 in Brindavan Gardens, Guntur as a heartfelt neighbourhood patisserie has
              grown into the town’s warm meeting place for handcrafted cakes, fresh plates, and everyday celebrations.
            </p>

            {/* Compact 3-pill mobile strip */}
            <dl className="mt-5 grid grid-cols-3 gap-2 sm:mt-6 sm:gap-3">
              <div className="rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-2.5 sm:rounded-2xl sm:px-3.5 sm:py-3">
                <dt className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#CBB3AA] sm:text-[10px]">
                  Founded
                </dt>
                <dd className="mt-0.5 font-serif text-xs font-semibold text-[#FFF9F4] sm:text-lg">Jan 8, 2021</dd>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-2.5 sm:rounded-2xl sm:px-3.5 sm:py-3">
                <dt className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#CBB3AA] sm:text-[10px]">
                  Location
                </dt>
                <dd className="mt-0.5 truncate font-serif text-xs font-semibold text-[#FFF9F4] sm:text-lg">Guntur</dd>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-2.5 sm:rounded-2xl sm:px-3.5 sm:py-3">
                <dt className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#CBB3AA] sm:text-[10px]">
                  Daily Hours
                </dt>
                <dd className="mt-0.5 font-serif text-xs font-semibold text-[#FFF9F4] sm:text-lg">10 AM – 10 PM</dd>
              </div>
            </dl>

            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:mt-6 sm:flex sm:flex-wrap sm:gap-3">
              <Link
                href="/cakes"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#D54F62] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#bf3e51] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C596]"
              >
                Explore Handcrafted Cakes
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/reviews"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#E6C596]/40 bg-white/[0.06] px-5 py-2.5 text-sm font-semibold text-[#FFF9F4] transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C596]"
              >
                Read Guest Stories
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Poetic Three Chapters Timeline */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D54F62]">The Cake Roven Journey</p>
          <h2 className="mt-1.5 font-serif text-[clamp(1.55rem,3.6vw,2.65rem)] font-semibold leading-tight text-[#4A2B26]">
            Every slice carries years of care
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#6E544C] sm:text-base">
            From our very first morning behind the display counter to bustling evening tables filled with laughter.
          </p>
        </div>

        <div className="mt-7 space-y-6 sm:mt-10 sm:space-y-10">
          {CHAPTERS.map((chapter, index) => {
            const reversed = index % 2 === 1;
            return (
              <article
                key={chapter.number}
                className="overflow-hidden rounded-[1.5rem] border border-[#EEDFD7] bg-white shadow-[0_12px_32px_rgba(74,43,38,0.05)] sm:rounded-[2rem]"
              >
                <div className="grid items-stretch lg:grid-cols-12">
                  <div className={`relative lg:col-span-5 ${reversed ? "lg:order-2" : ""}`}>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxImage({
                          src: chapter.image,
                          alt: chapter.alt,
                          caption: `${chapter.title} — ${chapter.subtitle}`,
                        })
                      }
                      aria-label={`Enlarge ${chapter.title} photo`}
                      className="group relative block aspect-[16/10] w-full overflow-hidden bg-[#F5EAE4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] lg:aspect-auto lg:h-full lg:min-h-[300px]"
                    >
                      <Image
                        src={chapter.image}
                        alt={chapter.alt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 42vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </button>
                  </div>

                  <div
                    className={`flex flex-col justify-center p-5 sm:p-8 lg:col-span-7 lg:p-11 ${
                      reversed ? "lg:order-1" : ""
                    }`}
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B34353]">
                      Chapter {chapter.number} · {chapter.era}
                    </p>
                    <h3 className="mt-1.5 font-serif text-xl font-semibold leading-snug text-[#4A2B26] sm:text-3xl">
                      {chapter.title}
                    </h3>
                    <p className="mt-1 font-serif text-sm italic text-[#7A5B52] sm:text-base">{chapter.subtitle}</p>
                    <p className="mt-3 text-sm leading-6 text-[#4E3934] sm:mt-4 sm:text-[15px] sm:leading-7">
                      {chapter.body}
                    </p>
                    <blockquote className="mt-4 rounded-xl border-l-2 border-[#D54F62] bg-[#FFF8F4] px-3.5 py-2.5 text-xs leading-relaxed text-[#783C2D] sm:mt-5 sm:rounded-2xl sm:px-4 sm:py-3 sm:text-sm">
                      {chapter.highlight}
                    </blockquote>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Cafe Film & Swipeable Corners */}
      <section className="border-y border-[#EFE1D9] bg-white py-10 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D54F62]">
                <Sparkles className="h-3.5 w-3.5" />
                Step Inside Our Café
              </p>
              <h2 className="mt-1.5 font-serif text-[clamp(1.55rem,3.4vw,2.5rem)] font-semibold leading-tight text-[#4A2B26]">
                A room filled with warm lights, good music, and shared plates
              </h2>
              <p className="mt-3 text-sm leading-6 text-[#5E4842] sm:mt-4 sm:text-base sm:leading-7">
                Cosy booth corners, friendly faces at the counter, and friends catching up over loaded pastas, burgers,
                pizzas, and freshly frosted cakes.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5 sm:mt-6 sm:gap-3">
                <a
                  href={STORE_DIRECTIONS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#4A2B26] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#351d19]"
                >
                  <MapPin className="h-4 w-4 text-[#E6C596]" />
                  Open in Google Maps
                </a>
                <Link
                  href="/menu"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#E5D3CA] bg-[#FFF9F4] px-5 py-2.5 text-sm font-semibold text-[#4A2B26] transition-colors hover:border-[#D54F62] hover:text-[#D54F62]"
                >
                  See What We Serve
                </Link>
              </div>
            </div>

            <PortraitVideoPlayer
              src="/videos/cake-roven-cafe.mp4"
              poster="/images/cafe-experience/cake-roven-location-poster.webp"
              ariaLabel="Cake Roven cafe walkthrough reel"
              footerLabel="Cake Roven Café · Guntur"
            />
          </div>

          {/* Mobile horizontal snap carousel -> Desktop 4-col grid */}
          <div className="mt-7 flex snap-x snap-mandatory gap-3.5 overflow-x-auto pb-2 sm:mt-10 sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0 lg:grid-cols-4">
            {CAFE_CORNERS.map((corner) => (
              <button
                key={corner.title}
                type="button"
                onClick={() =>
                  setLightboxImage({
                    src: corner.image,
                    alt: corner.alt,
                    caption: `${corner.title} — ${corner.caption}`,
                  })
                }
                aria-label={`View ${corner.title}`}
                className="group flex w-[78vw] max-w-[300px] shrink-0 snap-start flex-col overflow-hidden rounded-[1.35rem] border border-[#EFE1D9] bg-[#FFFBF7] text-left transition-all hover:border-[#D54F62]/45 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] sm:w-auto sm:max-w-none sm:rounded-[1.5rem]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F5EAE4]">
                  <Image
                    src={corner.image}
                    alt={corner.alt}
                    fill
                    sizes="(max-width: 640px) 78vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#B34353]">
                    {corner.subtitle}
                  </p>
                  <h3 className="mt-1 font-serif text-base font-semibold text-[#4A2B26] sm:text-lg">{corner.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#6E544C]">{corner.caption}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Four Pillars of the Cafe (2-col compact on phones/tablets -> 4-col desktop) */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D54F62]">Craft &amp; Hospitality</p>
          <h2 className="mt-1.5 font-serif text-[clamp(1.55rem,3.4vw,2.5rem)] font-semibold text-[#4A2B26]">
            Four ways we make you feel at home
          </h2>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-4 sm:mt-9 sm:grid-cols-2 lg:grid-cols-4">
          {FOUR_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="flex flex-col justify-between rounded-[1.5rem] border border-[#EEDFD7] bg-white p-5 shadow-[0_8px_24px_rgba(74,43,38,0.04)] sm:rounded-[1.75rem] sm:p-6"
              >
                <div>
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF1F3] text-[#D54F62]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-3.5 font-serif text-lg font-semibold text-[#4A2B26] sm:text-xl">{pillar.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5E4842]">{pillar.description}</p>
                </div>
                <Link
                  href={pillar.href}
                  className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#B34353] hover:text-[#783C2D]"
                >
                  {pillar.cta}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* Genuine Guest Voices */}
      <section className="border-t border-[#EFE1D9] bg-[#FFF4EE] py-10 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D54F62]">
                Voices From Guntur Guests
              </p>
              <h2 className="mt-1.5 font-serif text-[clamp(1.55rem,3.4vw,2.5rem)] font-semibold text-[#4A2B26]">
                Why people love Cake Roven
              </h2>
            </div>
            <Link
              href="/reviews"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#DEC8BE] bg-white px-4 py-2 text-xs font-semibold text-[#783C2D] hover:border-[#D54F62] hover:text-[#D54F62] sm:px-5 sm:text-sm"
            >
              Visit Wall of Love
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-3 md:overflow-visible md:pb-0">
            {FEATURED_REVIEWS.slice(0, 3).map((review) => (
              <figure
                key={review.id}
                className="flex w-[84vw] max-w-[340px] shrink-0 snap-start flex-col justify-between rounded-[1.5rem] border border-[#EAD6CC] bg-white p-5 shadow-sm md:w-auto md:max-w-none md:rounded-[1.75rem] md:p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#FFF3F5] px-3 py-1 text-[11px] font-semibold text-[#B34353]">
                      {review.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#783C2D]">
                      <Star className="h-3.5 w-3.5 fill-[#D99B26] text-[#D99B26]" />
                      {review.rating}.0
                    </span>
                  </div>
                  <blockquote className="mt-3.5 font-serif text-[15px] leading-relaxed text-[#4A2B26] sm:text-base">
                    “{review.reviewText.split("\n")[0]}”
                  </blockquote>
                </div>
                <figcaption className="mt-4 flex items-center justify-between border-t border-[#F4E8E2] pt-3 text-xs text-[#7A5B52]">
                  <span className="font-semibold text-[#4A2B26]">{review.reviewerName}</span>
                  <span>Google · {review.originalDateLabel}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Closing Cafe Invitation */}
      <section className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 sm:pt-16 lg:px-8">
        <div className="overflow-hidden rounded-[1.75rem] bg-[#241614] p-6 text-[#FFF9F4] sm:rounded-[2.25rem] sm:p-10 lg:p-14">
          <div className="grid items-center gap-7 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E6C596]">
                Serving Memories, Not Just Food
              </p>
              <h2 className="mt-2 font-serif text-[clamp(1.6rem,3.8vw,2.75rem)] font-semibold leading-tight">
                Come share a sweet moment with us in Guntur.
              </h2>
              <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[#E7D8D1] sm:text-base">
                Drop by {STORE_CONFIG.address} between 10:00 AM and 10:00 PM, or order a fresh handcrafted cake online.
              </p>
              <div className="mt-5 grid grid-cols-1 gap-2.5 sm:mt-6 sm:flex sm:flex-wrap sm:gap-3">
                <Link
                  href="/cakes"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#D54F62] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#bf3e51]"
                >
                  Order a Cake Online
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#E6C596]/40 bg-white/[0.06] px-5 py-2.5 text-sm font-semibold text-[#FFF9F4] hover:bg-white/10"
                >
                  <MessageCircle className="h-4 w-4 text-[#E6C596]" />
                  WhatsApp Café
                </a>
                <a
                  href={`tel:${STORE_CONFIG.phone}`}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold text-[#E7D8D1] hover:border-white/35 hover:text-white"
                >
                  <Phone className="h-4 w-4 text-[#E6C596]" />
                  +91 99858 95175
                </a>
              </div>
            </div>

            <div className="space-y-3 rounded-[1.25rem] border border-white/10 bg-white/[0.04] p-4 text-sm sm:rounded-[1.5rem] sm:p-5">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E6C596]" />
                <div>
                  <p className="font-semibold text-white">Café Address</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#D8C5BD]">{STORE_CONFIG.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 border-t border-white/10 pt-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#E6C596]" />
                <div>
                  <p className="font-semibold text-white">Opening Hours</p>
                  <p className="mt-0.5 text-xs text-[#D8C5BD]">Monday – Sunday · 10:00 AM to 10:00 PM</p>
                </div>
              </div>
              <div className="flex items-start gap-3 border-t border-white/10 pt-3">
                <Star className="mt-0.5 h-4 w-4 shrink-0 fill-[#E6C596] text-[#E6C596]" />
                <div>
                  <p className="font-semibold text-white">Verified Guest Rating</p>
                  <a
                    href={GOOGLE_MAPS_SEARCH_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-[#E6C596] underline-offset-4 hover:underline"
                  >
                    {GOOGLE_RATING_SNAPSHOT} stars across {GOOGLE_RATING_COUNT_SNAPSHOT.toLocaleString("en-IN")} Google
                    ratings →
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Accessible Photo Lightbox */}
      {lightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Cake Roven photo preview"
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#1A0F0D]/90 p-3 sm:p-8"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setLightboxImage(null);
          }}
        >
          <button
            ref={closeLightboxRef}
            type="button"
            onClick={() => setLightboxImage(null)}
            aria-label="Close photo"
            className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#2B1B17] shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]"
          >
            <X className="h-5 w-5" />
          </button>
          <figure className="relative w-full max-w-4xl overflow-hidden rounded-2xl bg-[#241614] shadow-2xl sm:rounded-3xl">
            <div className="relative aspect-[16/10] w-full">
              <Image
                src={lightboxImage.src}
                alt={lightboxImage.alt}
                fill
                sizes="92vw"
                className="object-contain"
                priority
              />
            </div>
            {lightboxImage.caption && (
              <figcaption className="border-t border-white/10 bg-[#241614] px-4 py-3 text-center text-xs text-[#E7D8D1] sm:px-5 sm:text-sm">
                {lightboxImage.caption}
              </figcaption>
            )}
          </figure>
        </div>
      )}
    </main>
  );
}
