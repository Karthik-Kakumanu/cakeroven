"use client";

import { useEffect, useState } from "react";
import { CloudOff } from "lucide-react";

export function OfflineStatusBanner() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const refresh = () => setOnline(navigator.onLine);
    refresh();
    window.addEventListener("online", refresh);
    window.addEventListener("offline", refresh);
    return () => {
      window.removeEventListener("online", refresh);
      window.removeEventListener("offline", refresh);
    };
  }, []);
  if (online) return null;
  return <div role="status" className="sticky top-0 z-[70] flex items-center justify-center gap-2 bg-[#38231C] px-4 py-2 text-center text-[10px] font-medium leading-4 text-white"><CloudOff className="h-3.5 w-3.5 shrink-0" />Offline browsing only · live prices and availability cannot be checked · ordering unavailable</div>;
}
