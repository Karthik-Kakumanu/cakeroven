"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronRight,
  Clock3,
  Home,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Sparkles,
} from "lucide-react";
import { STORE_CONFIG, STORE_DIRECTIONS_URL, STORE_MAP_URL } from "@/store/store-config";

const ENQUIRY_TOPICS = [
  "Custom Cake Order",
  "Party Hall Enquiry",
  "Delivery Question",
  "Café Table / Catering",
  "Feedback",
] as const;

export default function ContactPage() {
  const [topic, setTopic] = useState<(typeof ENQUIRY_TOPICS)[number]>("Custom Cake Order");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const phone = String(form.get("phone") ?? "").trim();
    const message = String(form.get("message") ?? "").trim();
    const text = [
      `Hello Cake Roven! (${topic})`,
      "",
      `Name: ${name}`,
      `Phone: ${phone}`,
      "",
      message,
    ].join("\n");

    setSubmitted(true);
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
              Contact Us
            </span>
          </nav>

          <span className="rounded-full border border-[#EAD6CC] bg-[#FFF5EE] px-3 py-1 text-[11px] font-semibold text-[#783C2D]">
            Open {STORE_CONFIG.deliveryHours}
          </span>
        </div>
      </div>

      {/* Mobile-First Contact & Enquiry Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-10 lg:px-8">
        <div className="overflow-hidden rounded-[1.75rem] border border-[#EEDFD7] bg-white shadow-[0_20px_55px_-35px_rgba(43,27,23,0.28)] sm:rounded-[2.25rem] lg:grid lg:grid-cols-[0.88fr_1.12fr]">
          {/* Espresso Hospitality Side */}
          <div className="relative overflow-hidden bg-[#241614] px-5 py-7 text-[#FFF9F4] sm:px-9 sm:py-11">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#D54F62]/15 blur-2xl"
            />
            <p className="inline-flex items-center gap-1.5 rounded-full border border-[#E6C596]/30 bg-white/5 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E6C596]">
              <Sparkles className="h-3.5 w-3.5" />
              Cake Roven · Guntur
            </p>
            <h1 className="mt-4 font-serif text-[clamp(1.85rem,4.5vw,3.1rem)] font-semibold leading-[1.08] tracking-[-0.02em]">
              Let’s make it{" "}
              <span className="block italic text-[#E6C596]">sweet &amp; effortless.</span>
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#E7D8D1] sm:mt-4">
              For custom birthday cakes, same-day availability, table questions, or party-hall bookings, reach our
              Brindavan Gardens team in one tap.
            </p>

            {/* Instant 1-tap Contact Tiles */}
            <div className="mt-6 space-y-2.5 sm:mt-8 sm:space-y-3">
              <a
                href={`tel:${STORE_CONFIG.phone}`}
                className="flex min-h-14 items-center gap-3.5 rounded-2xl border border-white/12 bg-white/[0.06] px-4 py-2.5 transition-colors hover:bg-white/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C596]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#D54F62] text-white">
                  <Phone className="h-4 w-4" />
                </span>
                <span>
                  <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#CBB3AA]">Call Us</span>
                  <span className="mt-0.5 block text-sm font-semibold text-white">+91 99858 95175</span>
                </span>
              </a>

              <a
                href={`https://wa.me/${STORE_CONFIG.phone.replace(/\D/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-14 items-center gap-3.5 rounded-2xl border border-white/12 bg-white/[0.06] px-4 py-2.5 transition-colors hover:bg-white/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C596]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E6C596] text-[#241614]">
                  <MessageCircle className="h-4 w-4" />
                </span>
                <span>
                  <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#CBB3AA]">
                    WhatsApp Direct
                  </span>
                  <span className="mt-0.5 block text-sm font-semibold text-white">Instant reply during café hours</span>
                </span>
              </a>

              <a
                href={`mailto:${STORE_CONFIG.email}`}
                className="flex min-h-14 items-center gap-3.5 rounded-2xl border border-white/12 bg-white/[0.06] px-4 py-2.5 transition-colors hover:bg-white/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C596]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-[#E6C596]">
                  <Mail className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#CBB3AA]">Email</span>
                  <span className="mt-0.5 block truncate text-sm font-semibold text-white">{STORE_CONFIG.email}</span>
                </span>
              </a>

              <a
                href={STORE_MAP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-14 items-center gap-3.5 rounded-2xl border border-white/12 bg-white/[0.06] px-4 py-2.5 transition-colors hover:bg-white/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C596]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-[#E6C596]">
                  <MapPin className="h-4 w-4" />
                </span>
                <span>
                  <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#CBB3AA]">
                    Visit Café
                  </span>
                  <span className="mt-0.5 block text-xs leading-5 text-[#E7D8D1]">{STORE_CONFIG.address}</span>
                </span>
              </a>
            </div>
          </div>

          {/* WhatsApp Enquiry Form Side */}
          <div className="px-5 py-7 sm:px-8 sm:py-10 lg:px-11">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
              <a
                href={STORE_DIRECTIONS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-14 items-center gap-3 rounded-2xl border border-[#EAD6CC] bg-[#FFF8F4] px-4 py-3 transition-colors hover:border-[#D54F62]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]"
              >
                <Navigation className="h-5 w-5 shrink-0 text-[#D54F62]" />
                <span>
                  <span className="block text-sm font-bold text-[#4A2B26]">Get Directions</span>
                  <span className="block text-[11px] text-[#7A5B52]">Open Google Maps pin</span>
                </span>
              </a>
              <Link
                href="/party-hall"
                className="flex min-h-14 items-center gap-3 rounded-2xl border border-[#EAD6CC] bg-[#FFF8F4] px-4 py-3 transition-colors hover:border-[#D54F62]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]"
              >
                <Sparkles className="h-5 w-5 shrink-0 text-[#D54F62]" />
                <span>
                  <span className="block text-sm font-bold text-[#4A2B26]">Party Hall Booking</span>
                  <span className="block text-[11px] text-[#7A5B52]">Celebration concierge →</span>
                </span>
              </Link>
            </div>

            <div className="mt-6 border-t border-[#EFE1D9] pt-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#D54F62]">Send a Quick Enquiry</p>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-[#4A2B26]">How can we help today?</h2>

              {/* Topic Selector Chips */}
              <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Enquiry topic">
                {ENQUIRY_TOPICS.map((item) => {
                  const active = topic === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setTopic(item)}
                      className={`min-h-10 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? "border-[#D54F62] bg-[#D54F62] text-white"
                          : "border-[#E5D3CA] bg-[#FFF9F4] text-[#5E4842] hover:border-[#D54F62]/50"
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-xs font-bold text-[#5E4842]">
                    Your name
                    <input
                      name="name"
                      required
                      autoComplete="name"
                      className="mt-1.5 h-12 w-full rounded-xl border border-[#E5D3CA] bg-[#FFFCFA] px-3.5 text-base font-normal text-[#2B1B17] outline-none transition placeholder:text-[#B39B93] focus:border-[#D54F62] focus:ring-2 focus:ring-[#D54F62]/15 sm:text-sm"
                      placeholder="Full name"
                    />
                  </label>
                  <label className="block text-xs font-bold text-[#5E4842]">
                    Phone number
                    <input
                      name="phone"
                      required
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      className="mt-1.5 h-12 w-full rounded-xl border border-[#E5D3CA] bg-[#FFFCFA] px-3.5 text-base font-normal text-[#2B1B17] outline-none transition placeholder:text-[#B39B93] focus:border-[#D54F62] focus:ring-2 focus:ring-[#D54F62]/15 sm:text-sm"
                      placeholder="+91 98765 43210"
                    />
                  </label>
                </div>

                <label className="block text-xs font-bold text-[#5E4842]">
                  Your message
                  <textarea
                    name="message"
                    required
                    rows={4}
                    className="mt-1.5 w-full resize-y rounded-xl border border-[#E5D3CA] bg-[#FFFCFA] px-3.5 py-3 text-base font-normal text-[#2B1B17] outline-none transition placeholder:text-[#B39B93] focus:border-[#D54F62] focus:ring-2 focus:ring-[#D54F62]/15 sm:text-sm"
                    placeholder="Tell us about your cake weight, flavour, date, or celebration..."
                  />
                </label>

                <button
                  type="submit"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#D54F62] px-7 text-sm font-bold text-white transition-colors hover:bg-[#bf3e51] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] focus-visible:ring-offset-2 sm:w-auto"
                >
                  <MessageCircle className="h-4 w-4" />
                  Send via WhatsApp
                </button>
                {submitted && (
                  <p role="status" className="text-xs font-semibold text-[#6E7C48]">
                    Opening WhatsApp with your {topic} enquiry…
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>

        {/* Store Details Cards */}
        <section className="mt-6 grid gap-4 sm:grid-cols-3" aria-label="Cake Roven contact details">
          <div className="rounded-[1.5rem] border border-[#EEDFD7] bg-white p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#D54F62]">Visit the Bakery</p>
            <h2 className="mt-1.5 font-serif text-xl font-semibold text-[#4A2B26]">Guntur, Andhra Pradesh</h2>
            <p className="mt-2 text-xs leading-relaxed text-[#6E544C]">{STORE_CONFIG.address}</p>
            <a
              href={STORE_DIRECTIONS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-10 items-center text-xs font-bold text-[#B34353] hover:text-[#D54F62]"
            >
              Plan your visit <Navigation className="ml-1.5 h-3.5 w-3.5" />
            </a>
          </div>

          <div className="rounded-[1.5rem] border border-[#EEDFD7] bg-white p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#D54F62]">Opening Hours</p>
            <h2 className="mt-1.5 font-serif text-xl font-semibold text-[#4A2B26]">Come by or call ahead</h2>
            <div className="mt-3 space-y-2 text-xs text-[#6E544C]">
              <p className="flex justify-between gap-4">
                <span>Every day</span>
                <span className="font-semibold text-[#4A2B26]">{STORE_CONFIG.deliveryHours}</span>
              </p>
              <p className="flex justify-between gap-4">
                <span>Custom cakes</span>
                <span className="font-semibold text-[#4A2B26]">Please pre-book</span>
              </p>
            </div>
          </div>

          <div className="rounded-[1.5rem] border border-[#EEDFD7] bg-white p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#D54F62]">Explore Online</p>
            <h2 className="mt-1.5 font-serif text-xl font-semibold text-[#4A2B26]">Order cakes &amp; café food</h2>
            <p className="mt-2 text-xs leading-relaxed text-[#6E544C]">
              Browse whole celebration cakes up to 5 kg or order freshly made café plates across Guntur (7 km radius).
            </p>
            <Link
              href="/cakes"
              className="mt-4 inline-flex min-h-10 items-center gap-1.5 text-xs font-bold text-[#B34353] hover:text-[#D54F62]"
            >
              Browse Cakes <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>

        <div className="mt-5 flex items-center justify-center gap-2 text-center text-[11px] text-[#7A5B52]">
          <Clock3 className="h-3.5 w-3.5 shrink-0" />
          <span>Orders and delivery availability may vary; please call before visiting for urgent requests.</span>
        </div>
      </section>
    </main>
  );
}
