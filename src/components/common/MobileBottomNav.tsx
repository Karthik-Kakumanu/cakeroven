"use client";

import React, { memo, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCartStore } from "@/store/cart-store";
import { useUserStore } from "@/store/user-store";
import {
  Cake,
  Home,
  ShoppingBag,
  User,
  UserCheck,
  UtensilsCrossed,
} from "lucide-react";

function MobileBottomNavComponent() {
  const pathname = usePathname();
  const [hasMounted, setHasMounted] = useState(false);
  const itemCount = useCartStore((s) =>
    s.items.reduce((sum, ci) => sum + ci.quantity, 0)
  );
  const isAuthenticated = useUserStore((s) => s.isAuthenticated);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  if (
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname === "/delivery" ||
    pathname.startsWith("/delivery/")
  ) {
    return null;
  }

  const AccountIcon = hasMounted && isAuthenticated ? UserCheck : User;

  const navItems = [
    { label: "Home", href: "/", icon: Home },
    { label: "Menu", href: "/menu", icon: UtensilsCrossed },
    { label: "Cakes", href: "/cakes", icon: Cake },
    { label: "Cart", href: "/cart", icon: ShoppingBag },
    { label: "Account", href: "/profile", icon: AccountIcon },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#f0dce0] bg-white/95 pb-safe shadow-[0_-6px_20px_-8px_rgba(74,37,44,0.12)] backdrop-blur-md select-none xl:hidden"
      style={{ touchAction: "manipulation" }}
    >
      <div className="mx-auto flex h-16 max-w-lg items-center justify-around px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const showBadge = item.href === "/cart" && hasMounted && itemCount > 0;

          return (
            <Link
              key={item.label}
              href={item.href}
              prefetch={true}
              aria-current={isActive ? "page" : undefined}
              aria-label={
                item.href === "/cart" && hasMounted
                  ? `Cart, ${itemCount} ${itemCount === 1 ? "item" : "items"}`
                  : item.label
              }
              className={`group relative flex h-full flex-1 flex-col items-center justify-center gap-0.5 rounded-xl py-1 transition-colors duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] ${
                isActive
                  ? "text-[#D54F62]"
                  : "text-[#785c54] hover:text-[#783C2D]"
              }`}
            >
              <span
                className={`relative flex h-8 w-12 items-center justify-center rounded-full transition-colors duration-150 ${
                  isActive
                    ? "bg-[#FFF3F5] text-[#D54F62] ring-1 ring-[#f2cfd5]"
                    : "text-[#785c54] group-hover:bg-[#fff8f9] group-hover:text-[#783C2D]"
                }`}
              >
                <Icon
                  aria-hidden="true"
                  className={`h-[19px] w-[19px] transition-transform duration-150 ${
                    isActive
                      ? "scale-105 stroke-[2.4px]"
                      : "stroke-[1.9px] group-hover:scale-105"
                  }`}
                />
                {showBadge && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full border-2 border-white bg-[#D54F62] px-1 text-[9px] font-extrabold leading-none text-white">
                    {itemCount > 99 ? "99+" : itemCount}
                  </span>
                )}
              </span>
              <span
                className={`whitespace-nowrap text-[10px] leading-none tracking-tight ${
                  isActive
                    ? "font-bold text-[#783C2D]"
                    : "font-medium text-[#785c54] group-hover:text-[#783C2D]"
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export const MobileBottomNav = memo(MobileBottomNavComponent);
