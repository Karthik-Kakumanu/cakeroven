"use client";

import { usePathname } from "next/navigation";

export function PageMain({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
  const isDeliveryRoute = pathname === "/delivery" || pathname.startsWith("/delivery/");

  return <main className={`flex-1 ${isAdminRoute || isDeliveryRoute ? "" : "pb-[calc(5.25rem_+_env(safe-area-inset-bottom))] md:pb-20 xl:pb-6"}`}>{children}</main>;
}
