"use client";

import { useState } from "react";
import { Check, MessageCircle, Phone } from "lucide-react";
import { STORE_CONFIG } from "@/store/store-config";

const QUICK_WEIGHTS = ["2 kg", "3 kg", "4 kg", "5 kg", "Custom"];
const FUNCTION_OPTIONS = [
  "Birthday",
  "Wedding",
  "Anniversary",
  "Engagement",
  "Baby Shower",
  "Other Function",
];

export function CustomCakeConciergeBand() {
  const [weightKg, setWeightKg] = useState("2 kg");
  const [customWeightInput, setCustomWeightInput] = useState("");
  const [occasion, setOccasion] = useState("Birthday");
  const [details, setDetails] = useState("");

  const finalWeight =
    weightKg === "Custom" ? customWeightInput.trim() || "2 kg+" : weightKg;

  const whatsappText = [
    "Hello Cake Roven! I would like to enquire about a custom cake:",
    `• Weight needed: ${finalWeight}`,
    `• Function / Occasion: ${occasion}`,
    details.trim() ? `• Details: ${details.trim()}` : null,
    "Please contact me with design options and pricing.",
  ]
    .filter(Boolean)
    .join("\n");

  const whatsappUrl = `https://wa.me/${STORE_CONFIG.phone.replace("+", "")}?text=${encodeURIComponent(
    whatsappText
  )}`;

  return (
    <section
      id="custom-studio"
      aria-labelledby="custom-concierge-title"
      className="deferred-section bg-[#24130E] py-14 text-white sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 rounded-[2rem] border border-[#E4C387]/25 bg-[#1B0E0A] p-5 sm:p-8 lg:grid-cols-12 lg:items-center lg:gap-10 lg:p-10">
          <div className="lg:col-span-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#E4C387]">
              Custom Cake Enquiry · 2 kg &amp; Above
            </p>
            <h2
              id="custom-concierge-title"
              className="mt-2 font-serif text-3xl font-medium leading-tight text-[#FFFDF9] sm:text-4xl"
            >
              Tell Us What You Need for Your Function
            </h2>
            <p className="mt-3 text-sm leading-6 text-[#D8C4B9]">
              Just share how many kgs you need, what the function is, and any cake details. Send it
              to WhatsApp and the Cake Roven owner will contact you directly with options and
              pricing.
            </p>

            <div className="mt-6 space-y-3">
              {[
                "Custom cake designs start from 2 kg and above",
                "Share your function, preferred flavour, colours, or date",
                "Direct WhatsApp reply from the owner at +91 99858 95175",
              ].map((line) => (
                <div key={line} className="flex items-start gap-2.5 text-xs text-[#EBDBD1]">
                  <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[#E4C387]" />
                  <span>{line}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 sm:p-6 lg:col-span-7">
            <div className="space-y-4">
              {/* 1. How many kgs */}
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#E4C387]">
                  1. How many kgs?
                </span>
                <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {QUICK_WEIGHTS.map((w) => {
                    const active = weightKg === w;
                    return (
                      <button
                        key={w}
                        type="button"
                        onClick={() => setWeightKg(w)}
                        aria-pressed={active}
                        className={`min-h-10 rounded-xl border px-2 text-xs font-bold transition-colors ${
                          active
                            ? "border-[#E4C387] bg-[#E4C387] text-[#1B0E0A]"
                            : "border-white/15 bg-white/5 text-white hover:border-[#E4C387]/50"
                        }`}
                      >
                        {w}
                      </button>
                    );
                  })}
                </div>
                {weightKg === "Custom" && (
                  <input
                    type="text"
                    maxLength={25}
                    value={customWeightInput}
                    onChange={(e) => setCustomWeightInput(e.target.value)}
                    placeholder="Enter exact weight (e.g. 2.5 kg or 6 kg)"
                    className="mt-2 h-11 w-full rounded-xl border border-white/20 bg-[#2C1812] px-3 text-base sm:text-xs text-white placeholder:text-white/40 outline-none focus:border-[#E4C387]"
                  />
                )}
              </div>

              {/* 2. Function / Occasion */}
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#E4C387]">
                  2. Function / Occasion
                </span>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {FUNCTION_OPTIONS.map((fn) => {
                    const active = occasion === fn;
                    return (
                      <button
                        key={fn}
                        type="button"
                        onClick={() => setOccasion(fn)}
                        aria-pressed={active}
                        className={`min-h-10 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                          active
                            ? "border-[#E4C387] bg-white text-[#1B0E0A]"
                            : "border-white/15 bg-white/5 text-white/90 hover:border-[#E4C387]/50"
                        }`}
                      >
                        {fn}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Details (flavour, theme, eggless, date) */}
              <div>
                <label
                  htmlFor="custom-cake-details"
                  className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#E4C387]"
                >
                  3. Cake Details (Flavour, Colours, Date, Eggless, etc.)
                </label>
                <textarea
                  id="custom-cake-details"
                  rows={3}
                  maxLength={220}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="e.g. Belgian chocolate flavour, eggless, gold & ivory two-tier design for Sunday evening"
                  className="mt-1.5 w-full resize-none rounded-xl border border-white/20 bg-[#2C1812] p-3 text-base sm:text-xs leading-5 text-white placeholder:text-white/40 outline-none focus:border-[#E4C387]"
                />
              </div>

              <div className="flex flex-col gap-2.5 pt-1 sm:flex-row">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#C84359] px-6 text-xs font-bold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#AD3448] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E4C387]"
                >
                  <MessageCircle aria-hidden="true" className="h-4 w-4" />
                  Send Details on WhatsApp
                </a>
                <a
                  href={`tel:${STORE_CONFIG.phone}`}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#E4C387]/45 px-6 text-xs font-semibold text-[#FFF4E6] transition-colors hover:bg-white/10"
                >
                  <Phone aria-hidden="true" className="h-3.5 w-3.5" />
                  Call Bakery
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
