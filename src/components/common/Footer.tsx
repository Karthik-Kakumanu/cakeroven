"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUp, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { STORE_CONFIG, STORE_MAP_URL } from "@/store/store-config";
import { PwaInstallButton } from "@/components/common/PwaInstallButton";

const directions = STORE_MAP_URL;
const whatsappNumber = "7901311317";
const callNumber = "8897925715";
const whatsapp = `https://wa.me/91${whatsappNumber}`;

export function Footer() {
  return <footer className="relative mt-0 overflow-hidden bg-[#241713] pb-[calc(4.75rem+env(safe-area-inset-bottom))] text-[#f8f1e8] md:pb-20 xl:pb-0">
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#d9b781]/50 to-transparent" />
    <div className="mx-auto max-w-7xl px-5 pb-7 pt-12 sm:px-8 sm:pt-14">
      <div className="grid grid-cols-2 gap-9 lg:grid-cols-[1.25fr_.8fr_.9fr_1.2fr] lg:gap-10">
        <section aria-labelledby="footer-brand-title" className="col-span-2 max-w-sm lg:col-span-1">
          <div className="flex items-center gap-3"><span className="relative block h-14 w-14 shrink-0 rounded-xl bg-white p-1.5"><Image src="/logo.png" alt="Cake Roven" fill sizes="56px" className="object-contain" /></span><div><h2 id="footer-brand-title" className="font-serif text-xl font-semibold text-white">Cake Roven</h2><p className="mt-1 text-[9px] uppercase tracking-[.18em] text-[#e3c89e]">Bakery · Café · Celebrations</p></div></div>
          <p className="mt-4 text-sm leading-6 text-[#d6c8bd]">Good food, handcrafted cakes and moments made to share in Guntur.</p>
        </section>
        <nav aria-label="Discover Cake Roven"><h3 className="text-[10px] font-semibold uppercase tracking-[.2em] text-[#e3c89e]">Discover</h3><ul className="mt-4 space-y-2.5">{[{ href: "/menu", label: "Food Menu" }, { href: "/cakes", label: "Cake Studio" }, { href: "/party-hall", label: "Party Hall" }, { href: "/our-story", label: "Our Story" }, { href: "/contact", label: "Contact Us" }].map((item) => <li key={item.href}><Link href={item.href} className="inline-flex min-h-8 items-center text-sm text-[#d6c8bd] transition hover:text-white focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f1dfbd]">{item.label}</Link></li>)}</ul></nav>
        <nav aria-label="Customer care"><h3 className="text-[10px] font-semibold uppercase tracking-[.2em] text-[#e3c89e]">Customer Care</h3><ul className="mt-4 space-y-2.5">{[{ href: "/profile", label: "My Account" }, { href: "/orders", label: "Track Order" }, { href: "/delivery-info", label: "Delivery Information" }, { href: "/terms", label: "Terms & Conditions" }, { href: "/privacy-policy", label: "Privacy Policy" }, { href: "/refund-policy", label: "Refund Policy" }, { href: "/cancellation-policy", label: "Cancellation Policy" }, { href: "/reviews", label: "Guest Reviews" }].map((item) => <li key={item.href}><Link href={item.href} className="inline-flex min-h-8 items-center text-sm text-[#d6c8bd] transition hover:text-white focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f1dfbd]">{item.label}</Link></li>)}</ul></nav>
        <section aria-labelledby="footer-connect-title"><h3 id="footer-connect-title" className="text-[10px] font-semibold uppercase tracking-[.2em] text-[#e3c89e]">Connect</h3><a href={directions} target="_blank" rel="noopener noreferrer" className="mt-4 flex min-h-8 items-start gap-2 text-sm leading-5 text-[#d6c8bd] transition hover:text-white focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f1dfbd]"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#d79689]" /><span>{STORE_CONFIG.address}</span></a><div className="mt-3 flex flex-wrap gap-2"><a href={`tel:${callNumber}`} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/15 px-3 text-[11px] text-[#f6ede3] transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f1dfbd]"><Phone className="h-3.5 w-3.5 text-[#d79689]" />Call {callNumber}</a><a href={whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/15 px-3 text-[11px] text-[#f6ede3] transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f1dfbd]"><MessageCircle className="h-3.5 w-3.5 text-[#d79689]" />WhatsApp {whatsappNumber}</a><a href={`mailto:${STORE_CONFIG.email}`} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/15 px-3 text-[11px] text-[#f6ede3] transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f1dfbd]"><Mail className="h-3.5 w-3.5 text-[#d79689]" />Email</a></div><PwaInstallButton /></section>
      </div>
      <div className="relative mt-12 border-y border-white/10 py-8 text-center sm:mt-14 sm:py-10"><p className="text-[9px] font-medium uppercase tracking-[.25em] text-[#e3c89e] sm:text-[10px]">Until We Meet Again.</p><p aria-hidden="true" className="mx-auto mt-2 max-w-full overflow-hidden font-serif text-[clamp(1.85rem,10.5vw,7.5rem)] font-semibold leading-none tracking-[.055em] text-[#f8f1e8]">CAKE ROVEN</p><p className="mt-3 text-xs tracking-wide text-[#d6c8bd] sm:text-sm">Good Food. Great Cakes. Beautiful Memories.</p></div>
      <div className="flex flex-col gap-4 pt-5 text-[10px] text-[#ad9b8e] sm:flex-row sm:items-center sm:justify-between"><p>© {new Date().getFullYear()} Cake Roven. All rights reserved.</p><p>Guntur, Andhra Pradesh</p><button type="button" onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })} aria-label="Back to top" className="inline-flex min-h-11 w-fit items-center gap-2 rounded-full border border-white/15 px-4 text-[11px] font-medium text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f1dfbd]">Back to top <ArrowUp className="h-3.5 w-3.5" /></button></div>
    </div>
      <div className="border-t border-white/10 bg-[#1d120f] px-5 py-7 text-center sm:py-8">
        <a href="https://pixelkode.in" target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-3 rounded-2xl px-5 py-3 transition hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f1dfbd]">
          <span className="relative block h-12 w-12 shrink-0"><Image src="/pixelkode-logo.jpg" alt="Pixelkode logo" fill sizes="48px" className="object-contain mix-blend-multiply" /></span>
          <span className="text-left"><span className="block text-[10px] font-medium uppercase tracking-[.24em] text-[#ad9b8e]">Website crafted by</span><span className="mt-1 block text-xl font-bold tracking-wide text-[#f8f1e8] transition group-hover:text-[#e3c89e] sm:text-2xl">Pixelkode<span className="text-[#d79689]">.in</span></span><span className="mt-0.5 block text-[11px] text-[#ad9b8e]">Digital experiences for growing businesses</span></span>
        </a>
      </div>
  </footer>;
}
