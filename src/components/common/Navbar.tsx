"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { formatINR } from "@/lib/utils";
import { useCartStore } from "@/store/cart-store";
import { useCafeStore } from "@/store/cafe-store";
import { useUserStore } from "@/store/user-store";
import {
  BookOpen,
  Cake,
  ChevronDown,
  Gift,
  Home,
  MessageCircle,
  MapPin,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  User,
  UserCheck,
  UtensilsCrossed,
  X,
} from "lucide-react";

const announcements = [
  "₹50 OFF on orders ₹399–₹999 · ROVEN50",
  "₹125 OFF on orders above ₹999 · ROVEN125",
  "Free delivery on orders above ₹500",
] as const;

const AddressSelectorModal = dynamic(
  () => import("@/components/modal/AddressSelectorModal").then((mod) => mod.AddressSelectorModal),
  { ssr: false }
);

export function Navbar() {
  const pathname = usePathname();
  const [hasMounted, setHasMounted] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileAccountOpen, setMobileAccountOpen] = useState(false);
  const [bagBumped, setBagBumped] = useState(false);
  const [announcementIndex, setAnnouncementIndex] = useState(0);
  const accountRef = useRef<HTMLDivElement>(null);
  const accountButtonRef = useRef<HTMLButtonElement>(null);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);
  const mobileDrawerRef = useRef<HTMLElement>(null);
  const previousItemCount = useRef<number | null>(null);

  const rawItemCount = useCartStore((state) => state.items.reduce((total, item) => total + item.quantity, 0));
  const rawCartTotal = useCartStore((state) => state.items.reduce((total, item) => total + item.itemTotal, 0));
  const setCartDrawerOpen = useCartStore((state) => state.setCartDrawerOpen);
  const selectedAddressTag = useUserStore((state) => {
    const addr = state.savedAddresses.find((a) => a.id === state.selectedAddressId) ?? state.savedAddresses[0];
    return addr?.tag ?? "";
  });
  const selectedAddressCity = useUserStore((state) => {
    const addr = state.savedAddresses.find((a) => a.id === state.selectedAddressId) ?? state.savedAddresses[0];
    return addr?.city ?? "";
  });
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);
  const city = useCafeStore((state) => state.city);
  const tagline = useCafeStore((state) => state.tagline);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setAnnouncementIndex((index) => (index + 1) % announcements.length);
    }, 3500);
    return () => window.clearInterval(timer);
  }, []);

  const itemCount = hasMounted ? rawItemCount : 0;
  const cartTotal = hasMounted ? rawCartTotal : 0;

  useEffect(() => {
    if (!hasMounted) return;
    if (previousItemCount.current === null) {
      previousItemCount.current = itemCount;
      return;
    }
    if (itemCount > previousItemCount.current) {
      setBagBumped(true);
      const timer = window.setTimeout(() => setBagBumped(false), 380);
      previousItemCount.current = itemCount;
      return () => window.clearTimeout(timer);
    }
    previousItemCount.current = itemCount;
  }, [hasMounted, itemCount]);

  useEffect(() => {
    if (!accountOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!accountRef.current?.contains(event.target as Node)) setAccountOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setAccountOpen(false);
        accountButtonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [accountOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        mobileMenuButtonRef.current?.focus();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = mobileDrawerRef.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    mobileDrawerRef.current?.querySelector<HTMLElement>("button, a[href]")?.focus();
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  useEffect(() => {
    setAccountOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  const isAdmin = pathname.startsWith("/admin");

  const desktopNavClass = (active: boolean) =>
    `group relative inline-flex min-h-10 shrink-0 items-center whitespace-nowrap rounded-full px-2 xl:px-2.5 text-[11.5px] xl:text-[12px] tracking-[-.01em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] ${active ? "font-bold text-[#783C2D]" : "font-semibold text-[#725c55] hover:text-[#783C2D]"}`;

  const navUnderline = (active: boolean) => (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-2 bottom-0.5 h-[2.5px] origin-center rounded-full bg-[#D54F62] transition-transform duration-200 ${
        active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-75"
      }`}
    />
  );

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-[#f0e2e4] bg-white/95 backdrop-blur-md shadow-[0_8px_24px_-22px_rgba(74,37,44,.5)]">
        <div className="bg-[#783C2D] text-[#F0F1CA]">
          <div className="mx-auto flex h-8 max-w-[1320px] items-center justify-center gap-2 px-2 text-center text-[10px] font-medium tracking-[.025em] sm:h-[34px] sm:text-[11px]">
            <Gift className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span
              key={announcements[announcementIndex]}
              className="truncate animate-roven-announcement"
              aria-live="polite"
            >
              {announcements[announcementIndex]}
            </span>
          </div>
        </div>

        <div className="mx-auto max-w-[1320px] px-3 sm:px-5 lg:px-6">
          <div className="relative mx-auto border-transparent bg-transparent px-0.5">
            <div className="hidden h-[78px] items-center gap-2 lg:grid lg:grid-cols-[auto_minmax(0,1fr)_auto] xl:gap-3">
              <Link href="/" prefetch={true} aria-label="Cake Roven home" className="flex shrink-0 items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] focus-visible:ring-offset-2">
                <span className="relative block h-[50px] w-[42px]">
                  <Image src="/cake-roven-logo.jpeg" alt="Cake Roven" fill sizes="42px" loading="eager" className="object-contain" />
                </span>
                <span className="block leading-tight">
                  <span className="block whitespace-nowrap font-serif text-[14px] font-bold tracking-[.1em] text-[#783C2D]">CAKE ROVEN</span>
                  <span className="mt-1 block whitespace-nowrap text-[8px] font-semibold uppercase tracking-[.13em] text-[#ad8585]">Bakery · Cafe · Celebrations</span>
                </span>
              </Link>

              <nav aria-label="Main navigation" className="flex min-w-0 items-center justify-center gap-0.5">
                <Link href="/" prefetch={true} aria-current={pathname === "/" ? "page" : undefined} className={desktopNavClass(pathname === "/")}>
                  Home
                  {navUnderline(pathname === "/")}
                </Link>
                <Link href="/menu" prefetch={true} aria-current={pathname === "/menu" ? "page" : undefined} className={desktopNavClass(pathname === "/menu")}>
                  <UtensilsCrossed aria-hidden="true" className="mr-1.5 h-3.5 w-3.5 text-[#D54F62]" />Food Menu
                  {navUnderline(pathname === "/menu")}
                </Link>
                <Link href="/cakes" prefetch={true} aria-current={pathname.startsWith("/cakes") ? "page" : undefined} className={desktopNavClass(pathname.startsWith("/cakes"))}>
                  <Cake aria-hidden="true" className="mr-1.5 h-3.5 w-3.5 text-[#D54F62]" />Cakes
                  {navUnderline(pathname.startsWith("/cakes"))}
                </Link>
                <Link href="/our-story" aria-current={pathname === "/our-story" ? "page" : undefined} className={desktopNavClass(pathname === "/our-story")}>
                  Our Story
                  {navUnderline(pathname === "/our-story")}
                </Link>
                <Link href="/reviews" aria-current={pathname.startsWith("/reviews") ? "page" : undefined} className={desktopNavClass(pathname.startsWith("/reviews"))}>
                  Reviews
                  {navUnderline(pathname.startsWith("/reviews"))}
                </Link>
                <Link href="/rewards" aria-label="Rewards" title="Rewards" aria-current={pathname === "/rewards" ? "page" : undefined} className={`${desktopNavClass(pathname === "/rewards")} gap-1 text-[#D54F62]`}>
                  <Gift aria-hidden="true" className="h-3.5 w-3.5" />Rewards
                  {navUnderline(pathname === "/rewards")}
                </Link>
                <Link href="/party-hall" aria-current={pathname.startsWith("/party-hall") ? "page" : undefined} className={desktopNavClass(pathname.startsWith("/party-hall"))}>
                  Party Hall
                  {navUnderline(pathname.startsWith("/party-hall"))}
                </Link>
                <Link href="/contact" aria-current={pathname === "/contact" ? "page" : undefined} className={desktopNavClass(pathname === "/contact")}>
                  Contact
                  {navUnderline(pathname === "/contact")}
                </Link>
              </nav>

              <div className="flex shrink-0 items-center justify-end gap-1">
                <button
                  type="button"
                  onClick={() => setShowAddressModal(true)}
                  className="group flex min-h-10 max-w-[130px] items-center gap-2 rounded-full border border-[#f2e3e5] bg-[#fffafa] px-2.5 text-left transition hover:border-[#edcbd1] hover:bg-[#FFF3F5] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]"
                  aria-label={selectedAddressTag ? `Delivery location: ${selectedAddressTag}, ${selectedAddressCity}. Change location.` : "Choose delivery location"}
                >
                  <MapPin className="h-[17px] w-[17px] shrink-0 text-[#D54F62] transition-transform group-hover:-translate-y-0.5" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[8px] font-semibold uppercase tracking-[.12em] text-[#a6877f]">Deliver to</span>
                    <span className="block truncate text-[11px] font-semibold text-[#783C2D]">{(hasMounted && selectedAddressTag) || city || "Guntur"}</span>
                  </span>
                  <ChevronDown className="h-3 w-3 shrink-0 text-[#b99da0]" />
                </button>
                <Link href="/search" aria-label="Search menu" title="Search menu" className="flex h-10 w-10 items-center justify-center rounded-full text-[#725c55] transition-colors hover:bg-[#FFF3F5] hover:text-[#D54F62] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]">
                  <Search className="h-[17px] w-[17px]" />
                </Link>

                <div ref={accountRef} className="relative">
                  <button
                    ref={accountButtonRef}
                    type="button"
                    onClick={() => setAccountOpen((open) => !open)}
                    aria-label="Account options"
                    aria-expanded={accountOpen}
                    aria-haspopup="true"
                    className={`flex h-10 w-10 items-center justify-center rounded-full transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] ${accountOpen ? "bg-[#FFF3F5] text-[#D54F62]" : "text-[#725c55] hover:bg-[#FFF3F5] hover:text-[#D54F62]"}`}
                  >
                    {hasMounted && isAuthenticated ? <UserCheck aria-hidden="true" className="h-[18px] w-[18px] text-[#D54F62]" /> : <User aria-hidden="true" className="h-[18px] w-[18px]" />}
                  </button>
                  {accountOpen && (
                    <div className="absolute right-0 top-[calc(100%+10px)] z-[70] w-56 rounded-2xl border border-[#efd6da] bg-white p-2.5 shadow-[0_18px_45px_-24px_rgba(74,37,44,.45)] transition-all duration-150">
                      <p className="px-3 pb-2 pt-1 text-[10px] font-bold uppercase tracking-[.16em] text-[#ad8585]">Your Cake Roven</p>
                      <Link href={isAuthenticated ? "/profile" : "/login"} onClick={() => setAccountOpen(false)} className="flex min-h-10 items-center gap-2.5 rounded-xl px-3 text-sm font-semibold text-[#783C2D] transition hover:bg-[#FFF3F5]">
                        <User className="h-4 w-4 text-[#D54F62]" />{isAuthenticated ? "My account" : "Sign in / Create account"}
                      </Link>
                      <Link href="/orders" onClick={() => setAccountOpen(false)} className="flex min-h-10 items-center gap-2.5 rounded-xl px-3 text-sm font-semibold text-[#783C2D] transition hover:bg-[#FFF3F5]">
                        <ShoppingBag className="h-4 w-4 text-[#D54F62]" />My orders
                      </Link>
                      <div className="my-1 border-t border-[#f3e7e8]" />
                      <Link href="/admin" onClick={() => setAccountOpen(false)} aria-current={isAdmin ? "page" : undefined} className="flex min-h-10 items-center gap-2.5 rounded-xl px-3 text-sm font-semibold text-[#783C2D] transition hover:bg-[#FFF3F5]">
                        <ShieldCheck className="h-4 w-4 text-[#D54F62]" />Staff portal
                      </Link>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  data-cart-target="true"
                  onClick={() => setCartDrawerOpen(true)}
                  aria-label={`Open shopping bag, ${itemCount} items${itemCount > 0 ? `, ${formatINR(cartTotal)}` : ""}`}
                  title="Shopping bag"
                  className={`relative ml-1 inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#D54F62] px-3.5 text-white shadow-[0_8px_18px_-12px_rgba(213,79,98,.75)] transition-all hover:scale-[1.03] hover:bg-[#c5485a] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] focus-visible:ring-offset-2 ${bagBumped ? "animate-roven-bag-bump" : ""}`}
                >
                  <ShoppingBag className="h-[17px] w-[17px]" />
                  <span className="text-xs font-semibold">{itemCount > 0 ? formatINR(cartTotal) : "Bag"}</span>
                  {itemCount > 0 && <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-white bg-[#F0F1CA] px-1 text-[9px] font-extrabold leading-none text-[#783C2D]">{itemCount}</span>}
                </button>
              </div>
            </div>

            <div className="lg:hidden">
              <div className="relative grid h-[54px] grid-cols-[1fr_auto_1fr] items-center">
                <button ref={mobileMenuButtonRef} type="button" onClick={() => setMobileOpen(true)} aria-label="Open navigation" aria-expanded={mobileOpen} className="flex h-11 w-11 items-center justify-center justify-self-start rounded-full text-[#783C2D] transition hover:bg-[#FFF3F5] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]">
                  <Menu className="h-5 w-5" />
                </button>
                <Link href="/" prefetch={true} aria-label="Cake Roven home" className="flex h-12 w-11 items-center justify-center justify-self-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]">
                  <span className="relative block h-11 w-[38px]">
                    <Image src="/cake-roven-logo.jpeg" alt="Cake Roven" fill sizes="38px" loading="eager" className="object-contain" />
                  </span>
                </Link>
                <button type="button" data-cart-target="true" onClick={() => setCartDrawerOpen(true)} aria-label={`Open shopping bag, ${itemCount} items`} className={`relative flex h-11 w-11 items-center justify-center justify-self-end rounded-full bg-[#D54F62] text-white shadow-[0_7px_16px_-12px_rgba(213,79,98,.85)] transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] focus-visible:ring-offset-2 ${bagBumped ? "animate-roven-bag-bump" : ""}`}>
                  <ShoppingBag className="h-[18px] w-[18px]" />
                  {itemCount > 0 && <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-white bg-[#F0F1CA] px-1 text-[9px] font-extrabold text-[#783C2D]">{itemCount}</span>}
                </button>
              </div>
              <div className="flex items-center gap-2 pb-2">
                <button type="button" onClick={() => setShowAddressModal(true)} aria-label={selectedAddressTag ? `Deliver to ${selectedAddressTag}, ${selectedAddressCity}. Change location.` : "Choose delivery location"} className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-xl border border-[#f1e2e4] bg-white px-2.5 text-left transition active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]">
                  <MapPin className="h-4 w-4 shrink-0 text-[#D54F62]" />
                  <span className="min-w-0 flex-1 truncate text-xs font-semibold text-[#783C2D]">{hasMounted && selectedAddressTag ? `${selectedAddressTag} · ${selectedAddressCity}` : "Guntur · Choose delivery location"}</span>
                  <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#ad8585]" />
                </button>
                <Link href="/search" prefetch={true} aria-label="Search menu" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#f1e2e4] bg-white text-[#D54F62] transition hover:bg-[#FFF3F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]">
                  <Search className="h-[17px] w-[17px]" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => { setMobileOpen(false); mobileMenuButtonRef.current?.focus(); }}
            className="absolute inset-0 h-full w-full bg-[#36242a]/35 backdrop-blur-[2px] transition-opacity duration-200"
          />
          <aside
            ref={mobileDrawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="absolute inset-y-0 left-0 flex w-[min(88vw,360px)] flex-col overflow-y-auto rounded-r-[1.75rem] border-r border-[#efd6da] bg-white px-5 pb-6 pt-[max(env(safe-area-inset-top),1.25rem)] shadow-[16px_0_45px_-26px_rgba(58,32,38,.4)] transition-transform duration-200"
          >
            <div className="flex items-center justify-between border-b border-[#f3e7e8] pb-4">
              <Link href="/" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5">
                <span className="relative block h-12 w-10"><Image src="/cake-roven-logo.jpeg" alt="Cake Roven" fill sizes="40px" className="object-contain" /></span>
                <span className="font-serif text-lg font-semibold text-[#783C2D]">Cake Roven</span>
              </Link>
              <button type="button" onClick={() => { setMobileOpen(false); mobileMenuButtonRef.current?.focus(); }} aria-label="Close navigation" className="flex h-10 w-10 items-center justify-center rounded-full text-[#783C2D] transition hover:bg-[#FFF3F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]"><X className="h-5 w-5" /></button>
            </div>
            <div className="mt-5 flex items-center gap-2 rounded-2xl bg-[#FFF3F5] p-3 text-xs text-[#783C2D]">
              <MapPin className="h-4 w-4 shrink-0 text-[#D54F62]" />
              <span className="min-w-0 flex-1 truncate">{hasMounted && selectedAddressTag ? `${selectedAddressTag} · ${selectedAddressCity}` : "Choose a delivery location"}</span>
              <button type="button" onClick={() => { setMobileOpen(false); setShowAddressModal(true); }} className="font-bold text-[#D54F62] underline underline-offset-2">Change</button>
            </div>
            <nav aria-label="Main navigation" className="mt-5 space-y-1">
              <Link href="/" onClick={() => setMobileOpen(false)} aria-current={pathname === "/" ? "page" : undefined} className="flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-[#783C2D] transition hover:bg-[#FFF3F5]"><Home aria-hidden="true" className="h-4 w-4 text-[#D54F62]" />Home</Link>
              <Link href="/menu" onClick={() => setMobileOpen(false)} aria-current={pathname === "/menu" ? "page" : undefined} className="flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-[#783C2D] transition hover:bg-[#FFF3F5]"><UtensilsCrossed aria-hidden="true" className="h-4 w-4 text-[#D54F62]" />Food Menu</Link>
              <Link href="/cakes" onClick={() => setMobileOpen(false)} aria-current={pathname.startsWith("/cakes") ? "page" : undefined} className="flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-[#783C2D] transition hover:bg-[#FFF3F5]"><Cake aria-hidden="true" className="h-4 w-4 text-[#D54F62]" />Cakes</Link>
              <Link href="/our-story" onClick={() => setMobileOpen(false)} aria-current={pathname === "/our-story" ? "page" : undefined} className="flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-[#783C2D] transition hover:bg-[#FFF3F5]"><BookOpen aria-hidden="true" className="h-4 w-4 text-[#D54F62]" />Our Story</Link>
              <Link href="/reviews" onClick={() => setMobileOpen(false)} aria-current={pathname.startsWith("/reviews") ? "page" : undefined} className="flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-[#783C2D] transition hover:bg-[#FFF3F5]"><MessageCircle aria-hidden="true" className="h-4 w-4 text-[#D54F62]" />Customer reviews</Link>
              <Link href="/rewards" onClick={() => setMobileOpen(false)} aria-current={pathname === "/rewards" ? "page" : undefined} className="flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-[#783C2D] transition hover:bg-[#FFF3F5]"><Gift aria-hidden="true" className="h-4 w-4 text-[#D54F62]" />Rewards</Link>
              <Link href="/party-hall" onClick={() => setMobileOpen(false)} aria-current={pathname.startsWith("/party-hall") ? "page" : undefined} className="flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-[#783C2D] transition hover:bg-[#FFF3F5]"><Sparkles aria-hidden="true" className="h-4 w-4 text-[#D54F62]" />Party Hall</Link>
              <Link href="/contact" onClick={() => setMobileOpen(false)} aria-current={pathname === "/contact" ? "page" : undefined} className="flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-[#783C2D] transition hover:bg-[#FFF3F5]"><MapPin aria-hidden="true" className="h-4 w-4 text-[#D54F62]" />Contact &amp; Location</Link>
              <Link href="/orders" onClick={() => setMobileOpen(false)} aria-current={pathname === "/orders" ? "page" : undefined} className="flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-[#783C2D] transition hover:bg-[#FFF3F5]"><ShoppingBag aria-hidden="true" className="h-4 w-4 text-[#D54F62]" />My Orders</Link>
              <Link href="/search" onClick={() => setMobileOpen(false)} aria-current={pathname === "/search" ? "page" : undefined} className="flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-[#783C2D] transition hover:bg-[#FFF3F5]"><Search aria-hidden="true" className="h-4 w-4 text-[#D54F62]" />Search menu</Link>
            </nav>
            <div className="mt-4 border-t border-[#f3e7e8] pt-3">
              <button type="button" onClick={() => setMobileAccountOpen((open) => !open)} aria-expanded={mobileAccountOpen} className="flex min-h-12 w-full items-center justify-between rounded-xl px-3 text-sm font-semibold text-[#783C2D] transition hover:bg-[#FFF3F5]">
                <span className="flex items-center gap-3"><User className="h-4 w-4 text-[#D54F62]" />Account</span>
                <ChevronDown className={`h-4 w-4 text-[#ad8585] transition-transform ${mobileAccountOpen ? "rotate-180" : ""}`} />
              </button>
              {mobileAccountOpen && (
                <div className="pl-10">
                  <Link href={isAuthenticated ? "/profile" : "/login"} onClick={() => setMobileOpen(false)} className="flex min-h-10 items-center text-sm text-[#725c55] hover:text-[#D54F62]">{isAuthenticated ? "My account" : "Sign in / Create account"}</Link>
                  <Link href="/admin" onClick={() => setMobileOpen(false)} className="flex min-h-10 items-center gap-2 text-sm text-[#725c55] hover:text-[#D54F62]"><ShieldCheck className="h-4 w-4" />Staff portal</Link>
                </div>
              )}
            </div>
            <div className="mt-auto pt-6 text-[10px] font-medium uppercase tracking-[.15em] text-[#ad8f88]">{tagline} · {city}</div>
          </aside>
        </div>
      )}

      {showAddressModal && <AddressSelectorModal onClose={() => setShowAddressModal(false)} />}
    </>
  );
}
