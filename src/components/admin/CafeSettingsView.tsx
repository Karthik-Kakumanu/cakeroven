"use client";

import React, { useState } from "react";
import { useCafeStore } from "@/store/cafe-store";
import { STORE_CONFIG } from "@/store/store-config";
import { Save, Check, Clock, Bike, Store, Shield } from "lucide-react";

export function CafeSettingsView() {
  const {
    name,
    tagline,
    area,
    city,
    averagePrepTimeMinutes,
    setPrepTime,
    deliveryRadiusKm,
    setDeliveryRadius,
    isOpen,
    setIsOpen,
  } = useCafeStore();

  const [prepTime, setLocalPrepTime] = useState(averagePrepTimeMinutes);
  const [radius, setLocalRadius] = useState(deliveryRadiusKm);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setPrepTime(prepTime);
      setDeliveryRadius(STORE_CONFIG.deliveryRadiusKm);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="p-4 bg-white rounded-2xl border border-[#E8DCB8] shadow-xs">
        <h2 className="font-serif text-xl font-bold text-[#2B1D14]">
          Café Operating Settings
        </h2>
        <p className="text-xs text-[#7A5E38]">
          Configure prep times, delivery boundary, and restaurant operational controls.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl border border-[#E8DCB8] p-5 shadow-xs space-y-5"
      >
        {/* Café Identity (Read Only Demo) */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-[#2B1D14] uppercase tracking-wider">
            Restaurant Profile
          </h4>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E8DCB8]">
              <span className="text-[#9A7B4F] block">Name</span>
              <strong className="text-[#2B1D14]">{name}</strong>
            </div>
            <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#E8DCB8]">
              <span className="text-[#9A7B4F] block">Location</span>
              <strong className="text-[#2B1D14]">{area}, {city}</strong>
            </div>
          </div>
        </div>

        {/* Operating Timings & Kitchen Prep */}
        <div className="space-y-3 pt-3 border-t border-[#E8DCB8]">
          <h4 className="text-xs font-bold text-[#2B1D14] uppercase tracking-wider">
            Kitchen &amp; Logistics
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-[#2B1D14] flex items-center gap-1.5 mb-1.5">
                <Clock className="w-3.5 h-3.5 text-[#DD6B20]" />
                <span>Average Prep Time (Minutes)</span>
              </label>
              <input
                type="number"
                min={5}
                max={60}
                value={prepTime}
                onChange={(e) => setLocalPrepTime(Number(e.target.value))}
                className="w-full text-xs p-2.5 rounded-xl border border-[#E8DCB8] outline-none bg-[#FAF7F2]"
              />
              <span className="text-[10px] text-[#9A7B4F] mt-1 block">
                Shown to customers during checkout and tracking
              </span>
            </div>

            <div>
              <label className="text-xs font-bold text-[#2B1D14] flex items-center gap-1.5 mb-1.5">
                <Bike className="w-3.5 h-3.5 text-[#DD6B20]" />
                <span>Delivery Radius (Kilometers)</span>
              </label>
              <input
                type="number"
                step="0.5"
                min={1}
                max={STORE_CONFIG.deliveryRadiusKm}
                value={radius}
                readOnly
                aria-readonly="true"
                disabled
                className="w-full text-xs p-2.5 rounded-xl border border-[#E8DCB8] outline-none bg-[#FAF7F2]"
              />
              <span className="text-[10px] text-[#9A7B4F] mt-1 block">
                Fixed at {STORE_CONFIG.deliveryRadiusKm} km · verified Guntur store pin ({STORE_CONFIG.latitude.toFixed(4)}, {STORE_CONFIG.longitude.toFixed(4)})
              </span>
            </div>
          </div>
        </div>

        {/* Save CTA */}
        <div className="pt-3 border-t border-[#E8DCB8] flex items-center justify-between">
          {saved ? (
            <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
              <Check className="w-4 h-4 text-emerald-600" />
              Preview settings saved in this browser.
            </span>
          ) : (
            <span className="text-xs text-[#9A7B4F]">Browser preview only · no server update</span>
          )}

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2B1D14] hover:bg-[#3D2A17] text-white font-bold text-xs shadow-xs transition-all active:scale-95"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
}
