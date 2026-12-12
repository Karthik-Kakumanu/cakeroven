"use client";

import React, { useState } from "react";
import Image from "next/image";
import { PremiumIcon } from "@/components/common/PremiumIcon";
import { CustomCake, CAKE_FLAVORS } from "@/data/cakes-data";
import {
  X,
  Sparkles,
  Calendar,
  Clock,
  Heart,
  CheckCircle2,
  Phone,
  MessageCircle,
  HelpCircle,
  ShieldCheck,
  Send,
} from "lucide-react";

interface CustomCakeOrderModalProps {
  cake: CustomCake | null;
  onClose: () => void;
}

export function CustomCakeOrderModal({ cake, onClose }: CustomCakeOrderModalProps) {
  const [selectedFlavor, setSelectedFlavor] = useState(
    cake ? cake.popularFlavors[0] || CAKE_FLAVORS[0].name : CAKE_FLAVORS[0].name
  );
  const [weightKg, setWeightKg] = useState(1);
  const [isEggless, setIsEggless] = useState(true);
  const [cakeMessage, setCakeMessage] = useState("");
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliverySlot, setDeliverySlot] = useState("evening");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  if (!cake) return null;

  const handleWhatsAppInquiry = async () => {
    const response = await fetch("/api/enquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "cake", name: customerName, phone: customerPhone, occasion: cake.category, eventDate: deliveryDate, servings: Math.round(weightKg * 8), message: `Design: ${cake.name}; Weight: ${weightKg} kg; Flavour: ${selectedFlavor}; ${isEggless ? "Eggless" : "Regular"}; Cake message: ${cakeMessage}; Slot: ${deliverySlot}; Notes: ${specialInstructions}` }) });
    if (!response.ok) { window.alert("We could not save your enquiry. Please try again."); return; }
    const text = `*New Cake Roven Custom Cake Inquiry* 🎂
• *Design:* ${cake.name} (${cake.category.toUpperCase()})
• *Weight:* ${weightKg} kg
• *Preference:* ${isEggless ? "100% Pure Eggless" : "Regular with Egg"}
• *Flavour:* ${selectedFlavor}
• *Message on Cake:* "${cakeMessage || "None"}"
• *Delivery Date & Slot:* ${deliveryDate || "Next Available"} (${deliverySlot})
• *Customer:* ${customerName} (${customerPhone})
• *Special Notes:* ${specialInstructions || "None"}

Please confirm availability and booking for my date!`;

    const encoded = encodeURIComponent(text);
    window.open(`https://wa.me/919985895175?text=${encoded}`, "_blank");
    setIsSubmitted(true);
  };

  const handleDemoConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-white rounded-3xl shadow-2xl border border-[#f3c4cf] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-md px-6 py-4 border-b border-[#f3c4cf] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-rose-100 text-[#e73966] flex items-center justify-center font-bold"><PremiumIcon name="cake" className="h-7 w-7" /></span>
            <div>
              <h2 className="font-serif text-lg sm:text-xl font-bold text-[#2B1D14]">
                Custom Cake Studio
              </h2>
              <p className="text-[11px] text-[#7A5E38]">
                Cake Roven Brindavan Gardens, Guntur
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isSubmitted ? (
          <div className="p-8 text-center space-y-4 my-auto">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-xs">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-[#2B1D14]">
              Cake Inquiry Received!
            </h3>
            <p className="text-xs sm:text-sm text-[#7A5E38] max-w-md mx-auto">
              Our master pâtissier at Cake Roven will review your customized design requirements and WhatsApp or call you at <strong>{customerPhone}</strong> within 15 minutes to confirm the exact sketch, flavors, and delivery timing.
            </p>
            <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E8DCB8] max-w-sm mx-auto text-left text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-[#9A7B4F]">Design:</span>
                <span className="font-bold text-[#2B1D14]">{cake.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9A7B4F]">Weight & Flavour:</span>
                <span className="font-bold text-[#2B1D14]">{weightKg}kg • {selectedFlavor}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9A7B4F]">Dietary:</span>
                <span className="font-bold text-emerald-700">{isEggless ? "100% Eggless" : "Regular"}</span>
              </div>
              <div className="flex justify-between border-t border-[#E8DCB8] pt-1">
                <span className="font-bold text-[#2B1D14]">Pricing:</span>
                <span className="font-extrabold text-[#D54F62]">Confirmed by enquiry</span>
              </div>
            </div>
            <div className="pt-2 flex justify-center gap-3">
              <button
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl bg-[#2B1D14] text-white text-xs font-bold hover:bg-[#3D2A17] transition-all"
              >
                Close &amp; Continue Browsing
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 space-y-6">
            {/* Selected Cake Card */}
            <div className="flex gap-4 p-4 rounded-2xl bg-[#fff7f9] border border-[#f3c4cf]/80 items-center">
              <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-white shrink-0 border border-[#f3c4cf]">
                <Image
                  src={cake.image}
                  alt={cake.name}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </div>
              <div className="space-y-1 min-w-0">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#e73966] bg-rose-100/60 px-2 py-0.5 rounded-md">
                  {cake.category} Masterpiece
                </span>
                <h3 className="font-serif text-base sm:text-lg font-bold text-[#2B1D14] truncate">
                  {cake.name}
                </h3>
                <p className="text-xs text-[#7A5E38] line-clamp-2">
                  {cake.description}
                </p>
                <div className="text-xs font-bold text-[#2B1D14] pt-1">
                  Pricing confirmed during enquiry
                </div>
              </div>
            </div>

            <form onSubmit={handleDemoConfirm} className="space-y-5">
              {/* Weight Selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#2B1D14] uppercase tracking-wider block">
                  Select Cake Weight / Size
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {[
                    { val: 0.5, label: "0.5 kg", disabled: false },
                    { val: 1, label: "1 kg", disabled: false },
                    { val: 1.5, label: "1.5 kg", disabled: false },
                    { val: 2, label: "2 kg", disabled: false },
                    { val: 3, label: "3 kg", disabled: false },
                    { val: 5, label: "5.0 kg+ (Grand 3-Tier)", disabled: false },
                  ].map((w) => (
                    <button
                      type="button"
                      key={w.val}
                      disabled={w.disabled}
                      onClick={() => setWeightKg(w.val)}
                      className={`p-2.5 rounded-xl border text-xs font-bold transition-all text-center ${
                        w.disabled
                          ? "opacity-40 cursor-not-allowed bg-stone-100 border-stone-200 text-stone-400"
                          : weightKg === w.val
                          ? "bg-[#2B1D14] text-white border-[#2B1D14] shadow-xs"
                          : "bg-white text-[#5C4326] border-[#E8DCB8] hover:border-[#DD6B20]"
                      }`}
                    >
                      {w.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Egg vs Eggless Toggle */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#2B1D14] uppercase tracking-wider block">
                  Dietary Preference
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

              {/* Flavour Selection */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#2B1D14] uppercase tracking-wider block">
                  Choose Sponge &amp; Filling Flavour
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {CAKE_FLAVORS.map((flavor) => (
                    <button
                      type="button"
                      key={flavor.id}
                      onClick={() => setSelectedFlavor(flavor.name)}
                      className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between ${
                        selectedFlavor === flavor.name
                          ? "bg-[#fff7f9] border-[#e73966] text-[#2B1D14] shadow-xs"
                          : "bg-white border-[#E8DCB8] text-[#5C4326] hover:border-[#B89B6C]"
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span>{flavor.name}</span>
                      </div>
                      <span className="text-[10px] text-[#7A5E38] mt-1 line-clamp-1">
                        {flavor.description}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Message on Cake */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#2B1D14] uppercase tracking-wider block">
                  Message on Cake (Piped in Chocolate or Icing)
                </label>
                <input
                  type="text"
                  maxLength={40}
                  value={cakeMessage}
                  onChange={(e) => setCakeMessage(e.target.value)}
                  placeholder="e.g., Happy 25th Anniversary Mom & Dad"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E8DCB8] text-xs sm:text-sm text-[#2B1D14] placeholder:text-[#9A7B4F]/60 focus:border-[#DD6B20] outline-none"
                />
              </div>

              {/* Date & Time Slot */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#2B1D14] uppercase tracking-wider block">
                    Event Date
                  </label>
                  <input
                    type="date"
                    required
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E8DCB8] text-xs sm:text-sm text-[#2B1D14] focus:border-[#DD6B20] outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#2B1D14] uppercase tracking-wider block">
                    Delivery Time Slot
                  </label>
                  <select
                    value={deliverySlot}
                    onChange={(e) => setDeliverySlot(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#E8DCB8] text-xs sm:text-sm text-[#2B1D14] focus:border-[#DD6B20] outline-none bg-white"
                  >
                    <option value="morning">Morning (10:00 AM – 1:00 PM)</option>
                    <option value="afternoon">Afternoon (1:00 PM – 5:00 PM)</option>
                    <option value="evening">Evening (5:00 PM – 9:00 PM)</option>
                    <option value="midnight">Midnight Delivery (11:30 PM – 12:15 AM)</option>
                  </select>
                </div>
              </div>

              {/* Special Design Notes */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#2B1D14] uppercase tracking-wider block">
                  Design Notes or Reference Photo Link
                </label>
                <textarea
                  rows={2}
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  placeholder="Tell us color preferences, theme tweaks, topper figurine requests, or allergies..."
                  className="w-full px-4 py-2 rounded-xl border border-[#E8DCB8] text-xs text-[#2B1D14] placeholder:text-[#9A7B4F]/60 focus:border-[#DD6B20] outline-none resize-none"
                />
              </div>

              {/* Price Calculation Ribbon */}
              <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E8DCB8] flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-[#9A7B4F] uppercase font-bold tracking-wider block">
                    Custom Cake Pricing
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="font-sans text-2xl font-extrabold text-[#2B1D14]">
                      Pricing confirmed by enquiry
                    </span>
                    <span className="text-[11px] text-[#7A5E38]">
                      ({weightKg} kg • {selectedFlavor})
                    </span>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                  ✓ Freshly Baked in Guntur
                </span>
              </div>

              {/* Action Buttons: WhatsApp Direct Inquiry & Demo Confirmation */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleWhatsAppInquiry}
                  className="flex items-center justify-center gap-2 p-3.5 rounded-2xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-extrabold shadow-md transition-all active:scale-95"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send WhatsApp Inquiry</span>
                </button>
                <button
                  type="submit"
                  className="flex items-center justify-center gap-2 p-3.5 rounded-2xl bg-[#2B1D14] hover:bg-[#3D2A17] text-white text-xs font-extrabold shadow-md transition-all active:scale-95"
                >
                  <Send className="w-4 h-4 text-amber-400" />
                  <span>Request Custom Booking</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
