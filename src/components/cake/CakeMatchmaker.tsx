"use client";

import React, { useState } from "react";
import Image from "next/image";
import { CUSTOM_CAKES, CustomCake } from "@/data/cakes-data";
import { Sparkles, ArrowRight, RotateCcw, Heart, CheckCircle2, Gift } from "lucide-react";
import { PremiumIcon, PremiumIconName } from "@/components/common/PremiumIcon";

interface CakeMatchmakerProps {
  onSelectCake: (cake: CustomCake) => void;
}

export function CakeMatchmaker({ onSelectCake }: CakeMatchmakerProps) {
  const [step, setStep] = useState(1);
  const [occasion, setOccasion] = useState<string>("");
  const [flavorPreference, setFlavorPreference] = useState<string>("");
  const [guestCount, setGuestCount] = useState<string>("");

  const handleReset = () => {
    setStep(1);
    setOccasion("");
    setFlavorPreference("");
    setGuestCount("");
  };

  // Find best match cake based on choices
  const getMatchedCake = (): CustomCake => {
    if (guestCount === "bento") {
      return CUSTOM_CAKES.find((c) => c.category === "bento") || CUSTOM_CAKES[0];
    }
    if (occasion === "wedding" || guestCount === "grand") {
      return CUSTOM_CAKES.find((c) => c.category === "wedding") || CUSTOM_CAKES[0];
    }
    if (occasion === "kids") {
      return CUSTOM_CAKES.find((c) => c.category === "kids") || CUSTOM_CAKES[4];
    }
    if (occasion === "anniversary" || flavorPreference === "velvet") {
      return CUSTOM_CAKES.find((c) => c.category === "anniversary") || CUSTOM_CAKES[7];
    }
    if (flavorPreference === "trending" || occasion === "fun") {
      return CUSTOM_CAKES.find((c) => c.category === "trending") || CUSTOM_CAKES[2];
    }
    if (flavorPreference === "biscoff") {
      return CUSTOM_CAKES.find((c) => c.name.includes("Biscoff")) || CUSTOM_CAKES[10];
    }
    return CUSTOM_CAKES[9]; // Midnight Belgian Truffle
  };

  const matchedCake = getMatchedCake();

  return (
    <div className="bg-gradient-to-br from-[#FAF7F2] via-white to-[#FFF0F4] rounded-3xl p-6 sm:p-8 border-2 border-[#f3c4cf] shadow-warm space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 text-[#e73966] text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-[#e73966]" />
            <span>20-Second Decision Helper</span>
          </div>
          <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#2B1D14] mt-1">
            Cake Roven Flavor Matchmaker
          </h3>
          <p className="text-xs text-[#7A5E38]">
            Not sure which cake will wow your guests the most? Answer 3 quick questions.
          </p>
        </div>

        {step > 1 && (
          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 text-xs font-bold text-[#9A7B4F] hover:text-[#2B1D14] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Start Over</span>
          </button>
        )}
      </div>

      {/* Step Indicator */}
      <div className="flex items-center gap-2">
        {[1, 2, 3, 4].map((s) => (
          <div
            key={s}
            className={`flex-1 h-1.5 rounded-full transition-all duration-300 ${
              step >= s ? "bg-[#e73966]" : "bg-stone-200"
            }`}
          />
        ))}
      </div>

      {/* Step 1: Occasion */}
      {step === 1 && (
        <div className="space-y-4 animate-in fade-in duration-300">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#2B1D14] block">
            Step 1 of 3: What is the celebration?
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            {[
              { id: "birthday", icon: "celebration", label: "Adult Birthday", desc: "Elegant & Decadent" },
              { id: "kids", icon: "cake", label: "Kids Birthday", desc: "Superhero / Princess" },
              { id: "anniversary", icon: "cake", label: "Anniversary / Romance", desc: "Heart & Rose velvet" },
              { id: "wedding", icon: "cake", label: "Wedding / Engagement", desc: "Grand Multi-Tier" },
              { id: "fun", icon: "celebration", label: "Fun Surprise / Party", desc: "Smash Hammer Pinata" },
              { id: "casual", icon: "food", label: "Casual Personal Treat", desc: "Cute Korean Bento" },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setOccasion(item.id);
                  setStep(2);
                }}
                className="p-4 rounded-2xl bg-white border border-[#E8DCB8] hover:border-[#e73966] hover:shadow-warm transition-all text-left flex flex-col justify-between group active:scale-95"
              >
                <PremiumIcon name={item.icon as PremiumIconName} className="h-11 w-11" />
                <div className="mt-2">
                  <strong className="text-[#2B1D14] block">{item.label}</strong>
                  <span className="text-[10px] text-[#7A5E38]">{item.desc}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Flavor Mood */}
      {step === 2 && (
        <div className="space-y-4 animate-in fade-in duration-300">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#2B1D14] block">
            Step 2 of 3: What flavor note excites you most?
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            {[
              { id: "choco", icon: "food", label: "Deep Belgian Chocolate", desc: "Dark truffle ganache, Nutella, Ferrero" },
              { id: "velvet", icon: "food", label: "Velvety & Fruity", desc: "Red velvet cream cheese, fresh berries" },
              { id: "fusion", icon: "food", label: "Royal Desi Fusion", desc: "Rasmalai saffron milk & pistachio nuts" },
              { id: "biscoff", icon: "food", label: "Caramelized Crunch", desc: "Lotus Biscoff, butterscotch praline" },
              { id: "trending", icon: "celebration", label: "Viral Interactive", desc: "Pull-Me-Up ganache waterfall, pinata" },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => {
                  setFlavorPreference(f.id);
                  setStep(3);
                }}
                className="p-4 rounded-2xl bg-white border border-[#E8DCB8] hover:border-[#e73966] hover:shadow-warm transition-all text-left flex flex-col justify-between group active:scale-95"
              >
                <PremiumIcon name={f.icon as PremiumIconName} className="h-11 w-11" />
                <div className="mt-2">
                  <strong className="text-[#2B1D14] block">{f.label}</strong>
                  <span className="text-[11px] text-[#7A5E38]">{f.desc}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 3: Guest Size */}
      {step === 3 && (
        <div className="space-y-4 animate-in fade-in duration-300">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#2B1D14] block">
            Step 3 of 3: How many guests are joining the celebration?
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            {[
              { id: "bento", label: "1 to 2 People", desc: "Korean Bento Box (400g)" },
              { id: "family", label: "6 to 8 Guests", desc: "Standard 1.0 kg Single Tier" },
              { id: "party", label: "12 to 18 Guests", desc: "Large 2.0 kg Single/2-Tier" },
              { id: "grand", label: "25 to 50+ Guests", desc: "Grand 3.5 kg+ Multi-Tier" },
            ].map((g) => (
              <button
                key={g.id}
                onClick={() => {
                  setGuestCount(g.id);
                  setStep(4);
                }}
                className="p-4 rounded-2xl bg-white border border-[#E8DCB8] hover:border-[#e73966] hover:shadow-warm transition-all text-left group active:scale-95"
              >
                <strong className="text-[#2B1D14] block text-sm">{g.label}</strong>
                <span className="text-[11px] text-[#7A5E38] block mt-1">{g.desc}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 4: Result Match */}
      {step === 4 && (
        <div className="p-6 rounded-2xl bg-white border-2 border-emerald-400 shadow-warm space-y-4 animate-in zoom-in-95 duration-300">
          <div className="flex items-center gap-2 text-emerald-800 text-xs font-bold uppercase tracking-wider">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Your Perfect Cake Roven Match</span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-5">
            <div className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-2xl overflow-hidden bg-[#FAF7F2] shrink-0 border border-[#f3c4cf]">
              <Image
                src={matchedCake.image}
                alt={matchedCake.name}
                fill
                sizes="144px"
                className="object-cover"
              />
            </div>

            <div className="space-y-1.5 text-center sm:text-left flex-1 min-w-0">
              <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-rose-100 text-[#e73966]">
                {matchedCake.category} Signature
              </span>
              <h4 className="font-serif text-lg sm:text-xl font-bold text-[#2B1D14]">
                {matchedCake.name}
              </h4>
              <p className="text-xs text-[#7A5E38] line-clamp-2">
                {matchedCake.description}
              </p>
              <div className="flex items-center justify-center sm:justify-start gap-3 text-xs pt-1">
                <span className="font-extrabold text-[#2B1D14]">
                  Pricing confirmed by enquiry
                </span>
                <span>•</span>
              </div>
            </div>

            <div className="shrink-0 flex flex-col gap-2 w-full sm:w-auto">
              <button
                onClick={() => onSelectCake(matchedCake)}
                className="px-6 py-3 rounded-xl bg-[#e73966] hover:bg-[#c92450] text-white text-xs font-extrabold shadow-md transition-all active:scale-95"
              >
                Customize This Cake
              </button>
              <button
                onClick={handleReset}
                className="px-4 py-2 rounded-xl border border-stone-200 text-stone-600 text-xs font-semibold hover:bg-stone-50"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
