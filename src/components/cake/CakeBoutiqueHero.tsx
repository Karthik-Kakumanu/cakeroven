"use client";

import { useState } from "react";
import { ArrowDown, ArrowRight, Check, Crown, Play, Layers, Users } from "lucide-react";
import { formatINR } from "@/lib/utils";
import {
  BOUTIQUE_CAKES,
  getCakeWeightOptions,
  type BoutiqueCakeProduct,
  type CakeWeightValue,
} from "./cake-boutique-data";

interface CakeBoutiqueHeroProps {
  photoCount: number;
  videoCount: number;
  onSelectCake: (cake: BoutiqueCakeProduct, weight?: CakeWeightValue) => void;
  onWatchFilms: () => void;
}

const HERO_WEIGHT_TABS: { value: CakeWeightValue; label: string; guests: string; tierStyle: string }[] = [
  { value: 0.5, label: "½ kg", guests: "4–5 guests", tierStyle: "Intimate Single Layer" },
  { value: 1, label: "1 kg", guests: "8–10 guests", tierStyle: "Classic Single Tier" },
  { value: 1.5, label: "1.5 kg", guests: "12–15 guests", tierStyle: "Tall Double Layer" },
  { value: 2, label: "2 kg", guests: "18–22 guests", tierStyle: "Grand Statement / Two-Tier" },
  { value: 3, label: "3 kg", guests: "28–35 guests", tierStyle: "Two-Tier Celebration" },
  { value: 5, label: "5 kg", guests: "45–55+ guests", tierStyle: "Grand Multi-Tier Centerpiece" },
];

const FEATURED_HERO_FLAVOURS = ["belgium-chocolate", "rasmalai", "red-velvet", "choco-truffle"]
  .map((slug) => BOUTIQUE_CAKES.find((c) => c.slug === slug))
  .filter((c): c is BoutiqueCakeProduct => Boolean(c));

export function CakeBoutiqueHero({
  photoCount,
  videoCount,
  onSelectCake,
  onWatchFilms,
}: CakeBoutiqueHeroProps) {
  const [selectedSlug, setSelectedSlug] = useState(FEATURED_HERO_FLAVOURS[0]?.slug ?? "belgium-chocolate");
  const [previewWeight, setPreviewWeight] = useState<CakeWeightValue>(1);
  const [activeStudioTab, setActiveStudioTab] = useState<"planner" | "craft">("planner");

  const activeCake =
    FEATURED_HERO_FLAVOURS.find((c) => c.slug === selectedSlug) ?? BOUTIQUE_CAKES[0];

  const weightMeta =
    HERO_WEIGHT_TABS.find((w) => w.value === previewWeight) ?? HERO_WEIGHT_TABS[1];
  const validOptions = getCakeWeightOptions(activeCake);
  const effectiveWeight: CakeWeightValue =
    previewWeight === 0.5 && activeCake.halfPrice == null ? 1 : previewWeight;
  const activeOption =
    validOptions.find((o) => o.weightKg === effectiveWeight) ?? validOptions[0];

  return (
    <section
      aria-labelledby="cake-boutique-hero-title"
      className="relative isolate overflow-hidden border-b border-[#341E17] bg-[#160C09] pb-10 pt-5 text-[#FFFDF9] sm:pb-14 sm:pt-9 lg:pb-16 lg:pt-11"
      style={{
        backgroundImage:
          "radial-gradient(ellipse 60% 55% at 84% 24%, rgba(228, 195, 135, 0.14), transparent 64%), radial-gradient(ellipse 46% 44% at 10% 85%, rgba(200, 67, 89, 0.14), transparent 60%), linear-gradient(155deg, #1E100C 0%, #150B08 58%, #0E0605 100%)",
      }}
    >
      {/* Subtle Architectural Gold Hairline Rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-[340px] w-[340px] rounded-full border border-[#E4C387]/15 sm:h-[520px] sm:w-[520px]"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* Left: Couture Editorial Headline & Conversion CTAs */}
        <div className="text-center lg:col-span-6 lg:text-left">
          <div className="inline-flex items-center justify-center gap-2 rounded-full border border-[#E4C387]/30 bg-white/[0.04] px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-[#E4C387] lg:justify-start">
            <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D54F62]" />
            <span>Cake Roven · Brindavan Gardens, Guntur</span>
          </div>

          <h1
            id="cake-boutique-hero-title"
            className="mt-4 font-serif text-[clamp(2.15rem,5vw,4.45rem)] font-medium leading-[1.01] tracking-[-0.028em] text-[#FFFDF9]"
          >
            Every Celebration Deserves a{" "}
            <span className="italic text-[#E4C387]">Masterpiece.</span>
          </h1>

          <p className="mx-auto mt-3.5 max-w-xl text-sm leading-6 text-[#D8C3B8] sm:text-base sm:leading-7 lg:mx-0">
            Discover handcrafted celebration cakes baked fresh to order in Guntur — order from
            Standard cakes in ½ kg and 1 kg sizes can be ordered online; 2 kg+ cakes, tiered cakes, and custom designs are quoted by our bakery. Please enquire in advance so we can confirm your date.
          </p>

          {/* Primary & Secondary Conversion CTAs */}
          <div className="mt-6 flex flex-col items-stretch justify-center gap-2.5 sm:flex-row sm:flex-wrap lg:justify-start">
            <a
              href="#cake-catalog"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#C84359] px-7 text-xs font-bold uppercase tracking-[0.14em] text-white shadow-[0_14px_30px_-14px_rgba(200,67,89,0.7)] transition-colors hover:bg-[#AD3448] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E4C387]"
            >
              Order a Cake
              <ArrowDown aria-hidden="true" className="h-4 w-4 text-[#FFE8B6]" />
            </a>
            <a
              href="#custom-studio"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#E4C387]/50 bg-white/[0.05] px-6 text-xs font-semibold uppercase tracking-[0.12em] text-[#F9EBE2] transition-colors hover:border-[#E4C387] hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E4C387]"
            >
              Request a Custom Design
              <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 text-[#E4C387]" />
            </a>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-[#CDB6AA] lg:justify-start">
            <button
              type="button"
              onClick={onWatchFilms}
              className="inline-flex min-h-10 items-center gap-2 font-semibold text-[#F4BBC4] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E4C387]"
            >
              <span className="grid h-7 w-7 place-items-center rounded-full border border-[#C84359]/60 bg-[#C84359]/20 text-[#F4BBC4]">
                <Play aria-hidden="true" className="ml-0.5 h-3 w-3 fill-current" />
              </span>
              Watch {videoCount} Cake Films
            </button>
            <span aria-hidden="true" className="hidden h-3 w-px bg-white/20 sm:inline-block" />
            <a
              href="#custom-studio"
              className="inline-flex min-h-10 items-center font-semibold text-[#E4C387] underline underline-offset-4 transition-colors hover:text-white"
            >
              Custom Cake Enquiry
            </a>
            <span aria-hidden="true" className="hidden h-3 w-px bg-white/20 sm:inline-block" />
            <span className="text-[11px] font-medium">
              {BOUTIQUE_CAKES.length} Flavours · {photoCount} Real Craft Designs
            </span>
          </div>

          <div
            className="mx-auto mt-5 flex max-w-xl flex-wrap items-center justify-center gap-2 text-[10px] font-semibold text-[#E9D8CE] lg:mx-0 lg:justify-start"
            aria-label="Cake ordering benefits"
          >
            <span className="rounded-full border border-[#E4C387]/25 bg-[#E4C387]/10 px-3 py-1.5 text-[#F2D69F]">
              Freshly baked to order
            </span>
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5">
              Guntur delivery
            </span>
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5">
              ½ kg – 5 kg sizes
            </span>
          </div>
        </div>

        {/* Right: Pure Typographic Interactive Celebration Concierge & Tier Matrix (Zero Images) */}
        <div className="min-w-0 lg:col-span-6">
          <div className="mx-auto max-w-xl rounded-[2rem] border border-[#E4C387]/25 bg-gradient-to-br from-[#271510] via-[#1C0F0B] to-[#130906] p-5 shadow-[0_34px_90px_-34px_rgba(0,0,0,0.9)] sm:p-6">
            {/* Concierge Header + Mode Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#E4C387]">
                  <Crown aria-hidden="true" className="h-3.5 w-3.5" />
                  Live Celebration Planner
                </p>
                <h2 className="mt-1 font-serif text-xl font-medium text-[#FFFDF9] sm:text-2xl">
                  Portion, Price &amp; Craftsmanship
                </h2>
              </div>

              <div
                role="tablist"
                aria-label="Celebration planner mode"
                className="inline-flex rounded-full border border-white/15 bg-black/30 p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeStudioTab === "planner"}
                  onClick={() => setActiveStudioTab("planner")}
                  className={`min-h-8 rounded-full px-3 text-[11px] font-semibold transition-colors ${
                    activeStudioTab === "planner"
                      ? "bg-[#E4C387] text-[#160C09]"
                      : "text-[#DFCCC1] hover:text-white"
                  }`}
                >
                  Size &amp; Price
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeStudioTab === "craft"}
                  onClick={() => setActiveStudioTab("craft")}
                  className={`min-h-8 rounded-full px-3 text-[11px] font-semibold transition-colors ${
                    activeStudioTab === "craft"
                      ? "bg-[#E4C387] text-[#160C09]"
                      : "text-[#DFCCC1] hover:text-white"
                  }`}
                >
                  Craft Details
                </button>
              </div>
            </div>

            {activeStudioTab === "planner" ? (
              <div className="mt-4 space-y-4">
                {/* Flavour Pill Row */}
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#CDB5A7]">
                    1. Pick Signature Flavour
                  </span>
                  <div className="mt-2 grid grid-cols-2 gap-1.5">
                    {FEATURED_HERO_FLAVOURS.map((flavour) => {
                      const active = flavour.slug === activeCake.slug;
                      return (
                        <button
                          key={flavour.id}
                          type="button"
                          onClick={() => setSelectedSlug(flavour.slug)}
                          aria-pressed={active}
                          className={`min-h-10 rounded-xl border px-3 py-1.5 text-left transition-colors ${
                            active
                              ? "border-[#E4C387] bg-[#E4C387]/15 text-[#FFFDF9]"
                              : "border-white/10 bg-white/[0.03] text-[#D7C2B7] hover:border-white/25"
                          }`}
                        >
                          <span className="block truncate text-xs font-bold">{flavour.name}</span>
                          <span className="block text-[10px] text-[#E4C387]">
                            {flavour.halfPrice != null
                              ? `½ kg ${formatINR(flavour.halfPrice)}`
                              : `1 kg ${formatINR(flavour.fullPrice)}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Weight Matrix up to 5 kg */}
                <div>
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.16em]">
                    <span className="text-[#CDB5A7]">2. Plan Weight</span>
                    <span className="text-[#E4C387]">½–1 kg online · 2 kg+ by quote</span>
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                    {HERO_WEIGHT_TABS.map((wt) => {
                      const unavailable = wt.value === 0.5 && activeCake.halfPrice == null;
                      const active = !unavailable && effectiveWeight === wt.value;
                      return (
                        <button
                          key={wt.value}
                          type="button"
                          disabled={unavailable}
                          onClick={() => setPreviewWeight(wt.value)}
                          aria-pressed={active}
                          className={`min-h-10 rounded-xl border px-1.5 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-30 ${
                            active
                              ? "border-[#E4C387] bg-[#E4C387] text-[#160C09]"
                              : "border-white/15 bg-white/[0.04] text-[#EBDBD2] hover:border-[#E4C387]/60"
                          }`}
                        >
                          {wt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Live Guest & Price Callout */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E4C387]/25 bg-black/35 p-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#E4C387]">
                      <Users aria-hidden="true" className="h-3.5 w-3.5" />
                      <span>Recommended for {activeOption.guests}</span>
                    </div>
                    <p className="mt-1 font-serif text-lg font-medium text-white">
                      {activeCake.name} · {activeOption.label}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="block text-[9px] font-bold uppercase tracking-[0.16em] text-[#CDB5A7]">
                      Base Price
                    </span>
                    <span className="font-serif text-2xl font-semibold text-[#E4C387]">
                      {formatINR(activeOption.price)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectCake(activeCake, effectiveWeight)}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#C84359] px-5 text-xs font-bold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#AD3448] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E4C387]"
                >
                  <Layers aria-hidden="true" className="h-4 w-4 text-[#FFE8B6]" />
                  {effectiveWeight > 1 ? `Request ${activeCake.name} (${activeOption.label})` : `Order ${activeCake.name} (${activeOption.label})`}
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {[
                  {
                    step: "01",
                    title: "Flexible Sizes from ½ kg to 5 kg",
                    desc: "Choose the ideal cake size for intimate dinners or large parties — and order multiple sizes or flavours together in one checkout.",
                  },
                  {
                    step: "02",
                    title: "Standard & 100% Eggless Sponges",
                    desc: "Every flavour is freshly baked to order at Brindavan Gardens, with dedicated Eggless preparation (+₹200/kg) selectable in Quick View.",
                  },
                  {
                    step: "03",
                    title: "Custom Designs? Contact Our Bakery",
                    desc: "For themed, sculpted, or bespoke multi-tier celebrations, message us on WhatsApp or call +91 99858 95175 to plan your design.",
                  },
                ].map((item) => (
                  <div
                    key={item.step}
                    className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-serif text-xs font-bold tracking-widest text-[#E4C387]">
                        {item.step}
                      </span>
                      <h3 className="font-serif text-base font-medium text-white">{item.title}</h3>
                    </div>
                    <p className="mt-1.5 text-xs leading-5 text-[#D2BDB2]">{item.desc}</p>
                  </div>
                ))}

                <div className="flex items-center gap-2 pt-1 text-[11px] text-[#E4C387]">
                  <Check aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>36 real cake flavours + 26 cake films ready to browse below</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
