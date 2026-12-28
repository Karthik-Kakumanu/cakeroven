import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Clock3,
  IndianRupee,
  MapPin,
  Navigation,
  Phone,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { STORE_CONFIG, STORE_DIRECTIONS_URL } from "@/store/store-config";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Delivery Zone (7 km), Hours & Free Delivery in Guntur",
  description: `Cake Roven delivers fresh food, desserts and celebration cakes within ${STORE_CONFIG.deliveryRadiusKm} km of Brindavan Gardens, Guntur (${STORE_CONFIG.deliveryHours}). Free delivery on orders ₹${STORE_CONFIG.freeDeliveryThreshold}+.`,
  path: "/delivery-info",
  keywords: [
    "Cake Roven Guntur delivery",
    "7 km cake delivery Guntur",
    "Brindavan Gardens food delivery",
    "free delivery cafe Guntur",
  ],
});
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: "Food & Cake Delivery in Guntur | Cake Roven", description: "Check Cake Roven's delivery radius, hours and pricing for cakes, cafe food and restaurant orders across Guntur.", path: "/delivery-info", keywords: ["food delivery in Guntur", "cake delivery Guntur", "restaurant delivery Guntur", "Cake Roven delivery"] });

const policyRows = [
  {
    icon: MapPin,
    title: "7 km delivery zone",
    description: `We deliver within ${STORE_CONFIG.deliveryRadiusKm} km of Cake Roven, ${STORE_CONFIG.city}. Checkout verifies your exact map pin before the order is placed.`,
  },
  {
    icon: Clock3,
    title: "Delivery hours",
    description: `Orders are accepted for delivery every day during ${STORE_CONFIG.deliveryHours}. Availability can change with kitchen capacity or weather.`,
  },
  {
    icon: IndianRupee,
    title: "Simple delivery pricing",
    description: `Pay ₹${STORE_CONFIG.standardDeliveryCharge} delivery below ₹${STORE_CONFIG.freeDeliveryThreshold}; delivery is free on eligible orders of ₹${STORE_CONFIG.freeDeliveryThreshold} or more before discounts.`,
  },
] as const;

export default function DeliveryInformationPage() {
  const breadcrumb = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Delivery Information", path: "/delivery-info" },
  ]);
  return (
    <main className="bg-[#FFF9F4] pb-16 text-[#2B1B17] sm:pb-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <section className="mx-auto max-w-6xl px-4 pb-8 pt-6 sm:px-6 sm:pb-12 sm:pt-10 lg:px-8">
        <div className="overflow-hidden rounded-[2rem] bg-[#241614] px-5 py-8 text-[#FFF9F4] shadow-[0_24px_70px_-38px_rgba(43,27,23,0.7)] sm:px-10 sm:py-12 lg:px-14 lg:py-16">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#E6C596]/30 bg-white/5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#E6C596]">
              <Truck className="h-3.5 w-3.5" /> Customer delivery information
            </p>
            <h1 className="mt-5 font-serif text-[clamp(2.25rem,6vw,4.8rem)] font-semibold leading-[1.02] tracking-[-0.03em]">
              Fresh from our kitchen, delivered to your door.
            </h1>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-[#E7D8D1] sm:text-base">
              Everything you need to know before ordering from Cake Roven. Our current delivery rule is a clear
              <span className="font-semibold text-[#E6C596]"> {STORE_CONFIG.deliveryRadiusKm} km radius</span> from our Guntur bakery.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/menu"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#D54F62] px-6 text-sm font-bold text-white transition-colors hover:bg-[#bf3e51] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C596]"
              >
                Browse the menu <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={STORE_DIRECTIONS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/20 px-6 text-sm font-bold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C596]"
              >
                <Navigation className="h-4 w-4" /> View our location
              </a>
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {policyRows.map(({ icon: Icon, title, description }) => (
            <article key={title} className="rounded-[1.5rem] border border-[#EEDFD7] bg-white p-5 shadow-[0_18px_45px_-35px_rgba(43,27,23,0.45)] sm:p-6">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#FFF0F2] text-[#D54F62]"><Icon className="h-5 w-5" /></span>
              <h2 className="mt-5 font-serif text-xl font-semibold text-[#4A2B26]">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-[#765E56]">{description}</p>
            </article>
          ))}
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-[1.1fr_.9fr]">
          <section className="rounded-[1.75rem] border border-[#EEDFD7] bg-white p-6 sm:p-8" aria-labelledby="how-it-works">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#D54F62]">How it works</p>
            <h2 id="how-it-works" className="mt-2 font-serif text-2xl font-semibold text-[#4A2B26]">A smooth handoff from checkout to doorstep</h2>
            <ol className="mt-6 space-y-5">
              {["Choose delivery at checkout and select one saved address or add a new map pin.", "We verify that the pin is within the 7 km service zone and show the final delivery charge before payment.", "After the order is accepted and assigned, you can follow its status from your Orders page.", "Our delivery partner completes the handoff at the address you selected."] .map((step, index) => (
                <li key={step} className="flex gap-3.5">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#241614] text-xs font-bold text-[#E6C596]">{index + 1}</span>
                  <p className="pt-0.5 text-sm leading-6 text-[#765E56]">{step}</p>
                </li>
              ))}
            </ol>
          </section>

          <aside className="rounded-[1.75rem] border border-[#E6C596]/50 bg-[#FFF4DC] p-6 sm:p-8" aria-labelledby="delivery-notes">
            <ShieldCheck className="h-7 w-7 text-[#9A622B]" />
            <h2 id="delivery-notes" className="mt-4 font-serif text-2xl font-semibold text-[#4A2B26]">Good to know</h2>
            <ul className="mt-5 space-y-3.5 text-sm leading-6 text-[#765E56]">
              {["The 7 km radius is measured from the Cake Roven store pin.", "The free-delivery threshold is calculated before discounts and coupons.", "Delivery is currently prepaid; cash on delivery is not enabled.", "For urgent custom-cake questions, call us before placing the order."].map((note) => (
                <li key={note} className="flex gap-2.5"><Check className="mt-1 h-4 w-4 shrink-0 text-[#9A622B]" /><span>{note}</span></li>
              ))}
            </ul>
            <a href={`tel:${STORE_CONFIG.phone}`} className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-full border border-[#C89254]/50 px-4 text-sm font-bold text-[#78451F] hover:bg-white/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A622B]"><Phone className="h-4 w-4" /> Call {STORE_CONFIG.phone}</a>
          </aside>
        </div>

        <p className="mt-6 text-center text-xs leading-5 text-[#806E66]">
          Delivery availability is confirmed again at checkout using the live map pin. Need help? <Link href="/contact" className="font-bold text-[#B34353] underline-offset-2 hover:underline">Contact Cake Roven</Link>.
        </p>
      </section>
    </main>
  );
}
