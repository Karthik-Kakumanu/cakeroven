"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { STORE_CONFIG } from "@/store/store-config";
import {
  ArrowRight,
  Cake,
  CalendarDays,
  ChevronRight,
  Home,
  Mail,
  MapPin,
  MessageCircle,
  PartyPopper,
  Phone,
  Sparkles,
  UsersRound,
  UtensilsCrossed,
} from "lucide-react";

const OCCASIONS = [
  "Birthday",
  "Anniversary",
  "Family celebration",
  "Bridal / Baby shower",
  "Friends get-together",
  "Other",
] as const;

const REAL_SPACES = [
  {
    src: "/images/cafe-experience/cafe-lounge.webp",
    title: "Main Café Lounge",
    caption: "Spacious seating built for celebratory dinners, pizzas, pastas, and shared laughter.",
  },
  {
    src: "/images/cafe-experience/themed-seating.webp",
    title: "Themed Celebration Corner",
    caption: "Artful backdrop wall ideal for cake cuttings and candid group photos.",
  },
  {
    src: "/images/cafe-experience/golden-seating.webp",
    title: "Golden Seating Corner",
    caption: "Warm, intimate caramel-toned tables for anniversary dates and quiet toasts.",
  },
];

export default function PartyHallPage() {
  const [eventType, setEventType] = useState<string>("Birthday");
  const [eventDate, setEventDate] = useState("");
  const [guestCount, setGuestCount] = useState("");
  const [includeCake, setIncludeCake] = useState(true);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [message, setMessage] = useState("");

  const openWhatsAppDraft = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const response = await fetch("/api/enquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "party", name: customerName, phone: customerPhone, occasion: eventType, eventDate, guestCount, message: `${includeCake ? "Cake requested. " : ""}${message}` }) });
    if (!response.ok) { window.alert("We could not save your enquiry. Please try again."); return; }
    const text = [
      "Hello Cake Roven, I would like to enquire about a celebration.",
      `Name: ${customerName.trim()}`,
      `Phone: ${customerPhone.trim()}`,
      `Occasion: ${eventType}`,
      eventDate ? `Preferred date: ${eventDate}` : "",
      guestCount ? `Approximate guests: ${guestCount}` : "",
      `Custom cake needed: ${includeCake ? "Yes, please share cake options" : "Not sure yet"}`,
      message.trim() ? `Message: ${message.trim()}` : "",
      "Please share current venue availability, confirmed amenities and pricing.",
    ]
      .filter(Boolean)
      .join("\n");
    window.open(
      `https://wa.me/${STORE_CONFIG.phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <main className="bg-[#FFF9F4] pb-16 text-[#2B1B17] sm:pb-12">
      {/* Compact Breadcrumb */}
      <div className="border-b border-[#EFE1D9] bg-white/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-xs font-medium text-[#7A5B52]">
            <Link
              href="/"
              className="inline-flex min-h-9 items-center gap-1 rounded-full px-1.5 py-1 hover:text-[#D54F62]"
            >
              <Home className="h-3.5 w-3.5" />
              <span>Home</span>
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-[#C7B0A7]" />
            <span className="font-semibold text-[#783C2D]" aria-current="page">
              Party Hall &amp; Events
            </span>
          </nav>

          <a
            href={`tel:${STORE_CONFIG.phone}`}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#EAD6CC] bg-[#FFF5EE] px-3 py-1 text-[11px] font-semibold text-[#783C2D] hover:border-[#D54F62]/40 hover:text-[#D54F62] sm:text-xs"
          >
            <Phone className="h-3.5 w-3.5 text-[#D54F62]" />
            <span>Call Team</span>
          </a>
        </div>
      </div>

      {/* Mobile-First Celebration Hero */}
      <section className="relative overflow-hidden bg-[#241614] text-[#FFF9F4]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(230,197,150,0.16),transparent_48%),radial-gradient(circle_at_bottom_right,rgba(213,79,98,0.2),transparent_48%)]"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-6 px-4 py-7 sm:px-6 sm:py-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12 lg:px-8 lg:py-16">
          {/* Concept Art Spotlight leads on mobile too */}
          <figure className="order-1 overflow-hidden rounded-[1.5rem] border border-white/15 bg-[#190F0D] shadow-2xl sm:rounded-[2rem] lg:order-2">
            <div className="relative aspect-[16/10] w-full sm:aspect-[4/3]">
              <Image
                src="/images/cafe-experience/cafe-lounge.webp"
                alt="Cake Roven café lounge seating in Guntur for celebrations"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 46vw"
                className="object-cover"
              />
            </div>
            <figcaption className="border-t border-white/10 bg-[#1B100E] px-4 py-2.5 text-[11px] leading-snug text-[#D8C5BD] sm:px-5">
              Real Cake Roven café lounge photo. Seating, guest capacity, and current availability are confirmed directly by our Guntur team.
            </figcaption>
          </figure>

          <div className="order-2 lg:order-1">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-[#E6C596]/30 bg-white/5 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E6C596] sm:text-[11px]">
              <PartyPopper className="h-3.5 w-3.5 text-[#E6C596]" />
              Celebration Concierge · Guntur
            </p>
            <h1 className="mt-3 font-serif text-[clamp(1.85rem,5.2vw,3.45rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-[#FFF9F4] sm:mt-4">
              Make room for a{" "}
              <span className="block italic text-[#E6C596]">beautiful celebration.</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#E7D8D1] sm:mt-4 sm:text-base sm:leading-7">
              Planning a birthday surprise, anniversary dinner, or intimate family gathering in Brindavan Gardens? Share
              your preferred date and guest count below so our venue team can confirm availability and options with you.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:mt-6 sm:flex sm:flex-wrap sm:gap-3">
              <a
                href="#party-enquiry"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#D54F62] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#bf3e51] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C596]"
              >
                <CalendarDays className="h-4 w-4" />
                Check Availability on WhatsApp
              </a>
              <Link
                href="/cakes"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#E6C596]/40 bg-white/[0.06] px-5 text-sm font-semibold text-[#FFF9F4] transition-colors hover:bg-white/10"
              >
                Explore Celebration Cakes
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid gap-4 rounded-[1.5rem] border border-[#EEDFD7] bg-white p-5 sm:grid-cols-2 sm:p-7">
          <div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#D54F62]">Verified before you plan</p><h2 className="mt-1.5 font-serif text-2xl font-semibold text-[#4A2B26]">Guest range &amp; availability</h2><p className="mt-2 text-sm leading-6 text-[#5E4842]">Share your expected guest count and date on WhatsApp. Our venue team confirms the suitable seating range, availability, and current pricing before anything is booked.</p></div>
          <div className="rounded-2xl bg-[#FFF7F2] p-4"><p className="font-semibold text-[#4A2B26]">What we can coordinate</p><ul className="mt-2 grid gap-2 text-sm text-[#5E4842] sm:grid-cols-2"><li>• Seating plan</li><li>• Cake options</li><li>• Food and drinks</li><li>• Celebration setup</li></ul></div>
        </div>
      </section>

      {/* Three Simple Planning Steps */}
      <section className="mx-auto max-w-6xl px-4 pt-9 sm:px-6 sm:pt-14 lg:px-8">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              icon: CalendarDays,
              step: "01",
              title: "Pick Occasion & Headcount",
              copy: "Tell us who you’re celebrating, your preferred date, and an approximate guest estimate.",
            },
            {
              icon: Cake,
              step: "02",
              title: "Add Custom Cakes & Plates",
              copy: "Pair handcrafted celebration cakes (½ kg–5 kg) with savoury kitchen platters & shakes.",
            },
            {
              icon: UtensilsCrossed,
              step: "03",
              title: "Direct Venue Confirmation",
              copy: "Our Brindavan Gardens team confirms current availability, verified capacity, and pricing directly.",
            },
          ].map(({ icon: Icon, step, title, copy }) => (
            <article
              key={step}
              className="rounded-[1.5rem] border border-[#EEDFD7] bg-white p-5 shadow-[0_10px_28px_rgba(74,43,38,0.04)] sm:p-6"
            >
              <div className="flex items-center justify-between">
                <span className="font-serif text-xs font-semibold tracking-[0.18em] text-[#B34353]">STEP {step}</span>
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FFF2F4] text-[#D54F62]">
                  <Icon className="h-5 w-5" />
                </span>
              </div>
              <h2 className="mt-3.5 font-serif text-xl font-semibold text-[#4A2B26]">{title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#5E4842]">{copy}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Real Cafe Corners Preview (Mobile swipeable) */}
      <section className="mx-auto max-w-6xl px-4 pt-9 sm:px-6 sm:pt-12 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D54F62]">Inside Our Guntur Café</p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-[#4A2B26] sm:text-3xl">
              Warm corners for real moments
            </h2>
          </div>
          <Link href="/our-story" className="text-xs font-semibold text-[#B34353] hover:text-[#D54F62]">
            Explore Our Story →
          </Link>
        </div>

        <div className="mt-5 flex snap-x snap-mandatory gap-3.5 overflow-x-auto pb-2 md:grid md:grid-cols-3 md:overflow-visible md:pb-0">
          {REAL_SPACES.map((space) => (
            <figure
              key={space.title}
              className="w-[80vw] max-w-[330px] shrink-0 snap-start overflow-hidden rounded-[1.5rem] border border-[#EEDFD7] bg-white shadow-sm md:w-auto md:max-w-none"
            >
              <div className="relative aspect-[4/3] w-full bg-[#F5EAE4]">
                <Image
                  src={space.src}
                  alt={space.title}
                  fill
                  sizes="(max-width: 768px) 80vw, 33vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="p-4">
                <h3 className="font-serif text-lg font-semibold text-[#4A2B26]">{space.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#6E544C]">{space.caption}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Celebration Enquiry Builder */}
      <section className="mx-auto max-w-6xl px-4 pt-9 sm:px-6 sm:pt-14 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <aside className="space-y-4 rounded-[1.75rem] border border-[#EEDFD7] bg-white p-5 sm:p-7">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#B34353]">A Little Planning</p>
              <h2 className="mt-1.5 font-serif text-2xl font-semibold text-[#4A2B26]">A celebration, your way.</h2>
            </div>

            <div className="rounded-2xl border border-[#F2E5DF] bg-[#FFF8F4] p-4">
              <UsersRound className="h-5 w-5 text-[#D54F62]" />
              <p className="mt-2.5 text-sm font-semibold text-[#4A2B26]">Share the occasion &amp; guest estimate</p>
              <p className="mt-1 text-xs leading-5 text-[#6E544C]">
                Capacity, available services, and package details are confirmed directly by our Guntur venue team.
              </p>
            </div>

            <div className="rounded-2xl border border-[#F2E5DF] bg-[#FFF8F4] p-4">
              <MapPin className="h-5 w-5 text-[#D54F62]" />
              <p className="mt-2.5 text-sm font-semibold text-[#4A2B26]">Cake Roven, Brindavan Gardens</p>
              <p className="mt-1 text-xs leading-5 text-[#6E544C]">{STORE_CONFIG.address}</p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <a
                href={`tel:${STORE_CONFIG.phone}`}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#E2CBC1] bg-[#FFFCFA] px-4 text-xs font-semibold text-[#4A2B26] hover:border-[#D54F62] hover:text-[#D54F62]"
              >
                <Phone className="h-3.5 w-3.5 text-[#D54F62]" />
                Call Venue
              </a>
              <a
                href={`mailto:${STORE_CONFIG.email}`}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#E2CBC1] bg-[#FFFCFA] px-4 text-xs font-semibold text-[#4A2B26] hover:border-[#D54F62] hover:text-[#D54F62]"
              >
                <Mail className="h-3.5 w-3.5 text-[#D54F62]" />
                Email Team
              </a>
            </div>
          </aside>

          <section
            id="party-enquiry"
            className="scroll-mt-24 rounded-[1.75rem] border border-[#EEDFD7] bg-white p-5 shadow-[0_18px_48px_-36px_rgba(43,27,23,0.28)] sm:p-8"
          >
            <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#B34353]">
              <Sparkles className="h-3.5 w-3.5 text-[#D54F62]" />
              Your Celebration Enquiry
            </p>
            <h2 className="mt-1.5 font-serif text-2xl font-semibold text-[#4A2B26] sm:text-3xl">
              Tell us what you’re planning.
            </h2>
            <p className="mt-2 text-xs leading-5 text-[#6E544C]">
              Submitting opens a WhatsApp message draft to Cake Roven. It does not automatically send an enquiry or
              confirm a booking.
            </p>

            {/* Quick occasion pills */}
            <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Quick occasion selection">
              {OCCASIONS.map((item) => {
                const active = eventType === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setEventType(item)}
                    className={`min-h-10 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? "border-[#D54F62] bg-[#D54F62] text-white"
                        : "border-[#E5D3CA] bg-[#FFF9F4] text-[#5E4842] hover:border-[#D54F62]/45"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>

            <form onSubmit={openWhatsAppDraft} className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-bold text-[#5E4842]">
                Your name
                <input
                  required
                  autoComplete="name"
                  value={customerName}
                  onChange={(event) => setCustomerName(event.target.value)}
                  placeholder="Full name"
                  className="mt-1.5 h-12 w-full rounded-xl border border-[#E5D3CA] bg-[#FFFCFA] px-3.5 text-base font-normal text-[#2B1B17] outline-none focus:border-[#D54F62] focus:ring-2 focus:ring-[#D54F62]/15 sm:text-sm"
                />
              </label>

              <label className="text-xs font-bold text-[#5E4842]">
                Mobile number
                <input
                  required
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  pattern="[0-9]{10}"
                  maxLength={10}
                  value={customerPhone}
                  onChange={(event) => setCustomerPhone(event.target.value.replace(/\D/g, "").slice(0, 10))}
                  placeholder="10-digit number"
                  className="mt-1.5 h-12 w-full rounded-xl border border-[#E5D3CA] bg-[#FFFCFA] px-3.5 text-base font-normal text-[#2B1B17] outline-none focus:border-[#D54F62] focus:ring-2 focus:ring-[#D54F62]/15 sm:text-sm"
                />
              </label>

              <label className="text-xs font-bold text-[#5E4842]">
                Occasion
                <select
                  value={eventType}
                  onChange={(event) => setEventType(event.target.value)}
                  className="mt-1.5 h-12 w-full rounded-xl border border-[#E5D3CA] bg-[#FFFCFA] px-3.5 text-base font-normal text-[#2B1B17] outline-none focus:border-[#D54F62] focus:ring-2 focus:ring-[#D54F62]/15 sm:text-sm"
                >
                  {OCCASIONS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-xs font-bold text-[#5E4842]">
                Preferred date (optional)
                <input
                  type="date"
                  value={eventDate}
                  onChange={(event) => setEventDate(event.target.value)}
                  className="mt-1.5 h-12 w-full rounded-xl border border-[#E5D3CA] bg-[#FFFCFA] px-3.5 text-base font-normal text-[#2B1B17] outline-none focus:border-[#D54F62] focus:ring-2 focus:ring-[#D54F62]/15 sm:text-sm"
                />
              </label>

              <label className="text-xs font-bold text-[#5E4842]">
                Approximate guest count (optional)
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={guestCount}
                  onChange={(event) => setGuestCount(event.target.value)}
                  placeholder="Your estimate"
                  className="mt-1.5 h-12 w-full rounded-xl border border-[#E5D3CA] bg-[#FFFCFA] px-3.5 text-base font-normal text-[#2B1B17] outline-none focus:border-[#D54F62] focus:ring-2 focus:ring-[#D54F62]/15 sm:text-sm"
                />
              </label>

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() => setIncludeCake((prev) => !prev)}
                  aria-pressed={includeCake}
                  className={`flex h-12 w-full items-center justify-between rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                    includeCake
                      ? "border-[#D54F62] bg-[#FFF2F4] text-[#783C2D]"
                      : "border-[#E5D3CA] bg-[#FFFCFA] text-[#6E544C]"
                  }`}
                >
                  <span>Need a custom celebration cake?</span>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#D54F62]">
                    {includeCake ? "Yes" : "Maybe"}
                  </span>
                </button>
              </div>

              <label className="text-xs font-bold text-[#5E4842] sm:col-span-2">
                Notes or food preferences (optional)
                <textarea
                  rows={3}
                  maxLength={500}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Theme colours, time window, cake weight, or snacks..."
                  className="mt-1.5 w-full resize-y rounded-xl border border-[#E5D3CA] bg-[#FFFCFA] p-3.5 text-base font-normal text-[#2B1B17] outline-none focus:border-[#D54F62] focus:ring-2 focus:ring-[#D54F62]/15 sm:text-sm"
                />
              </label>

              <button
                type="submit"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#D54F62] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#bf3e51] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] focus-visible:ring-offset-2 sm:col-span-2"
              >
                <MessageCircle className="h-4 w-4" />
                Open WhatsApp Draft
              </button>
            </form>
          </section>
        </div>
      </section>
    </main>
  );
}
