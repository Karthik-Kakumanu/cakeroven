"use client";

import React, { useState } from "react";
import Image from "next/image";
import { PremiumIcon, PremiumIconName } from "@/components/common/PremiumIcon";
import { formatINR } from "@/lib/utils";
import {
  Sparkles,
  Cake,
  Palette,
  Heart,
  Award,
  Check,
  MessageCircle,
  Send,
  RotateCcw,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

interface ColorTheme {
  id: string;
  name: string;
  bgClass: string;
  accentClass: string;
  textColor: string;
}

const COLOR_THEMES: ColorTheme[] = [
  { id: "ivory_gold", name: "Ivory & 24k Gold", bgClass: "from-[#FBF8F2] to-[#F3ECE1]", accentClass: "border-[#D4AF37]", textColor: "#9A7B4F" },
  { id: "blush_rose", name: "Blush Rose Pink", bgClass: "from-[#FFF0F4] to-[#FCE4EC]", accentClass: "border-[#e73966]", textColor: "#c2185b" },
  { id: "choco_truffle", name: "Belgian Dark Velvet", bgClass: "from-[#2B1D14] to-[#1A0F08]", accentClass: "border-amber-600", textColor: "#D4AF37" },
  { id: "lavender_dream", name: "Lavender Elegance", bgClass: "from-[#F3E5F5] to-[#E1BEE7]", accentClass: "border-[#8e24aa]", textColor: "#6a1b9a" },
  { id: "ocean_teal", name: "Ocean Breeze", bgClass: "from-[#E0F7FA] to-[#B2EBF2]", accentClass: "border-[#00838f]", textColor: "#006064" },
];

const SHAPES = [
  { id: "single_tier", name: "Classic Single Tier (1 kg)", minPrice: 950, factor: 1, desc: "Perfect for 6–8 guests", icon: "cake" },
  { id: "heart", name: "Romantic Heart Shape (1.5 kg)", minPrice: 1200, factor: 1.25, desc: "Anniversaries & Valentine", icon: "cake" },
  { id: "two_tier", name: "Grand 2-Tier Celebration (2.5 kg)", minPrice: 2800, factor: 2.2, desc: "Engagements & Milestones", icon: "celebration" },
  { id: "three_tier", name: "Royal 3-Tier Wedding (4.5 kg)", minPrice: 5500, factor: 4.2, desc: "Luxury Weddings & Galas", icon: "cake" },
  { id: "bento", name: "Korean Bento Box (400g)", minPrice: 499, factor: 0.5, desc: "Personal Cute Cake", icon: "food" },
  { id: "pinata", name: "Hammer Pinata Shell (1.2 kg)", minPrice: 1350, factor: 1.3, desc: "Surprise Breakable Dome", icon: "celebration" },
];

const FLAVORS = [
  { id: "belgian_truffle", name: "Belgian Dark Truffle Ganache", addon: 0, tag: "Chef's #1 Bestseller" },
  { id: "red_velvet", name: "Red Velvet Cream Cheese", addon: 100, tag: "Rich Philadelphia Cheese" },
  { id: "rasmalai", name: "Royal Rasmalai & Pistachio Saffron", addon: 150, tag: "Guntur Festive Favorite" },
  { id: "ferrero", name: "Ferrero Rocher Hazelnut Nutella", addon: 200, tag: "Crunchy Hazelnut Praline" },
  { id: "lotus_biscoff", name: "Lotus Biscoff Speculoos Caramel", addon: 150, tag: "Trending Caramel Cookie" },
  { id: "fresh_fruit", name: "Exotic Fresh Fruit Gateau", addon: 100, tag: "Light Whipped Vanilla Cream" },
];

const TOPPERS = [
  { id: "gold_hbd", name: "Golden Acrylic 'Happy Birthday' Topper", price: 80 },
  { id: "macarons", name: "French Assorted Macarons Topping (3 Pcs)", price: 150 },
  { id: "gold_leaf", name: "24k Edible Gold Leaf Foliage", price: 120 },
  { id: "flowers", name: "Fresh Baby's Breath & Rose Petals", price: 100 },
  { id: "hammer", name: "Custom Wooden Smash Hammer", price: 70 },
  { id: "crown", name: "Mini Sparkling Prince/Princess Tiara", price: 150 },
];

export function LiveCakeCustomizer() {
  const [selectedShape, setSelectedShape] = useState(SHAPES[0]);
  const [selectedColor, setSelectedColor] = useState(COLOR_THEMES[0]);
  const [selectedFlavor, setSelectedFlavor] = useState(FLAVORS[0]);
  const [selectedToppers, setSelectedToppers] = useState<string[]>(["gold_hbd"]);
  const [cakeMessage, setCakeMessage] = useState("Happy Celebration Karthik!");
  const [isEggless, setIsEggless] = useState(true);
  const [customerPhone, setCustomerPhone] = useState("+91 91773 38227");
  const [showConfirmed, setShowConfirmed] = useState(false);

  // Compute calculated live price
  const basePrice = selectedShape.minPrice;
  const flavorAddon = selectedFlavor.addon;
  const egglessAddon = isEggless ? 50 : 0;
  const toppersTotal = selectedToppers.reduce((acc, tid) => {
    const found = TOPPERS.find((t) => t.id === tid);
    return acc + (found ? found.price : 0);
  }, 0);

  const totalEstimate = basePrice + flavorAddon + egglessAddon + toppersTotal;

  const toggleTopper = (id: string) => {
    if (selectedToppers.includes(id)) {
      setSelectedToppers(selectedToppers.filter((t) => t !== id));
    } else {
      setSelectedToppers([...selectedToppers, id]);
    }
  };

  const handleSendToWhatsApp = () => {
    const text = `*Cake Roven Bespoke Cake Studio Inquiry* 🎂
• *Shape / Tier:* ${selectedShape.name}
• *Color Theme:* ${selectedColor.name}
• *Sponge & Flavour:* ${selectedFlavor.name}
• *Dietary:* ${isEggless ? "100% Pure Eggless" : "Regular with Egg"}
• *Custom Message Piped:* "${cakeMessage || "None"}"
• *Selected Toppers:* ${selectedToppers.map((t) => TOPPERS.find((x) => x.id === t)?.name).join(", ") || "None"}
• *Estimated Cost:* ₹${totalEstimate}
• *Customer Contact:* ${customerPhone}

Hello Chef! I configured this custom cake on your website and would like to place an order for Cake Roven, Guntur.`;

    const encoded = encodeURIComponent(text);
    window.open(`https://wa.me/919985895175?text=${encoded}`, "_blank");
    setShowConfirmed(true);
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 md:p-10 border-2 border-[#f3c4cf] shadow-warm space-y-8">
      {/* Section Header */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 text-[#e73966] text-xs font-bold uppercase tracking-wider border border-[#f3c4cf]">
          <Sparkles className="w-3.5 h-3.5 text-[#e73966]" />
          <span>Interactive Cake Studio</span>
        </div>
        <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#2B1D14]">
          Design Your Dream Cake in Real-Time
        </h2>
        <p className="text-xs sm:text-sm text-[#7A5E38]">
          Choose your silhouette, custom palette, gourmet fillings, and personalized piped message. Watch the live interactive preview update instantly!
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Live Visual Cake Preview Canvas */}
        <div className="lg:col-span-5 sticky top-24 space-y-4">
          <div
            className={`relative w-full aspect-square rounded-3xl p-6 bg-gradient-to-br ${selectedColor.bgClass} border-2 ${selectedColor.accentClass} shadow-warm flex flex-col items-center justify-between overflow-hidden transition-all duration-500`}
          >
            {/* Top Badge */}
            <div className="w-full flex items-center justify-between z-10">
              <span className="text-[10px] font-extrabold px-3 py-1 rounded-full bg-white/90 text-[#2B1D14] backdrop-blur-md shadow-xs">
                <PremiumIcon name={selectedShape.icon as PremiumIconName} className="h-6 w-6" /> {selectedShape.name}
              </span>
              <span
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                  isEggless ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                }`}
              >
                {isEggless ? "100% Eggless" : "Regular"}
              </span>
            </div>

            {/* Visual Cake Simulation Representation */}
            <div className="my-auto relative flex flex-col items-center justify-center text-center space-y-2 z-10 w-full px-4">
              {/* Topper Display */}
              <div className="flex flex-wrap items-center justify-center gap-1 min-h-[28px]">
                {selectedToppers.map((tid) => {
                  const topper = TOPPERS.find((t) => t.id === tid);
                  return (
                    <span
                      key={tid}
                      className="text-[9px] font-extrabold px-2 py-0.5 rounded-full bg-amber-400 text-[#2B1D14] shadow-xs animate-in zoom-in-75 duration-200"
                    >
                      ✨ {topper?.name.split(" ")[0]}
                    </span>
                  );
                })}
              </div>

              {/* Cake Silhouette Graphic */}
              <div className="relative w-44 h-44 sm:w-52 sm:h-52 flex items-center justify-center">
                {selectedShape.id === "three_tier" ? (
                  <div className="flex flex-col items-center">
                    <div className="w-20 h-10 rounded-t-xl bg-gradient-to-b from-white/90 to-white/60 shadow-md border border-white/80" />
                    <div className="w-32 h-14 rounded-t-xl bg-gradient-to-b from-white/90 to-white/60 shadow-md border border-white/80 -mt-1" />
                    <div className="w-44 h-18 rounded-t-2xl bg-gradient-to-b from-white/90 to-white/60 shadow-lg border border-white/80 -mt-1" />
                  </div>
                ) : selectedShape.id === "two_tier" ? (
                  <div className="flex flex-col items-center">
                    <div className="w-28 h-14 rounded-t-xl bg-gradient-to-b from-white/90 to-white/60 shadow-md border border-white/80" />
                    <div className="w-44 h-20 rounded-t-2xl bg-gradient-to-b from-white/90 to-white/60 shadow-lg border border-white/80 -mt-1" />
                  </div>
                ) : selectedShape.id === "heart" ? (
                  <div className="w-40 h-36 rounded-full bg-gradient-to-b from-rose-100 to-rose-200 border-2 border-rose-300 shadow-warm flex items-center justify-center text-5xl"><PremiumIcon name="cake" className="h-24 w-24" /></div>
                ) : selectedShape.id === "pinata" ? (
                  <div className="w-40 h-40 rounded-full bg-gradient-to-br from-[#3D2A17] to-[#1A0F08] border-2 border-amber-500 shadow-warm flex flex-col items-center justify-center text-white">
                    <PremiumIcon name="celebration" className="h-16 w-16" />
                    <span className="text-[10px] font-extrabold uppercase mt-1 tracking-wider text-amber-300">Smash Me!</span>
                  </div>
                ) : (
                  <div className="w-40 h-28 rounded-2xl bg-gradient-to-b from-white/95 to-white/75 shadow-warm border-2 border-white flex items-center justify-center" />
                )}

                {/* Hand-piped custom message overlaid on cake */}
                <div className="absolute inset-0 flex items-center justify-center p-4 pointer-events-none">
                  <span
                    className="font-serif italic font-bold text-center text-sm sm:text-base drop-shadow-sm px-3 py-1 rounded-xl bg-white/70 backdrop-blur-xs leading-snug line-clamp-3"
                    style={{ color: selectedColor.textColor }}
                  >
                    &ldquo;{cakeMessage || "Your Message Here"}&rdquo;
                  </span>
                </div>
              </div>

              {/* Flavor Tagline */}
              <div className="bg-white/90 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-white/60 shadow-xs">
                <span className="text-xs font-extrabold text-[#2B1D14] block">
                  {selectedFlavor.name}
                </span>
                <span className="text-[10px] text-[#7A5E38]">
                  Palette: {selectedColor.name}
                </span>
              </div>
            </div>

            {/* Bottom Price Summary Pill */}
            <div className="w-full bg-[#2B1D14] text-white p-3 rounded-2xl flex items-center justify-between shadow-md z-10">
              <div>
                <span className="text-[9px] uppercase tracking-wider text-amber-400 font-bold block">
                  Live Custom Estimate
                </span>
                <span className="font-sans text-xl font-black">
                  {formatINR(totalEstimate)}
                </span>
              </div>
              <span className="text-[10px] font-bold text-emerald-300 bg-white/10 px-2 py-1 rounded-lg">
                Freshly Baked in Guntur
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#E8DCB8] text-xs text-[#7A5E38] space-y-1">
            <span className="font-bold text-[#2B1D14] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Cake Roven Kitchen Guarantee:
            </span>
            <p className="text-[11px] leading-relaxed">
              Every custom cake is baked to order on the morning of your event. Hand-delivered across Guntur in climate-controlled protective packaging.
            </p>
          </div>
        </div>

        {/* Right Side: Options & Interactive Configuration Controls */}
        <div className="lg:col-span-7 space-y-6">
          {/* Step 1: Silhouette / Shape */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold text-[#2B1D14] uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-[#2B1D14] text-white flex items-center justify-center text-[10px]">1</span>
              <span>Select Silhouette &amp; Weight</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {SHAPES.map((shape) => {
                const isSelected = selectedShape.id === shape.id;
                return (
                  <button
                    key={shape.id}
                    type="button"
                    onClick={() => setSelectedShape(shape)}
                    className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                      isSelected
                        ? "bg-[#2B1D14] text-white border-[#2B1D14] shadow-md scale-102"
                        : "bg-white text-[#5C4326] border-[#E8DCB8] hover:border-[#B89B6C]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <PremiumIcon name={shape.icon as PremiumIconName} className="h-10 w-10" />
                      <span className={`text-[10px] font-bold ${isSelected ? "text-amber-300" : "text-[#DD6B20]"}`}>
                        from {formatINR(shape.minPrice)}
                      </span>
                    </div>
                    <div className="mt-2">
                      <strong className="text-xs block leading-tight">{shape.name}</strong>
                      <span className={`text-[10px] block mt-0.5 ${isSelected ? "text-stone-300" : "text-[#7A5E38]"}`}>
                        {shape.desc}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Color Palette */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold text-[#2B1D14] uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-[#2B1D14] text-white flex items-center justify-center text-[10px]">2</span>
              <span>Choose Color Palette &amp; Frosting Vibe</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {COLOR_THEMES.map((theme) => {
                const isSelected = selectedColor.id === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setSelectedColor(theme)}
                    className={`p-2.5 rounded-xl border text-xs font-bold transition-all text-center flex flex-col items-center gap-1.5 ${
                      isSelected
                        ? "border-[#2B1D14] bg-[#FAF7F2] shadow-xs"
                        : "border-[#E8DCB8] bg-white hover:border-[#DD6B20]"
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-full bg-gradient-to-br ${theme.bgClass} border-2 ${theme.accentClass}`} />
                    <span className="text-[10px] text-[#2B1D14] leading-tight">{theme.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Gourmet Flavor & Sponge */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold text-[#2B1D14] uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-[#2B1D14] text-white flex items-center justify-center text-[10px]">3</span>
              <span>Gourmet Sponge &amp; Filling Flavour</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {FLAVORS.map((f) => {
                const isSelected = selectedFlavor.id === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setSelectedFlavor(f)}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      isSelected
                        ? "bg-[#fff7f9] border-[#e73966] text-[#2B1D14] shadow-xs"
                        : "bg-white border-[#E8DCB8] text-[#5C4326] hover:border-[#B89B6C]"
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span>{f.name}</span>
                      {f.addon > 0 && (
                        <span className="text-[10px] text-[#e73966] font-extrabold">
                          +{formatINR(f.addon)}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-[#7A5E38] block mt-0.5">
                      {f.tag}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 4: Egg vs Eggless Preference */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#2B1D14] uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-[#2B1D14] text-white flex items-center justify-center text-[10px]">4</span>
              <span>Dietary Requirement</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setIsEggless(true)}
                className={`flex items-center justify-center gap-2 p-3 rounded-2xl border text-xs font-bold transition-all ${
                  isEggless
                    ? "bg-emerald-50 border-emerald-500 text-emerald-900 shadow-xs"
                    : "bg-white border-[#E8DCB8] text-[#5C4326]"
                }`}
              >
                <span className="w-3.5 h-3.5 rounded-sm border-2 border-emerald-600 flex items-center justify-center p-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                </span>
                <span>100% Pure Eggless (+₹50)</span>
              </button>
              <button
                type="button"
                onClick={() => setIsEggless(false)}
                className={`flex items-center justify-center gap-2 p-3 rounded-2xl border text-xs font-bold transition-all ${
                  !isEggless
                    ? "bg-amber-50 border-amber-500 text-amber-900 shadow-xs"
                    : "bg-white border-[#E8DCB8] text-[#5C4326]"
                }`}
              >
                <span className="w-3.5 h-3.5 rounded-sm border-2 border-amber-600 flex items-center justify-center p-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
                </span>
                <span>Regular (With Fresh Egg)</span>
              </button>
            </div>
          </div>

          {/* Step 5: Custom Message Piped on Cake */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#2B1D14] uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-[#2B1D14] text-white flex items-center justify-center text-[10px]">5</span>
              <span>Piped Inscription on Cake</span>
            </label>
            <input
              type="text"
              maxLength={40}
              value={cakeMessage}
              onChange={(e) => setCakeMessage(e.target.value)}
              placeholder="e.g. Happy 25th Anniversary Mom & Dad"
              className="w-full px-4 py-3 rounded-2xl border border-[#E8DCB8] text-xs sm:text-sm text-[#2B1D14] placeholder:text-[#9A7B4F]/60 focus:border-[#e73966] outline-none shadow-xs"
            />
          </div>

          {/* Step 6: Decorative Accents & Toppers */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-[#2B1D14] uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-[#2B1D14] text-white flex items-center justify-center text-[10px]">6</span>
              <span>Decorative Accents &amp; Toppers</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {TOPPERS.map((topper) => {
                const isSelected = selectedToppers.includes(topper.id);
                return (
                  <button
                    key={topper.id}
                    type="button"
                    onClick={() => toggleTopper(topper.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all flex items-center justify-between ${
                      isSelected
                        ? "bg-amber-50 border-amber-400 text-amber-900 shadow-xs"
                        : "bg-white border-[#E8DCB8] text-[#5C4326] hover:border-[#B89B6C]"
                    }`}
                  >
                    <span className="text-[11px] font-bold leading-tight line-clamp-1">{topper.name}</span>
                    <span className="text-[10px] font-bold text-[#DD6B20] shrink-0 ml-1">
                      +{formatINR(topper.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action Row */}
          <div className="pt-4 border-t border-[#f5efe6] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <span className="text-[10px] uppercase font-bold text-[#9A7B4F] block">
                Total Custom Estimate
              </span>
              <div className="flex items-baseline gap-2">
                <span className="font-sans text-2xl font-black text-[#2B1D14]">
                  {formatINR(totalEstimate)}
                </span>
                <span className="text-xs text-[#7A5E38]">
                  ({selectedShape.name.split("(")[0]})
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={handleSendToWhatsApp}
                className="flex-1 sm:flex-initial px-6 py-3.5 rounded-2xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs sm:text-sm font-extrabold shadow-md transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send to Head Chef (+91 998 589 5175)</span>
              </button>
            </div>
          </div>

          {showConfirmed && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-xs text-emerald-900 flex items-center gap-2.5 animate-in fade-in duration-200">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>
                Your custom cake design was sent to Cake Roven Head Chef via WhatsApp! Our team at Brindavan Gardens will verify design slot and delivery time.
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
