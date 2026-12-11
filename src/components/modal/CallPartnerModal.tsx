"use client";

import React, { useState } from "react";
import Image from "next/image";
import { DeliveryPartner } from "@/types/cafe";
import { X, Phone, ShieldCheck, Star, Mic, PhoneOff, Volume2 } from "lucide-react";

interface CallPartnerModalProps {
  partner: DeliveryPartner;
  onClose: () => void;
}

export function CallPartnerModal({ partner, onClose }: CallPartnerModalProps) {
  const [callState, setCallState] = useState<"ringing" | "connected" | "ended">(
    "ringing"
  );

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setCallState("connected");
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative z-10 bg-[#2B1D14] text-white w-full max-w-sm rounded-3xl p-6 shadow-floating border border-white/10 flex flex-col items-center text-center space-y-6">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/60 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Partner Avatar & Masked Info */}
        <div className="space-y-3 pt-4">
          <div className="relative w-24 h-24 rounded-full overflow-hidden mx-auto border-4 border-amber-400 shadow-warm">
            <Image
              src={partner.avatar}
              alt={partner.name}
              fill
              sizes="96px"
              className="object-cover"
            />
          </div>

          <div>
            <h3 className="font-serif text-xl font-bold text-white">
              {partner.name}
            </h3>
            <span className="text-xs text-amber-300 flex items-center justify-center gap-1 mt-0.5">
              <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
              <span>{partner.rating} • Delivery Partner</span>
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-[11px] text-stone-300 space-y-0.5">
            <p className="font-semibold text-white">
              {partner.vehicle} ({partner.vehicleNumber})
            </p>
            <p className="flex items-center justify-center gap-1 text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Masked Call Protection Enabled</span>
            </p>
          </div>
        </div>

        {/* Call Status */}
        <div className="space-y-1">
          <span className="text-sm font-semibold tracking-wide">
            {callState === "ringing" && "Calling Delivery Partner..."}
            {callState === "connected" && "Call Connected (00:14)"}
            {callState === "ended" && "Call Ended"}
          </span>
          <p className="text-xs text-stone-400">
            &ldquo;Hi, I am reaching your building gate in 5 minutes!&rdquo;
          </p>
        </div>

        {/* Audio Controls */}
        <div className="flex items-center gap-6 pt-2">
          <button className="w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white">
            <Mic className="w-5 h-5" />
          </button>
          <button
            onClick={onClose}
            className="w-14 h-14 rounded-full bg-rose-600 hover:bg-rose-700 flex items-center justify-center text-white shadow-lg active:scale-95"
            title="End Call"
          >
            <PhoneOff className="w-6 h-6" />
          </button>
          <button className="w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white">
            <Volume2 className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
