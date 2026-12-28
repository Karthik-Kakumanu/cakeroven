"use client";

import Image from "next/image";
import Link from "next/link";
import {
  BarChart3, BellRing, BookOpen, Cake, ChefHat, ChevronRight, ClipboardList, CookingPot,
  FileBarChart2, Gift, Gauge, Image as ImageIcon, MessageSquareText, PackagePlus, PanelLeftClose,
  PanelLeftOpen, Store, Tags, Truck, Users, X,
} from "lucide-react";

export const ADMIN_NAV = [
  { id: "overview", label: "Overview", icon: Gauge },
  { id: "orders", label: "Live Orders", icon: ClipboardList },
  { id: "notifications", label: "Notifications", icon: BellRing },
  { id: "kitchen", label: "Kitchen Management", icon: CookingPot },
  { id: "menu", label: "Menu Management", icon: BookOpen },
  { id: "addons", label: "Add-ons & Customizations", icon: PackagePlus },
  { id: "cake-enquiries", label: "Custom Cake Enquiries", icon: Cake },
  { id: "cake-gallery", label: "Cake Gallery Management", icon: ImageIcon },
  { id: "party-bookings", label: "Party Hall Bookings", icon: ChefHat },
  { id: "customers", label: "Customers", icon: Users },
  { id: "rewards", label: "Sweet Club Rewards", icon: Gift },
  { id: "offers", label: "Offers & Coupons", icon: Tags },
  { id: "reviews", label: "Reviews", icon: MessageSquareText },
  { id: "delivery", label: "Delivery Settings", icon: Truck },
  { id: "analytics", label: "Reports & Analytics", icon: FileBarChart2 },
] as const;

export type AdminTab = (typeof ADMIN_NAV)[number]["id"];

type AdminSidebarProps = {
  activeTab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  liveOrderCount?: number;
};

export function AdminSidebar({ activeTab, onTabChange, collapsed, onToggleCollapsed, mobileOpen, onCloseMobile, liveOrderCount = 0 }: AdminSidebarProps) {
  return (
    <>
      {mobileOpen && <button type="button" aria-label="Close admin navigation" onClick={onCloseMobile} className="fixed inset-0 z-[79] bg-[#301c1c]/40 backdrop-blur-[2px] lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-[80] flex h-[100dvh] w-[min(86vw,290px)] shrink-0 flex-col border-r border-white/10 bg-[#24151a] pb-[env(safe-area-inset-bottom)] text-white shadow-[14px_0_50px_-24px_rgba(36,21,26,.65)] transition-[width,transform] duration-200 lg:sticky lg:top-0 lg:z-10 lg:h-screen lg:translate-x-0 lg:pb-0 lg:shadow-none ${mobileOpen ? "translate-x-0" : "-translate-x-full"} ${collapsed ? "lg:w-[78px]" : "lg:w-[258px]"}`}>
        <div className={`flex min-h-[76px] items-center border-b border-[#f3e7e8] px-4 ${collapsed ? "lg:justify-center lg:px-2" : "justify-between"}`}>
          <Link href="/" aria-label="Cake Roven storefront" className="flex min-w-0 items-center gap-3">
            <span className="relative block h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-[#fff8ed] p-1 ring-1 ring-[#e8c77f]/50">
              <Image src="/cake-roven-logo.jpeg" alt="Cake Roven original logo" fill sizes="44px" className="object-contain" />
            </span>
            <span className={`min-w-0 ${collapsed ? "lg:hidden" : ""}`}>
              <span className="block truncate font-serif text-[17px] font-semibold tracking-tight text-[#fff8ed]">Cake Roven</span>
              <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[.19em] text-[#dcb6a6]">Business Studio</span>
            </span>
          </Link>
          <button type="button" onClick={onCloseMobile} aria-label="Close navigation" className="flex h-9 w-9 items-center justify-center rounded-full text-[#f6d9c8] hover:bg-white/10 lg:hidden"><X className="h-4 w-4" /></button>
          <button type="button" onClick={onToggleCollapsed} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} title={collapsed ? "Expand sidebar" : "Collapse sidebar"} className="hidden h-9 w-9 items-center justify-center rounded-full text-[#f6d9c8] transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] lg:flex">
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        </div>

        <div className={`mx-3 mt-4 rounded-2xl border border-[#e8c77f]/25 bg-[#3a2426] px-3.5 py-3 ${collapsed ? "lg:hidden" : ""}`}>
          <p className="text-[9px] font-bold uppercase tracking-[.16em] text-[#e8c77f]">Owner workspace</p>
          <p className="mt-1 text-[10px] leading-4 text-[#e0c5b7]">Your café command centre</p>
        </div>

        <nav aria-label="Admin modules" className="no-scrollbar mt-3 flex-1 space-y-1 overflow-y-auto px-2 pb-4">
          {ADMIN_NAV.map(({ id, label, icon: Icon }) => {
            const selected = activeTab === id;
            return (
              <button key={id} type="button" onClick={() => { onTabChange(id); onCloseMobile(); }} aria-current={selected ? "page" : undefined} title={collapsed ? label : undefined} className={`group flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-left text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] ${selected ? "bg-[#d54f62] text-white shadow-[0_10px_22px_-12px_rgba(213,79,98,.8)]" : "text-[#d6b8ae] hover:bg-white/10 hover:text-white"} ${collapsed ? "lg:justify-center lg:px-2" : ""}`}>
                <Icon className={`h-4 w-4 shrink-0 ${selected ? "text-white" : "text-[#d49a9b] group-hover:text-[#e8c77f]"}`} />
                <span className={`min-w-0 truncate ${collapsed ? "lg:hidden" : ""}`}>{label}</span>
                {id === "orders" && liveOrderCount > 0 && <span className={`ml-auto grid min-w-5 place-items-center rounded-full bg-[#D54F62] px-1.5 text-[9px] font-bold text-white ${collapsed ? "lg:hidden" : ""}`}>{liveOrderCount}</span>}
                {selected && !collapsed && <ChevronRight className="ml-auto h-3.5 w-3.5 text-white/80" />}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-3">
          <Link href="/" className={`flex min-h-10 items-center gap-3 rounded-xl px-3 text-[11px] font-semibold text-[#e0c5b7] transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] ${collapsed ? "lg:justify-center lg:px-2" : ""}`} title={collapsed ? "Open storefront" : undefined}>
            <Store className="h-4 w-4 shrink-0 text-[#e8c77f]" /><span className={collapsed ? "lg:hidden" : ""}>Open storefront</span>
          </Link>
        </div>
      </aside>
    </>
  );
}
