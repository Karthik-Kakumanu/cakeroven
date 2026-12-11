"use client";

import { useState } from "react";
import { ArrowDown, ArrowRight, Check, Crown, Play, ShoppingBag, Sparkles } from "lucide-react";
import { STORE_CONFIG } from "@/store/store-config";
import { useCartStore } from "@/store/cart-store";
import type { CustomizationOption, MenuItem } from "@/types/cafe";

interface FlavourOption {
  id: string;
  name: string;
  subtitle: string;
  price1Kg: number;
  bodyTop: string;
  bodyBottom: string;
  drip: string;
  accent: string;
  cream: string;
}

const FLAVOURS: FlavourOption[] = [
  {
    id: "belgian-truffle",
    name: "Belgian Truffle",
    subtitle: "Rich dark cocoa ganache",
    price1Kg: 1300,
    bodyTop: "#4b281e",
    bodyBottom: "#2b140e",
    drip: "#1e0c07",
    accent: "#e2b872",
    cream: "#6e3d2d",
  },
  {
    id: "rose-velvet",
    name: "Red Velvet",
    subtitle: "Velvet sponge & cream",
    price1Kg: 1300,
    bodyTop: "#b83c52",
    bodyBottom: "#872336",
    drip: "#fff6f2",
    accent: "#f4b9c4",
    cream: "#ffeef2",
  },
  {
    id: "rasmalai",
    name: "Rasmalai Saffron",
    subtitle: "Cardamom, saffron & pistachio",
    price1Kg: 1800,
    bodyTop: "#f4d799",
    bodyBottom: "#dfb465",
    drip: "#fffaf0",
    accent: "#88a665",
    cream: "#fff4d9",
  },
  {
    id: "vanilla-gold",
    name: "Vanilla & Caramel",
    subtitle: "Classic ivory fresh cream",
    price1Kg: 1000,
    bodyTop: "#fff5e8",
    bodyBottom: "#f1dcc4",
    drip: "#d49a53",
    accent: "#c98b3f",
    cream: "#ffffff",
  },
  {
    id: "blueberry",
    name: "Blueberry Cream",
    subtitle: "Berry compote & whipped cream",
    price1Kg: 1000,
    bodyTop: "#9a76a8",
    bodyBottom: "#735185",
    drip: "#f8f0fc",
    accent: "#e4c4f0",
    cream: "#f3e5f8",
  },
];

const TIERS = [
  { id: 1 as const, label: "1 Tier", weightNote: "1 kg Classic", isCustomOnly: false },
  { id: 2 as const, label: "2 Tiers", weightNote: "2 kg+ Custom", isCustomOnly: true },
  { id: 3 as const, label: "3 Tiers", weightNote: "4 kg+ Grand", isCustomOnly: true },
];

interface InteractiveCakeHeroProps {
  photoCount: number;
  videoCount: number;
  onWatchFilms: () => void;
}

export function InteractiveCakeHero({
  photoCount,
  videoCount,
  onWatchFilms,
}: InteractiveCakeHeroProps) {
  const [selectedFlavour, setSelectedFlavour] = useState<FlavourOption>(FLAVOURS[0]);
  const [tierCount, setTierCount] = useState<1 | 2 | 3>(2);
  const [cakeMessage, setCakeMessage] = useState("Happy Celebration");
  const [addedFeedback, setAddedFeedback] = useState(false);

  const addItem = useCartStore((state) => state.addItem);
  const setCartDrawerOpen = useCartStore((state) => state.setCartDrawerOpen);

  const activeTier = TIERS.find((t) => t.id === tierCount) ?? TIERS[1];
  const cleanMessage = cakeMessage.trim() || "Happy Celebration";

  const handleOrder1Kg = () => {
    const slug = selectedFlavour.id;
    const sizeOption: CustomizationOption = {
      id: `${slug}-full`,
      name: "1 kg",
      price: selectedFlavour.price1Kg,
      priceIsAbsolute: true,
    };
    const menuItem: MenuItem = {
      id: `cake-${slug}`,
      name: `${selectedFlavour.name} Cake`,
      slug,
      description: `${selectedFlavour.subtitle} · Freshly finished Cake Roven celebration cake.`,
      price: selectedFlavour.price1Kg,
      categoryId: "pastries",
      dietary: null,
      image: "/images/menu-generated/pastries.webp",
      isAvailable: true,
    };
    addItem(menuItem, 1, sizeOption, [], cleanMessage ? `Message on cake: ${cleanMessage}` : "");
    setAddedFeedback(true);
    setCartDrawerOpen(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  const whatsappEnquiryUrl = `https://wa.me/${STORE_CONFIG.phone.replace("+", "")}?text=${encodeURIComponent(
    `Hello Cake Roven! I would like to enquire about a ${activeTier.label} (${activeTier.weightNote}) ${selectedFlavour.name} cake with the message "${cleanMessage}".`
  )}`;

  return (
    <section
      aria-labelledby="cake-world-hero-title"
      className="relative isolate overflow-hidden border-b border-[#ecd8ce] bg-[#fffaf5] pb-12 pt-6 sm:pb-16 sm:pt-10 lg:pb-20 lg:pt-12"
      style={{
        backgroundImage:
          "radial-gradient(ellipse 65% 55% at 85% 20%, rgba(200, 155, 84, 0.14), transparent 62%), radial-gradient(ellipse 55% 50% at 15% 85%, rgba(213, 79, 98, 0.10), transparent 60%), linear-gradient(155deg, #fffdf9 0%, #fcf2ec 54%, #f7e6df 100%)",
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 -top-28 h-[380px] w-[380px] rounded-full border border-[#c89b54]/20 sm:h-[580px] sm:w-[580px]"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Left: Royal Editorial Copy & Direct Navigation */}
        <div className="text-center lg:col-span-6 lg:text-left">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#d6b172]/55 bg-white/90 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[.22em] text-[#8a5d24] shadow-[0_6px_20px_-10px_rgba(184,136,68,0.35)]">
            <Crown aria-hidden="true" className="h-3.5 w-3.5 text-[#c08c3c]" />
            Cake Roven Cake Studio · Guntur
          </span>

          <h1
            id="cake-world-hero-title"
            className="mt-4 font-serif text-[clamp(2.25rem,5vw,4.35rem)] font-medium leading-[0.98] tracking-[-.03em] text-[#2c1611]"
          >
            Sculpt Your{" "}
            <span className="italic text-[#D54F62]">Celebration</span>{" "}
            <span className="mt-1 block text-[0.74em] font-normal text-[#6f4439]">
              Tier by Tier, Flavour by Flavour.
            </span>
          </h1>

          <div className="mx-auto mt-5 flex max-w-[180px] items-center gap-2 lg:mx-0" aria-hidden="true">
            <span className="h-px flex-1 bg-gradient-to-r from-[#c89b54] to-transparent" />
            <span className="h-1.5 w-1.5 rotate-45 bg-[#D54F62]" />
            <span className="h-px flex-1 bg-gradient-to-l from-[#c89b54] to-transparent" />
          </div>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-[#684c44] sm:text-base sm:leading-7 lg:mx-0">
            Try our interactive cake previewer to pick your tiers, frosting palette, and celebration
            inscription — or browse {photoCount} real handcrafted cakes and {videoCount} cake films below.
          </p>

          <div className="mt-6 flex flex-col items-stretch justify-center gap-2.5 sm:flex-row sm:flex-wrap lg:justify-start">
            <a
              href="#cake-wall"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#2c1611] px-6 text-xs font-bold uppercase tracking-wider text-[#fffaf4] shadow-[0_14px_28px_-14px_rgba(44,22,17,0.65)] transition hover:bg-[#47241c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]"
            >
              Browse {photoCount} Cake Photos
              <ArrowDown aria-hidden="true" className="h-4 w-4 text-[#e8c589]" />
            </a>
            <button
              type="button"
              onClick={onWatchFilms}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#D54F62]/40 bg-white/90 px-5 text-xs font-semibold text-[#9c3245] shadow-sm transition hover:border-[#D54F62] hover:bg-[#FFF3F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]"
            >
              <Play aria-hidden="true" className="h-3.5 w-3.5 fill-current text-[#D54F62]" />
              Watch Cake Films
            </button>
            <a
              href="#cake-menu"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#d6b172]/50 bg-white/70 px-5 text-xs font-semibold text-[#6d453a] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c89b54]"
            >
              Full Flavour Menu
            </a>
          </div>

          <dl className="mx-auto mt-7 grid max-w-md grid-cols-3 divide-x divide-[#e4cfc5] rounded-2xl border border-[#e6d1c6] bg-white/80 py-3.5 text-center shadow-[0_14px_34px_-24px_rgba(74,35,28,0.28)] lg:mx-0">
            <div className="px-2">
              <dt className="text-[9px] font-semibold uppercase tracking-wider text-[#8e6d63]">Real Cakes</dt>
              <dd className="mt-0.5 font-serif text-lg font-semibold text-[#783C2D] sm:text-xl">{photoCount}</dd>
            </div>
            <div className="px-2">
              <dt className="text-[9px] font-semibold uppercase tracking-wider text-[#8e6d63]">Cake Films</dt>
              <dd className="mt-0.5 font-serif text-lg font-semibold text-[#783C2D] sm:text-xl">{videoCount}</dd>
            </div>
            <div className="px-2">
              <dt className="text-[9px] font-semibold uppercase tracking-wider text-[#8e6d63]">Custom Tiers</dt>
              <dd className="mt-0.5 font-serif text-lg font-semibold text-[#783C2D] sm:text-xl">2 kg+</dd>
            </div>
          </dl>
        </div>

        {/* Right: Interactive Live Cake Sculptor Studio (Zero Scrolling Images) */}
        <div className="min-w-0 lg:col-span-6">
          <div className="rounded-[2rem] border border-[#e4ccb9] bg-white/90 p-4 shadow-[0_30px_80px_-38px_rgba(74,35,28,0.34)] sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f0e3da] pb-3.5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#b4475a]">
                  Interactive Cake Studio
                </p>
                <h2 className="font-serif text-lg font-semibold text-[#2c1611] sm:text-xl">
                  {selectedFlavour.name} · {activeTier.label}
                </h2>
              </div>
              <span className="rounded-full border border-[#d6b172]/45 bg-[#fff9ef] px-3 py-1 text-[11px] font-bold text-[#783C2D]">
                {activeTier.isCustomOnly
                  ? `${activeTier.weightNote} · Quote`
                  : `1 kg · ₹${selectedFlavour.price1Kg.toLocaleString("en-IN")}`}
              </span>
            </div>

            {/* Sculpted Multi-Tier Cake Canvas */}
            <div className="relative mt-4 flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-[#efe2d8] bg-gradient-to-b from-[#fffaf5] via-[#fdf3ec] to-[#f6e4dc] px-4 py-6 sm:py-7">
              <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#e4cfc5] bg-white/90 px-3 py-1 text-[10px] font-semibold text-[#783C2D]">
                <Sparkles aria-hidden="true" className="h-3 w-3 text-[#D54F62]" />
                {selectedFlavour.subtitle}
              </span>

              <svg
                viewBox="0 0 320 230"
                className="h-[190px] w-full max-w-[300px] drop-shadow-[0_18px_24px_rgba(64,32,22,0.18)] sm:h-[220px]"
                role="img"
                aria-label={`${activeTier.label} ${selectedFlavour.name} cake preview`}
              >
                <defs>
                  <linearGradient id="cakePedestalGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#d8b477" />
                    <stop offset="50%" stopColor="#f7e3b8" />
                    <stop offset="100%" stopColor="#c4944c" />
                  </linearGradient>
                  <linearGradient id="cakeBodyGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor={selectedFlavour.bodyTop} />
                    <stop offset="100%" stopColor={selectedFlavour.bodyBottom} />
                  </linearGradient>
                </defs>

                {/* Pedestal Stand */}
                <ellipse cx="160" cy="212" rx="74" ry="8" fill="url(#cakePedestalGrad)" opacity="0.85" />
                <rect x="148" y="190" width="24" height="22" rx="4" fill="url(#cakePedestalGrad)" />
                <ellipse cx="160" cy="190" rx="118" ry="11" fill="url(#cakePedestalGrad)" />
                <ellipse cx="160" cy="188" rx="112" ry="8" fill="#fffaf3" opacity="0.7" />

                {/* Bottom Tier (always shown) */}
                <g className="transition-all duration-300">
                  <rect x="64" y="132" width="192" height="54" rx="12" fill="url(#cakeBodyGrad)" />
                  <ellipse cx="160" cy="132" rx="96" ry="12" fill={selectedFlavour.cream} />
                  <path
                    d="M66 134 Q82 152 96 136 Q112 156 128 136 Q144 150 160 136 Q178 156 194 136 Q210 152 226 136 Q240 150 254 134"
                    fill={selectedFlavour.drip}
                    opacity="0.92"
                  />
                  <rect x="64" y="178" width="192" height="6" rx="3" fill={selectedFlavour.accent} opacity="0.85" />
                </g>

                {/* Middle Tier (2 or 3 tiers) */}
                {tierCount >= 2 && (
                  <g className="transition-all duration-300">
                    <rect x="90" y="84" width="140" height="46" rx="11" fill="url(#cakeBodyGrad)" />
                    <ellipse cx="160" cy="84" rx="70" ry="10" fill={selectedFlavour.cream} />
                    <path
                      d="M92 86 Q106 102 120 88 Q134 106 148 88 Q162 102 176 88 Q192 104 206 88 Q218 98 228 86"
                      fill={selectedFlavour.drip}
                      opacity="0.92"
                    />
                    <rect x="90" y="124" width="140" height="5" rx="2.5" fill={selectedFlavour.accent} opacity="0.9" />
                  </g>
                )}

                {/* Top Tier (3 tiers) */}
                {tierCount === 3 && (
                  <g className="transition-all duration-300">
                    <rect x="116" y="42" width="88" height="40" rx="10" fill="url(#cakeBodyGrad)" />
                    <ellipse cx="160" cy="42" rx="44" ry="8" fill={selectedFlavour.cream} />
                    <path
                      d="M118 44 Q130 57 142 46 Q154 59 166 46 Q178 57 190 46 Q198 52 202 44"
                      fill={selectedFlavour.drip}
                      opacity="0.92"
                    />
                    <rect x="116" y="76" width="88" height="4.5" rx="2.2" fill={selectedFlavour.accent} opacity="0.95" />
                  </g>
                )}

                {/* Crown / Celebration Topper */}
                <g transform={`translate(160, ${tierCount === 3 ? 28 : tierCount === 2 ? 70 : 118})`}>
                  <circle cx="-14" cy="6" r="6" fill={selectedFlavour.accent} />
                  <circle cx="0" cy="0" r="8" fill="#D54F62" />
                  <circle cx="14" cy="6" r="6" fill={selectedFlavour.accent} />
                  <line x1="0" y1="8" x2="0" y2="18" stroke="#c89b54" strokeWidth="2.5" />
                </g>
              </svg>

              {/* Live Inscription Ribbon */}
              <div className="mt-1 max-w-full rounded-full border border-[#d6b172]/50 bg-white/95 px-4 py-1.5 text-center shadow-sm">
                <p className="truncate font-serif text-sm italic text-[#783C2D]">
                  &ldquo;{cleanMessage}&rdquo;
                </p>
              </div>
            </div>

            {/* Interactive Controls */}
            <div className="mt-4 space-y-3.5">
              {/* Tier Picker */}
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-[.16em] text-[#8a6d63]">
                  1. Choose Structure
                </span>
                <div className="mt-1.5 grid grid-cols-3 gap-2">
                  {TIERS.map((tier) => {
                    const active = tier.id === tierCount;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => setTierCount(tier.id)}
                        aria-pressed={active}
                        className={`min-h-11 rounded-xl border px-2 py-1.5 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] ${
                          active
                            ? "border-[#2c1611] bg-[#2c1611] text-white shadow-sm"
                            : "border-[#e6d5cb] bg-[#fffaf6] text-[#56382f] hover:border-[#D54F62]/50"
                        }`}
                      >
                        <span className="block text-xs font-bold">{tier.label}</span>
                        <span className={`block text-[9px] ${active ? "text-[#e8c589]" : "text-[#8e6d63]"}`}>
                          {tier.weightNote}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Flavour Swatches */}
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-[.16em] text-[#8a6d63]">
                  2. Frosting &amp; Flavour
                </span>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {FLAVOURS.map((flavour) => {
                    const active = flavour.id === selectedFlavour.id;
                    return (
                      <button
                        key={flavour.id}
                        type="button"
                        onClick={() => setSelectedFlavour(flavour)}
                        aria-pressed={active}
                        className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] ${
                          active
                            ? "border-[#D54F62] bg-[#FFF3F5] text-[#9c3245] ring-1 ring-[#D54F62]/25"
                            : "border-[#e6d5cb] bg-white text-[#5c3e35] hover:border-[#c89b54]"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                          style={{ backgroundColor: flavour.bodyTop }}
                        />
                        <span>{flavour.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Celebration Inscription */}
              <div>
                <label htmlFor="cake-hero-inscription" className="block text-[10px] font-bold uppercase tracking-[.16em] text-[#8a6d63]">
                  3. Cake Message (Optional)
                </label>
                <input
                  id="cake-hero-inscription"
                  type="text"
                  maxLength={36}
                  value={cakeMessage}
                  onChange={(e) => setCakeMessage(e.target.value)}
                  placeholder="e.g. Happy Birthday Ananya"
                  className="mt-1.5 h-11 w-full rounded-xl border border-[#e6d5cb] bg-[#fffcf9] px-3.5 text-sm text-[#2c1611] outline-none transition focus:border-[#D54F62] focus:ring-2 focus:ring-[#D54F62]/20"
                />
              </div>

              {/* Action Bar */}
              <div className="pt-1">
                {activeTier.isCustomOnly ? (
                  <a
                    href={whatsappEnquiryUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#D54F62] to-[#b93c52] px-5 text-xs font-bold uppercase tracking-wider text-white shadow-[0_12px_26px_-12px_rgba(213,79,98,0.85)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]"
                  >
                    Request Quote on WhatsApp ({activeTier.weightNote})
                    <ArrowRight className="h-4 w-4" />
                  </a>
                ) : (
                  <div className="grid gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={handleOrder1Kg}
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#D54F62] px-4 text-xs font-bold text-white shadow-[0_12px_24px_-12px_rgba(213,79,98,0.85)] transition hover:bg-[#be4054] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]"
                    >
                      {addedFeedback ? (
                        <>
                          <Check className="h-4 w-4" /> Added 1 kg to Basket
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="h-4 w-4" /> Add 1 kg · ₹{selectedFlavour.price1Kg.toLocaleString("en-IN")}
                        </>
                      )}
                    </button>
                    <a
                      href={whatsappEnquiryUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-2xl border border-[#d6b172] bg-[#fffaf3] px-4 text-xs font-semibold text-[#783C2D] transition hover:bg-[#fef1de] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c89b54]"
                    >
                      Customise on WhatsApp <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
