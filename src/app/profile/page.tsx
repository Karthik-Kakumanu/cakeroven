"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useUserStore } from "@/store/user-store";
import { useCartStore } from "@/store/cart-store";
import { useMenuCatalog } from "@/store/menu-override-store";
import { FoodCard } from "@/components/common/FoodCard";
import { FoodDetailModal } from "@/components/modal/FoodDetailModal";
import { AddressSelectorModal } from "@/components/modal/AddressSelectorModal";
import { ReviewModal } from "@/components/modal/ReviewModal";
import { formatDate, formatINR } from "@/lib/utils";
import { STORE_CONFIG } from "@/store/store-config";
import { MenuItem, Order } from "@/types/cafe";
import {
  MapPin,
  Heart,
  Clock,
  MessageSquare,
  Send,
  HelpCircle,
  Plus,
  Trash2,
  ChevronRight,
  ShieldCheck,
  RotateCcw,
  CheckCircle2,
  Gift,
  UserRound,
  Phone,
  Pencil,
  ShoppingBag,
  Receipt,
} from "lucide-react";

type ProfileTab = "addresses" | "orders" | "stamps" | "favorites" | "support";

type ProfileAvatar = { id: string; label: string; image?: string; skin?: string; hair?: string; shirt?: string; accent?: string; bg?: string };

const PROFILE_AVATARS: ProfileAvatar[] = [
  { id: "solar-queen", label: "Solar Queen", image: "/images/avatars/01_solar_queen.webp" },
  { id: "cosmic-nova", label: "Cosmic Nova", image: "/images/avatars/02_cosmic_nova.webp" },
  { id: "emerald-guardian", label: "Emerald Guardian", image: "/images/avatars/03_emerald_guardian.webp" },
  { id: "frost-angel", label: "Frost Angel", image: "/images/avatars/04_frost_angel.webp" },
  { id: "scarlet-star", label: "Scarlet Star", image: "/images/avatars/05_scarlet_star.webp" },
  { id: "iron-forge", label: "Iron Forge", image: "/images/avatars/06_iron_forge.webp" },
  { id: "thunder-guardian", label: "Thunder Guardian", image: "/images/avatars/07_thunder_guardian.webp" },
  { id: "night-shadow", label: "Night Shadow", image: "/images/avatars/08_night_shadow.webp" },
  { id: "blaze", label: "Blaze", image: "/images/avatars/09_blaze.webp" },
  { id: "star-sentinel", label: "Star Sentinel", image: "/images/avatars/10_star_sentinel.webp" },
];

function ProfileAvatarArt({ avatar, className = "" }: { avatar: ProfileAvatar; className?: string }) {
  if (avatar.image) {
    return <span className={`relative block overflow-hidden ${className}`}><Image src={avatar.image} alt={avatar.label} fill sizes="80px" className="object-cover" /></span>;
  }
  return <svg viewBox="0 0 100 100" role="img" aria-label={avatar.label} className={className}>
    <circle cx="50" cy="50" r="50" fill={avatar.bg || "#eee"} />
    <path d="M18 100c3-22 16-34 32-34s29 12 32 34" fill={avatar.shirt || "#999"} />
    <path d="M39 67h22v14H39z" fill={avatar.skin || "#c88"} />
    <ellipse cx="50" cy="45" rx="22" ry="25" fill={avatar.skin || "#c88"} />
    <path d="M28 43c-2-18 8-31 23-31 16 0 24 12 21 31-4-8-9-13-16-15-7 8-16 12-28 15Z" fill={avatar.hair || "#333"} />
    <circle cx="42" cy="46" r="2.2" fill="#24181a" /><circle cx="58" cy="46" r="2.2" fill="#24181a" />
    <path d="M44 57c4 3 8 3 12 0" fill="none" stroke="#6c332d" strokeWidth="2" strokeLinecap="round" />
    <path d="M34 34c5-5 10-7 16-7" fill="none" stroke={avatar.accent || "#fc6"} strokeWidth="3" strokeLinecap="round" />
    <circle cx="79" cy="20" r="7" fill={avatar.accent || "#fc6"} opacity=".9" />
  </svg>;
}

function selectedProfileAvatar(id: string) {
  return PROFILE_AVATARS.find((avatar) => avatar.id === id) || PROFILE_AVATARS[0];
}

function formatProfileDob(value: string) {
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return value;
  return new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(year, month - 1, day)));
}

type CustomerOrderItem = {
  id: string;
  name: string;
  quantity: number;
  itemTotalPaise: number;
  selectedSize?: unknown;
  selectedCustomizations?: unknown;
  specialInstructions?: string;
};

type CustomerOrder = {
  id: string;
  order_number: string;
  created_at: string;
  status: string;
  order_type: string;
  payment_method: string;
  subtotal_paise: number;
  delivery_fee_paise: number;
  packaging_fee_paise: number;
  tax_paise: number;
  discount_paise: number;
  delivery_tip_paise: number;
  total_paise: number;
  items: unknown;
};

function parseOrderValue(value: unknown): unknown {
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value) as unknown;
  } catch {
    return null;
  }
}

function parseCustomerOrderItems(value: unknown): CustomerOrderItem[] {
  const parsed = parseOrderValue(value);
  if (!Array.isArray(parsed)) return [];
  return parsed.flatMap((item, index) => {
    if (!item || typeof item !== "object") return [];
    const row = item as Record<string, unknown>;
    return [{
      id: String(row.id || index),
      name: String(row.name || "Menu item"),
      quantity: Math.max(1, Number(row.quantity) || 1),
      itemTotalPaise: Number(row.itemTotalPaise) || 0,
      selectedSize: parseOrderValue(row.selectedSize),
      selectedCustomizations: parseOrderValue(row.selectedCustomizations),
      specialInstructions: String(row.specialInstructions || ""),
    }];
  });
}

function orderItemOptions(item: CustomerOrderItem): string[] {
  const labels: string[] = [];
  if (item.selectedSize && typeof item.selectedSize === "object" && "name" in item.selectedSize) {
    labels.push(String(item.selectedSize.name));
  }
  if (Array.isArray(item.selectedCustomizations)) {
    for (const group of item.selectedCustomizations) {
      if (!group || typeof group !== "object" || !("selectedOptions" in group)) continue;
      const options = group.selectedOptions;
      if (Array.isArray(options)) {
        labels.push(...options.flatMap((option) =>
          option && typeof option === "object" && "name" in option ? [String(option.name)] : [],
        ));
      }
    }
  }
  return labels.filter(Boolean);
}

export default function ProfilePage() {
  const {
    isAuthenticated,
    profile,
    loyaltyCard,
    setLoyaltyCard,
    updateProfile,
    savedAddresses,
    deleteAddress,
    setDefaultAddress,
    favoriteItemIds,
    supportChat,
    addSupportMessage,
    signOut,
  } = useUserStore();

  const { addItem, setCartDrawerOpen } = useCartStore();
  const menuItems = useMenuCatalog();

  const [activeTab, setActiveTab] = useState<ProfileTab>("addresses");
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [addressToEdit, setAddressToEdit] = useState<(typeof savedAddresses)[number] | undefined>();
  const [activeModalItem, setActiveModalItem] = useState<MenuItem | null>(null);
  const [selectedReviewOrder, setSelectedReviewOrder] = useState<Order | null>(null);
  const [chatInput, setChatInput] = useState("");
  const [loyaltyLoading, setLoyaltyLoading] = useState(false);
  const [loyaltyError, setLoyaltyError] = useState("");
  const [loyaltyRetry, setLoyaltyRetry] = useState(0);
  const [customerOrders, setCustomerOrders] = useState<CustomerOrder[]>([]);
  const [orderHistoryLoading, setOrderHistoryLoading] = useState(false);
  const [orderHistoryError, setOrderHistoryError] = useState("");
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !profile.phone || loyaltyCard) return;
    const controller = new AbortController();
    setLoyaltyLoading(true);
    setLoyaltyError("");
    fetch("/api/loyalty/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: profile.phone.replace(/\D/g, "").replace(/^91/, "").slice(-10) }),
      signal: controller.signal,
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok || !data.card) throw new Error(data.message || "Unable to load CRM loyalty details.");
        setLoyaltyCard(data.card);
        updateProfile({ name: data.card.name, phone: data.card.phone });
      })
      .catch((error) => {
        if (error.name !== "AbortError") setLoyaltyError(error instanceof Error ? error.message : "Unable to load CRM loyalty details.");
      })
      .finally(() => setLoyaltyLoading(false));
    return () => controller.abort();
  }, [isAuthenticated, profile.phone, loyaltyCard, loyaltyRetry, setLoyaltyCard, updateProfile]);

  useEffect(() => {
    if (!isAuthenticated) {
      setCustomerOrders([]);
      setOrderHistoryError("");
      setOrderHistoryLoading(false);
      return;
    }
    const controller = new AbortController();
    const loadOrders = async () => {
      setOrderHistoryLoading(true);
      setOrderHistoryError("");
      try {
        const response = await fetch("/api/customer/orders", {
          cache: "no-store",
          signal: controller.signal,
        });
        const body = await response.json() as { orders?: CustomerOrder[]; message?: string };
        if (!response.ok) throw new Error(body.message || "Unable to load your order history.");
        setCustomerOrders(Array.isArray(body.orders) ? body.orders : []);
      } catch (error) {
        if (!controller.signal.aborted) {
          setOrderHistoryError(error instanceof Error ? error.message : "Unable to load your order history.");
        }
      } finally {
        if (!controller.signal.aborted) setOrderHistoryLoading(false);
      }
    };

    void loadOrders();
    return () => controller.abort();
  }, [isAuthenticated]);

  // Filter favorite menu items
  const favoriteItems = menuItems.filter((item) =>
    favoriteItemIds.includes(item.id)
  );

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    addSupportMessage(chatInput.trim(), "user");
    setChatInput("");
  };

  const handleReorder = (order: Order) => {
    order.items.forEach((item) => {
      addItem(
        item.menuItem,
        item.quantity,
        item.selectedSize,
        item.selectedCustomizations,
        item.specialInstructions
      );
    });
    setCartDrawerOpen(true);
  };

  return (
    <div className="profile-page mx-auto w-full max-w-5xl space-y-4 overflow-x-clip px-3 py-4 pb-[calc(5.75rem+env(safe-area-inset-bottom))] sm:space-y-6 sm:px-6 sm:py-8 sm:pb-8 lg:px-8">
      {/* Account status remains explicit until a production authentication service is connected. */}
      <div className="relative overflow-visible rounded-[1.5rem] border border-[#ead7c5] bg-gradient-to-br from-[#3a251b] via-[#2B1D14] to-[#1f1510] p-4 text-white shadow-[0_16px_36px_rgba(43,29,20,.18)] sm:rounded-[2rem] sm:p-8">
        <div className="pointer-events-none absolute -right-14 -top-20 h-52 w-52 rounded-full border border-[#e5bf7e]/25" />
        <div className="pointer-events-none absolute -bottom-24 right-20 h-48 w-48 rounded-full bg-[#c96a2b]/10 blur-2xl" />
        <div className="relative flex items-start gap-3 text-left sm:gap-5">
          {isAuthenticated ? (
            <button type="button" onClick={() => setShowAvatarPicker((current) => !current)} aria-label="Choose profile avatar" className="relative grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-[#f6d898] bg-gradient-to-br from-[#ffe7ad] to-[#dcae62] text-[#783C2D] shadow-[0_8px_20px_rgba(0,0,0,.2)] transition hover:scale-105 sm:h-20 sm:w-20">
              {profile.avatar ? <ProfileAvatarArt avatar={selectedProfileAvatar(profile.avatar)} className="h-full w-full rounded-2xl" /> : <UserRound className="h-6 w-6 sm:h-9 sm:w-9" strokeWidth={1.6} />}
              <span className="absolute -bottom-1.5 -right-1.5 grid h-5 w-5 place-items-center rounded-full border-2 border-[#2B1D14] bg-[#f6c453] text-[12px] font-black text-[#4a2a20]">+</span>
            </button>
          ) : (
            <span className="relative grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-[#f6d898] bg-gradient-to-br from-[#ffe7ad] to-[#dcae62] text-[#783C2D] shadow-[0_8px_20px_rgba(0,0,0,.2)] sm:h-20 sm:w-20">
              <UserRound className="h-6 w-6 sm:h-9 sm:w-9" strokeWidth={1.6} />
            </span>
          )}
          <div className="min-w-0 flex-1 space-y-1">
          <p className="text-[9px] font-bold uppercase tracking-[.22em] text-[#e5bf7e]">Cake Roven member</p>
          <div className="flex min-w-0 items-center gap-2">
              <h2 className="min-w-0 break-words font-serif text-xl font-bold leading-tight tracking-tight text-white sm:text-3xl">
                {isAuthenticated ? (profile.name || "Your Cake Roven account") : "Your Cake Roven account"}
              </h2>
            </div>
            {isAuthenticated && <p className="text-xs text-[#E8DCB8]">{profile.phone}{profile.email ? ` • ${profile.email}` : ""}</p>}
            {isAuthenticated && (profile.dob ? <p className="mt-2 text-[10px] text-[#d8bfa3]">Date of birth: {formatProfileDob(profile.dob)}</p> : <Link href="/login?mode=signup" className="mt-2 inline-flex min-h-9 items-center rounded-lg border border-white/20 bg-white/10 px-2 text-[10px] font-semibold text-white">Complete your account to add date of birth</Link>)}
          </div>
        </div>
        {showAvatarPicker && <div className="absolute left-4 top-20 z-30 w-[min(350px,calc(100%-2rem))] max-h-[min(65svh,430px)] overflow-y-auto overscroll-contain rounded-2xl border border-[#f2d49a] bg-[#fffaf2] p-3 text-[#351c23] shadow-2xl sm:left-8 sm:top-28"><div className="sticky top-0 z-10 flex items-center justify-between gap-2 bg-[#fffaf2] pb-2"><div><p className="text-[10px] font-black uppercase tracking-[.16em] text-[#c96a2b]">Your vibe</p><p className="mt-0.5 text-xs font-semibold text-[#76534a]">Choose your human hero avatar</p></div><button type="button" onClick={() => setShowAvatarPicker(false)} className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#f8ead5] text-lg" aria-label="Close avatar picker">×</button></div><div className="grid grid-cols-2 gap-2">{PROFILE_AVATARS.map((avatar) => <button type="button" key={avatar.id} onClick={() => { updateProfile({ avatar: avatar.id }); setShowAvatarPicker(false); }} aria-label={`Choose ${avatar.label} avatar`} className={`flex min-h-16 items-center gap-2 rounded-xl border px-2 text-left transition hover:-translate-y-0.5 ${profile.avatar === avatar.id ? "border-[#c96a2b] bg-[#ffe7ad] ring-2 ring-[#f6c453]" : "border-[#f0dfc5] bg-white"}`}><ProfileAvatarArt avatar={avatar} className="h-12 w-12 shrink-0" /><span className="text-[10px] font-bold leading-3 text-[#563a35]">{avatar.label}</span></button>)}</div></div>}
        <p className="relative mt-4 max-w-2xl text-xs leading-5 text-[#ead9c4] sm:ml-[6.25rem]">{isAuthenticated ? "Your account details, addresses, favourites and rewards are securely saved to your Cake Roven account." : "Sign in to save your details, delivery locations, favourites and rewards."}</p>
        <div className="relative mt-4 flex flex-wrap items-center gap-2 sm:ml-[6.25rem] sm:gap-3">
          {isAuthenticated ? <button type="button" onClick={signOut} className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[#fffaf2] px-4 text-xs font-bold text-[#783C2D] shadow-sm transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e5bf7e]">Sign out</button> : <Link href="/login" className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[#c96a2b] px-4 text-xs font-bold text-white shadow-sm transition hover:bg-[#a94f20]">Sign in / Create account</Link>}
          <span className="text-[10px] font-semibold text-[#d8bfa3]">Secure account space</span>
        </div>
      </div>

      {/* Signed-out account gate or authenticated dashboard */}
      {!isAuthenticated ? (
        <section className="rounded-3xl border border-[#eadfce] bg-white p-6 text-center shadow-[0_8px_24px_rgba(85,54,35,.06)] sm:p-10">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#FFF3F5] text-[#D54F62]">
            <ShieldCheck className="h-7 w-7" />
          </span>
          <h3 className="mt-4 font-serif text-2xl font-bold text-[#2B1D14]">
            Sign in to access your account
          </h3>
          <p className="mx-auto mt-2 max-w-md text-xs leading-5 text-[#806c63] sm:text-sm sm:leading-6">
            Saved delivery addresses, order history, Sweet Club loyalty stamps, and favourites are protected by WhatsApp OTP verification and only loaded for signed-in customers.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#D54F62] px-6 text-sm font-bold text-white shadow-sm transition hover:bg-[#bf3e51]"
            >
              Sign in with WhatsApp OTP
              <ChevronRight className="h-4 w-4" />
            </Link>
            <Link
              href="/menu"
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#ead3d6] bg-white px-5 text-sm font-semibold text-[#783C2D] transition hover:bg-[#FFF3F5]"
            >
              Browse Food Menu
            </Link>
          </div>
        </section>
      ) : (
      <>
      {/* Account Navigation Tabs */}
      <div className="mt-3 grid grid-cols-2 gap-2 border-b border-[#eadfce] pb-3 sm:mt-5 sm:flex sm:items-center sm:gap-2 sm:overflow-x-auto sm:pb-2">
        {[
          { id: "addresses" as ProfileTab, label: "Saved Addresses", icon: MapPin },
          { id: "orders" as ProfileTab, label: customerOrders.length ? `Order History (${customerOrders.length})` : "Order History", icon: ShoppingBag },
          { id: "stamps" as ProfileTab, label: "Rewards", icon: Gift },
          { id: "favorites" as ProfileTab, label: `Liked Dishes (${favoriteItems.length})`, icon: Heart },
          { id: "support" as ProfileTab, label: "Help & Support Chat", icon: MessageSquare },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              type="button"
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              aria-pressed={isActive}
              className={`${tab.id === "support" ? "col-span-2 sm:col-span-1" : ""} flex min-h-11 w-full items-center justify-start gap-2 rounded-xl border px-3 text-[11px] font-bold transition-all sm:w-auto sm:shrink-0 sm:rounded-2xl sm:px-4 sm:text-xs ${
                isActive
                  ? "bg-[#2B1D14] text-white border-[#2B1D14] shadow-xs"
                  : "bg-white text-[#5C4326] border-[#E8DCB8] hover:border-[#B89B6C]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === "orders" && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[.18em] text-[#c96a2b]">Your purchases</p>
              <h3 className="mt-1 font-serif text-xl font-bold text-[#2B1D14]">
                Order History ({customerOrders.length})
              </h3>
              <p className="mt-1 text-sm leading-5 text-[#806c63]">
                View order IDs, items, payment details, and totals from your account.
              </p>
            </div>
            <Link
              href="/orders"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#ead3d6] bg-white px-4 text-sm font-bold text-[#783C2D]"
            >
              Track an order
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          {!isAuthenticated ? (
            <div className="rounded-2xl border border-dashed border-[#d9c29d] bg-white p-6 text-center">
              <ShoppingBag className="mx-auto h-9 w-9 text-[#c96a2b]" />
              <p className="mt-3 text-sm font-semibold text-[#2B1D14]">Sign in to see your order history</p>
              <Link href="/login" className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[#c96a2b] px-5 text-sm font-bold text-white">
                Sign in
              </Link>
            </div>
          ) : orderHistoryLoading ? (
            <div className="rounded-2xl border border-[#eadfce] bg-white p-6 text-sm text-[#806c63]">
              Loading your orders…
            </div>
          ) : orderHistoryError ? (
            <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
              {orderHistoryError}
            </div>
          ) : customerOrders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#d9c29d] bg-white p-6 text-center">
              <ShoppingBag className="mx-auto h-9 w-9 text-[#c96a2b]" />
              <p className="mt-3 text-sm font-semibold text-[#2B1D14]">No orders yet</p>
              <p className="mt-1 text-sm leading-5 text-[#806c63]">Your completed and current orders will appear here.</p>
              <Link href="/menu" className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[#c96a2b] px-5 text-sm font-bold text-white">
                Browse menu
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {customerOrders.map((order) => {
                const items = parseCustomerOrderItems(order.items);
                const status = order.status.replaceAll("-", " ");
                const statusClass = ["delivered", "completed"].includes(order.status)
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                  : ["rejected", "cancelled"].includes(order.status)
                  ? "border-rose-300 bg-rose-50 text-rose-800"
                  : "border-amber-300 bg-amber-50 text-amber-800";
                return (
                  <article key={order.id} className="overflow-hidden rounded-2xl border border-[#eadfce] bg-white shadow-[0_8px_24px_rgba(85,54,35,.06)]">
                    <header className="flex flex-col gap-3 border-b border-[#f2e7df] p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-serif text-lg font-bold text-[#2B1D14]">
                            Order #{order.order_number}
                          </h4>
                          <span className={`rounded-full border px-2.5 py-1 text-xs font-bold capitalize ${statusClass}`}>
                            {status}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-[#806c63]">{formatDate(order.created_at)}</p>
                        <p className="mt-2 break-all text-xs text-[#806c63]">
                          <span className="font-semibold text-[#5C4326]">Order ID: </span>{order.id}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2 text-xs font-semibold text-[#783C2D]">
                        <span className="rounded-lg bg-[#fff7ed] px-3 py-2 capitalize">
                          {order.order_type.replaceAll("-", " ")}
                        </span>
                        <span className="rounded-lg bg-[#fff7ed] px-3 py-2 capitalize">
                          {order.payment_method.replaceAll("_", " ")}
                        </span>
                      </div>
                    </header>

                    <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5">
                      <section className="min-w-0">
                        <h5 className="flex items-center gap-2 text-sm font-bold text-[#2B1D14]">
                          <ShoppingBag className="h-4 w-4 text-[#c96a2b]" />
                          Items ({items.length})
                        </h5>
                        {items.length ? (
                          <ul className="mt-2 space-y-2">
                            {items.map((item) => {
                              const options = orderItemOptions(item);
                              return (
                                <li key={item.id} className="rounded-xl bg-[#FAF7F2] p-3">
                                  <div className="flex min-w-0 items-start justify-between gap-3 text-sm">
                                    <span className="min-w-0 break-words font-semibold text-[#5C4326]">
                                      {item.quantity} × {item.name}
                                    </span>
                                    <span className="shrink-0 font-bold text-[#2B1D14]">
                                      {formatINR(item.itemTotalPaise / 100)}
                                    </span>
                                  </div>
                                  {options.length > 0 && (
                                    <p className="mt-1 break-words text-xs text-[#806c63]">{options.join(" · ")}</p>
                                  )}
                                  {item.specialInstructions && (
                                    <p className="mt-1 break-words text-xs text-[#806c63]">Note: {item.specialInstructions}</p>
                                  )}
                                </li>
                              );
                            })}
                          </ul>
                        ) : (
                          <p className="mt-2 text-sm text-[#806c63]">Item details unavailable.</p>
                        )}
                      </section>

                      <section className="rounded-xl border border-[#f0e5dc] p-3 sm:p-4">
                        <h5 className="flex items-center gap-2 text-sm font-bold text-[#2B1D14]">
                          <Receipt className="h-4 w-4 text-[#c96a2b]" />
                          Bill details
                        </h5>
                        <dl className="mt-3 space-y-2 text-sm">
                          <div className="flex justify-between gap-3"><dt className="text-[#806c63]">Subtotal</dt><dd className="font-medium">{formatINR(Number(order.subtotal_paise || 0) / 100)}</dd></div>
                          {Number(order.delivery_fee_paise) > 0 && <div className="flex justify-between gap-3"><dt className="text-[#806c63]">Delivery</dt><dd>{formatINR(Number(order.delivery_fee_paise) / 100)}</dd></div>}
                          {Number(order.packaging_fee_paise) > 0 && <div className="flex justify-between gap-3"><dt className="text-[#806c63]">Packaging</dt><dd>{formatINR(Number(order.packaging_fee_paise) / 100)}</dd></div>}
                          {Number(order.tax_paise) > 0 && <div className="flex justify-between gap-3"><dt className="text-[#806c63]">Tax</dt><dd>{formatINR(Number(order.tax_paise) / 100)}</dd></div>}
                          {Number(order.discount_paise) > 0 && <div className="flex justify-between gap-3 text-emerald-700"><dt>Discount</dt><dd>−{formatINR(Number(order.discount_paise) / 100)}</dd></div>}
                          {Number(order.delivery_tip_paise) > 0 && <div className="flex justify-between gap-3"><dt className="text-[#806c63]">Tip</dt><dd>{formatINR(Number(order.delivery_tip_paise) / 100)}</dd></div>}
                          <div className="flex justify-between gap-3 border-t border-[#eadfce] pt-2 text-base font-bold text-[#2B1D14]">
                            <dt>Total paid</dt><dd>{formatINR(Number(order.total_paise || 0) / 100)}</dd>
                          </div>
                        </dl>
                      </section>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Tab: Saved Addresses */}
      {activeTab === "addresses" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#eadfce] bg-gradient-to-r from-[#fffaf5] to-[#fff0dc] p-4 shadow-[0_8px_24px_rgba(85,54,35,.06)] sm:p-5">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[.18em] text-[#c96a2b]">Delivery locations</p>
              <h3 className="mt-1 font-serif text-xl font-bold text-[#2B1D14]">Saved Addresses <span className="text-[#c96a2b]">({savedAddresses.length})</span></h3>
            </div>
            <button
              onClick={() => { setAddressToEdit(undefined); setShowAddressModal(true); }}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-gradient-to-br from-[#d9792b] to-[#b7541e] px-3.5 text-xs font-bold text-white shadow-[0_8px_16px_-8px_rgba(164,76,24,.8)] transition-all hover:-translate-y-0.5 hover:from-[#c96a2b] hover:to-[#9d4217]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Address</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {savedAddresses.length === 0 && <div className="col-span-full rounded-3xl border border-dashed border-[#d9c29d] bg-gradient-to-br from-[#fffaf5] to-white p-7 text-center sm:p-10"><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#f9e5c5] text-[#c96a2b]"><MapPin className="h-7 w-7" /></div><h4 className="mt-4 font-serif text-xl font-bold text-[#2B1D14]">Add your first delivery address</h4><p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-[#806c63]">Save a precise map pin once and checkout becomes faster next time. We currently deliver only within 7 km of Cake Roven in Guntur.</p><button type="button" onClick={() => { setAddressToEdit(undefined); setShowAddressModal(true); }} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#c96a2b] px-5 text-xs font-bold text-white shadow-sm hover:bg-[#a94f20]"><Plus className="h-4 w-4" />Add delivery address</button></div>}
            {savedAddresses.map((addr) => (
              <div
                key={addr.id}
                className="group flex flex-col justify-between space-y-2 rounded-2xl border border-[#eadfce] bg-white p-4 shadow-[0_8px_24px_rgba(85,54,35,.06)] transition hover:-translate-y-0.5 hover:border-[#d2a66e]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#2B1D14] bg-[#FAF7F2] px-2 py-0.5 rounded-md border border-[#E8DCB8]">
                      {addr.tag}
                    </span>
                    {savedAddresses.length > 1 && (
                      <button
                        onClick={() => deleteAddress(addr.id)}
                        className="text-stone-300 hover:text-rose-600 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <p className="text-xs font-bold text-[#2B1D14] mt-2">
                    {addr.flat}
                  </p>
                  <p className="text-xs text-[#5C4326]">
                    {addr.street}, {addr.city} - {addr.pincode}
                  </p>
                  {addr.landmark && (
                    <p className="text-[10px] text-[#9A7B4F] mt-1">
                      Landmark: {addr.landmark}
                    </p>
                  )}
                </div>

                <div className="pt-2 border-t border-[#F5EFE6] flex items-center justify-between text-[11px]">
                  <span aria-hidden="true" className="hidden">
                    ✓ Verified Delivery Zone
                  </span>
                  <button
                    type="button"
                    onClick={() => { setAddressToEdit(addr); setShowAddressModal(true); }}
                    className="inline-flex items-center gap-1.5 text-[#c96a2b] font-bold hover:underline"
                  >
                    <Pencil className="h-3 w-3" /> Edit address
                  </button>
                </div>
                <p className="text-[10px] leading-4 text-[#846b65]">{addr.latitude != null && addr.longitude != null && STORE_CONFIG.googlePlaceVerified ? "Store service area verified" : addr.latitude != null && addr.longitude != null ? "Demo pin saved · live coverage unverified" : "Delivery pin not verified"}</p>
                <button type="button" onClick={() => setDefaultAddress(addr.id)} aria-pressed={Boolean(addr.isDefault)} className="min-h-10 rounded-lg border border-[#ead3d6] px-3 text-[10px] font-semibold text-[#783C2D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]">{addr.isDefault ? "Default address" : "Set as default"}</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Digital Stamp Card Loyalty */}
      {activeTab === "stamps" && (
        <div className="max-w-3xl rounded-3xl border border-[#f3c4cf] bg-white p-6 shadow-subtle sm:p-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#f3c4cf] bg-[#fff0f4] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#D54F62]"><Gift className="h-3.5 w-3.5" /> The Sweet Club</span>
          <h3 className="mt-3 font-serif text-2xl font-bold text-[#783C2D]">Your loyalty progress</h3>
          {loyaltyLoading ? <div className="mt-5 rounded-2xl bg-[#fff7f8] p-5 text-sm text-[#7A5E38]">Loading your live CRM loyalty details...</div> : loyaltyError ? <div className="mt-5 rounded-2xl border border-[#f1c5cb] bg-[#fff3f5] p-5"><p className="text-sm font-semibold text-[#a33f4d]">{loyaltyError}</p><button type="button" onClick={() => setLoyaltyRetry((value) => value + 1)} className="mt-3 min-h-10 rounded-full bg-[#D54F62] px-4 text-xs font-bold text-white">Retry loyalty lookup</button></div> : loyaltyCard ? <>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-[#fff7f8] p-4"><p className="text-[10px] font-bold uppercase tracking-[.14em] text-[#a88780]">Member code</p><p className="mt-2 text-lg font-bold text-[#783C2D]">{loyaltyCard.memberCode}</p></div>
              <div className="rounded-2xl bg-[#fff7f8] p-4"><p className="text-[10px] font-bold uppercase tracking-[.14em] text-[#a88780]">Current stamps</p><p className="mt-2 text-lg font-bold text-[#D54F62]">{loyaltyCard.currentStamps} / 12</p></div>
              <div className="rounded-2xl bg-[#fff7f8] p-4"><p className="text-[10px] font-bold uppercase tracking-[.14em] text-[#a88780]">Rewards unlocked</p><p className="mt-2 text-lg font-bold text-[#783C2D]">{loyaltyCard.totalRewards}</p></div>
            </div>
            <div className="mt-5 h-3 overflow-hidden rounded-full bg-[#f7e4e7]" aria-label={`${loyaltyCard.currentStamps} of 12 stamps collected`}><div className="h-full rounded-full bg-[#D54F62] transition-all" style={{ width: `${Math.min(100, (loyaltyCard.currentStamps / 12) * 100)}%` }} /></div>
            <p className="mt-2 text-xs leading-5 text-[#7A5E38]">Live loyalty details loaded from the Cake Roven CRM. Your next reward unlocks at 12 stamps.</p>
          </> : <>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[#7A5E38]">Sign in with your registered mobile number to load your live stamps and rewards from the Cake Roven CRM.</p>
            <Link href="/login" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#D54F62] px-5 text-sm font-semibold text-white transition hover:bg-[#c74458] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] focus-visible:ring-offset-2">Find my loyalty account <ChevronRight className="h-4 w-4" /></Link>
          </>}
          <Link href="/rewards" className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-full border border-[#D54F62] px-4 text-xs font-semibold text-[#D54F62] transition hover:bg-[#fff3f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]">View The Sweet Club rules <ChevronRight className="h-4 w-4" /></Link>
        </div>
      )}

      {/* Tab: Liked / Favorites Wishlist */}
      {activeTab === "favorites" && (
        <div className="space-y-4">
          <div>
            <h3 className="font-serif text-lg font-bold text-[#2B1D14]">
              Your Favorite Artisan Dishes ({favoriteItems.length})
            </h3>
            <p className="text-xs text-[#7A5E38]">
              Your bookmarked roasts, pizzas, and desserts for quick re-ordering.
            </p>
          </div>

          {favoriteItems.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center border border-[#E8DCB8] space-y-3">
              <Heart className="w-10 h-10 text-[#D4C29A] mx-auto" />
              <h4 className="font-serif text-base font-bold text-[#2B1D14]">
                No Favorites Yet
              </h4>
              <p className="text-xs text-[#7A5E38]">
                Tap the heart icon on any dish in the menu to save your beloved craft items here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
              {favoriteItems.map((item) => (
                <FoodCard
                  key={item.id}
                  item={item}
                  onOpenDetails={(i) => setActiveModalItem(i)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab: Help & Support Live Concierge */}
      {activeTab === "support" && (
        <div className="max-w-2xl space-y-4">
          <div className="bg-white rounded-3xl border border-[#E8DCB8] shadow-subtle overflow-hidden flex flex-col h-[min(68dvh,500px)]">
            {/* Chat Header */}
            <div className="p-4 bg-[#2B1D14] text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center font-bold">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-serif text-sm font-bold text-white">
                    Cake Roven Concierge
                  </h4>
                  <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Support Assistant · Call +91 99858 95175 for live orders
                  </span>
                </div>
              </div>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAF7F2]">
              {supportChat.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.sender === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[80%] p-3 rounded-2xl text-xs ${
                      msg.sender === "user"
                        ? "bg-[#DD6B20] text-white rounded-br-xs shadow-xs"
                        : "bg-white text-[#2B1D14] border border-[#E8DCB8] rounded-bl-xs shadow-xs"
                    }`}
                  >
                    <p className="leading-relaxed">{msg.text}</p>
                    <span
                      className={`text-[9px] mt-1 block text-right ${
                        msg.sender === "user" ? "text-white/70" : "text-[#9A7B4F]"
                      }`}
                    >
                      {formatDate(msg.timestamp)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Chat Input */}
            <form
              onSubmit={handleSendChat}
              className="p-3 bg-white border-t border-[#E8DCB8] flex items-center gap-2"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask a general question…"
                className="min-h-11 flex-1 text-base sm:text-xs px-3.5 py-2.5 rounded-xl border border-[#E8DCB8] outline-none bg-[#FAF7F2] focus:border-[#DD6B20]"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="w-11 h-11 rounded-xl bg-[#2B1D14] hover:bg-[#3D2A17] text-white flex items-center justify-center transition-all active:scale-95"
              >
                <Send className="w-4 h-4 text-amber-300" />
              </button>
            </form>
          </div>
        </div>
      )}
      </>
      )}

      {/* Modals */}
      {showAddressModal && (
        <AddressSelectorModal addressToEdit={addressToEdit} onClose={() => { setShowAddressModal(false); setAddressToEdit(undefined); }} />
      )}
      <FoodDetailModal
        item={activeModalItem}
        onClose={() => setActiveModalItem(null)}
      />
      {selectedReviewOrder && (
        <ReviewModal
          order={selectedReviewOrder}
          onClose={() => setSelectedReviewOrder(null)}
        />
      )}
    </div>
  );
}
