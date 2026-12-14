"use client";

import { usePathname } from "next/navigation";
import { Navbar } from "@/components/common/Navbar";
import { Footer } from "@/components/common/Footer";
import { MobileBottomNav } from "@/components/common/MobileBottomNav";
import { FloatingCartBar } from "@/components/common/FloatingCartBar";

export function SiteChrome({ position }: { position: "top" | "bottom" }) {
  const pathname = usePathname();
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
  const isDeliveryRoute = pathname === "/delivery" || pathname.startsWith("/delivery/");

  if (isAdminRoute || isDeliveryRoute) return null;

  if (position === "top") return <Navbar />;

  return <><Footer /><FloatingCartBar /><MobileBottomNav /></>;
}
