"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useUserStore } from "@/store/user-store";
import { useOrderStore } from "@/store/order-store";
import { useCartStore } from "@/store/cart-store";
import { useMenuCatalog } from "@/store/menu-override-store";
import { FoodCard } from "@/components/common/FoodCard";
import { FoodDetailModal } from "@/components/modal/FoodDetailModal";
import { AddressSelectorModal } from "@/components/modal/AddressSelectorModal";
import { ReviewModal } from "@/components/modal/ReviewModal";
import { formatDate } from "@/lib/utils";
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
  Star,
  CheckCircle2,
  Gift,
  UserRound,
  Phone,
  Pencil,
} from "lucide-react";

type ProfileTab = "addresses" | "stamps" | "favorites" | "support";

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

  const { orders } = useOrderStore();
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
    <div className="profile-page mx-auto max-w-5xl space-y-6 px-3 py-5 pb-[calc(5.75rem+env(safe-area-inset-bottom))] sm:px-6 sm:py-8 sm:pb-8 lg:px-8">
      {/* Account status remains explicit until a production authentication service is connected. */}
      <div className="relative overflow-hidden rounded-[2rem] border border-[#ead7c5] bg-gradient-to-br from-[#3a251b] via-[#2B1D14] to-[#1f1510] p-5 text-white shadow-[0_20px_50px_rgba(43,29,20,.22)] sm:p-8">
        <div className="pointer-events-none absolute -right-14 -top-20 h-52 w-52 rounded-full border border-[#e5bf7e]/25" />
        <div className="pointer-events-none absolute -bottom-24 right-20 h-48 w-48 rounded-full bg-[#c96a2b]/10 blur-2xl" />
        <div className="relative flex flex-col items-center gap-4 text-center sm:flex-row sm:items-start sm:gap-5 sm:text-left">
          <div className="relative grid h-[4.5rem] w-[4.5rem] shrink-0 place-items-center rounded-[1.35rem] border border-[#f6d898] bg-gradient-to-br from-[#ffe7ad] to-[#dcae62] text-[#783C2D] shadow-[0_8px_20px_rgba(0,0,0,.2)] sm:h-20 sm:w-20"><UserRound className="h-8 w-8 sm:h-9 sm:w-9" strokeWidth={1.6} /><span className="absolute -bottom-1.5 -right-1.5 h-4 w-4 rounded-full border-2 border-[#2B1D14] bg-[#74c69d]" /></div>
          <div className="space-y-1">
          <p className="text-[9px] font-bold uppercase tracking-[.22em] text-[#e5bf7e]">Cake Roven member</p>
          <div className="flex items-center justify-center gap-2 sm:justify-start">
              <h2 className="max-w-full truncate font-serif text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {isAuthenticated ? (profile.name || "Your Cake Roven account") : "Your Cake Roven account"}
              </h2>
            </div>
            <p className="text-xs text-[#E8DCB8]">{profile.phone} • {profile.email}</p>
            {isAuthenticated && <label className="mt-2 inline-flex items-center gap-2 text-[10px] text-[#d8bfa3]">Date of birth
              <input type="date" value={profile.dob || ""} onChange={(event) => updateProfile({ dob: event.target.value })} className="min-h-9 rounded-lg border border-white/20 bg-white/10 px-2 text-base text-white outline-none sm:text-xs" />
            </label>}
          </div>
        </div>
        <p className="relative mt-5 max-w-2xl text-xs leading-5 text-[#ead9c4] sm:ml-[6.25rem]">{isAuthenticated ? "Your account details, addresses, favourites and rewards are saved in this browser." : "Save your details, delivery locations, favourites and rewards for a smoother Cake Roven experience."}</p>
        <div className="relative mt-5 flex items-center justify-center gap-3 sm:ml-[6.25rem] sm:justify-start">
          {isAuthenticated ? <button type="button" onClick={signOut} className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[#fffaf2] px-4 text-xs font-bold text-[#783C2D] shadow-sm transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e5bf7e]">Sign out</button> : <Link href="/login" className="inline-flex min-h-10 items-center justify-center rounded-xl bg-[#c96a2b] px-4 text-xs font-bold text-white shadow-sm transition hover:bg-[#a94f20]">Sign in / Create account</Link>}
          <span className="text-[10px] font-semibold text-[#d8bfa3]">Secure account space</span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
        {[{ label: "Addresses", value: savedAddresses.length, icon: MapPin }, { label: "Stamps", value: loyaltyCard?.currentStamps ?? 0, icon: Gift }, { label: "Rewards", value: loyaltyCard?.totalRewards ?? 0, icon: Star }, { label: "Liked dishes", value: favoriteItems.length, icon: Heart }].map((stat) => { const Icon = stat.icon; return <div key={stat.label} className="rounded-2xl border border-[#eadfce] bg-white p-3 shadow-[0_6px_18px_rgba(85,54,35,.05)] sm:p-4"><Icon className="h-4 w-4 text-[#c96a2b]" /><p className="mt-2 text-lg font-bold text-[#2B1D14]">{stat.value}</p><p className="text-[9px] font-semibold leading-3 text-[#8b7367] sm:text-[10px]">{stat.label}</p></div>; })}
      </div>

      {/* Account Navigation Tabs */}
      <div className="no-scrollbar mt-5 flex items-center gap-2 overflow-x-auto border-b border-[#eadfce] pb-2">
        {[
          { id: "addresses" as ProfileTab, label: "Saved Addresses", icon: MapPin },
          { id: "stamps" as ProfileTab, label: "Rewards", icon: Gift },
          { id: "favorites" as ProfileTab, label: `Liked Dishes (${favoriteItems.length})`, icon: Heart },
          { id: "support" as ProfileTab, label: "Help & Support Chat", icon: MessageSquare },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold shrink-0 transition-all border ${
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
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
                    Browser demo - automated replies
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
