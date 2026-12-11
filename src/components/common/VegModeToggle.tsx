"use client";

import React, { useEffect, useState } from "react";
import { useUserStore } from "@/store/user-store";
import { Leaf } from "lucide-react";

export function VegModeToggle() {
  const { isPureVegOnly, setPureVegOnly } = useUserStore();
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const enabled = hasMounted && isPureVegOnly;

  return (
    <button
      type="button"
      onClick={() => setPureVegOnly(!isPureVegOnly)}
      aria-pressed={isPureVegOnly}
      aria-label="Show pure vegetarian dishes only"
      className={`inline-flex min-h-11 items-center gap-2 rounded-2xl border px-3 py-1.5 text-xs font-bold shadow-xs transition-all ${
        enabled
          ? "bg-emerald-700 text-white border-emerald-800 shadow-emerald-700/20"
          : "bg-white text-stone-700 border-stone-200 hover:border-emerald-600 hover:text-emerald-700"
      }`}
      title="Toggle Pure Vegetarian Dishes Only"
    >
      <Leaf className={`h-4 w-4 shrink-0 ${enabled ? "text-white" : "text-emerald-700"}`} aria-hidden="true" />
      <span>Veg</span>
      <span
        className={`relative flex h-5 w-8 items-center rounded-full p-0.5 transition-colors ${
          enabled ? "bg-emerald-500" : "bg-stone-200"
        }`}
      >
        <span
          className={`h-3.5 w-3.5 rounded-full bg-white transition-transform ${
            enabled ? "translate-x-[14px]" : "translate-x-0"
          }`}
        />
      </span>
    </button>
  );
}
