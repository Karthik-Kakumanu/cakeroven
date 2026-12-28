import Link from "next/link";
import { ArrowRight, Award, ChevronDown, MapPin, Sparkles } from "lucide-react";
import { CATEGORY_SEO_HIGHLIGHTS, GUNTUR_SERVICE_AREAS, LOCAL_FAQ_ITEMS } from "@/lib/seo";
import { GOOGLE_RATING_COUNT_SNAPSHOT, GOOGLE_RATING_SNAPSHOT } from "@/data/reviews";
import { STORE_CONFIG } from "@/store/store-config";

export function HomepageLocalSeoSection() {
  return (
    <section
      aria-labelledby="guntur-local-guide-title"
      className="mx-auto max-w-7xl px-4 pb-8 pt-6 sm:px-6 sm:pb-12 sm:pt-10 lg:px-8"
    >
      <div className="overflow-hidden rounded-[1.75rem] border border-[#EFE1D9] bg-gradient-to-br from-[#FFF9F4] via-white to-[#FFF4F6] p-5 shadow-[0_20px_50px_-40px_rgba(72,38,38,0.35)] sm:rounded-[2.25rem] sm:p-8 lg:p-10">
        <div className="flex flex-col justify-between gap-4 border-b border-[#EFE1D9] pb-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#B95262]">
              <Sparkles className="h-3.5 w-3.5" />
              Brindavan Gardens · Guntur Destination Guide
            </p>
            <h2
              id="guntur-local-guide-title"
              className="mt-2 font-serif text-2xl font-semibold leading-tight text-[#4A2B26] sm:text-3xl"
            >
              One of Guntur’s Best Cafés, Bakeries &amp; Celebration Spots
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#735E58]">
              From handcrafted birthday cakes and flaky pastries to oven-hot pizzas, crispy fried chicken,
              Indo-Chinese noodles, fried rice, mojitos and thick shakes — Cake Roven brings café dining, bakery
              craft and family celebrations together at {STORE_CONFIG.address}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6C596]/60 bg-[#FFF7E8] px-3.5 py-2 text-xs font-bold text-[#783C2D]">
              <Award className="h-4 w-4 text-[#C08B2C]" />
              {GOOGLE_RATING_SNAPSHOT}★ Google ({GOOGLE_RATING_COUNT_SNAPSHOT.toLocaleString("en-IN")}+ reviews)
            </span>
            <Link
              href="/explore-cafe"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#38231C] px-4 text-xs font-semibold text-white transition hover:bg-[#4b3025]"
            >
              Tour the Café <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Category Signature Picks Grid */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORY_SEO_HIGHLIGHTS.map((group) => (
            <article
              key={group.title}
              className="flex flex-col justify-between rounded-2xl border border-[#F0E1DF] bg-white p-4 shadow-[0_10px_28px_-26px_rgba(72,38,38,0.45)]"
            >
              <div>
                <h3 className="font-serif text-base font-semibold leading-snug text-[#4A2B26]">
                  {group.title}
                </h3>
                <p className="mt-1.5 text-xs leading-5 text-[#7B655E]">{group.description}</p>
                <ul className="mt-3 space-y-1 text-[11px] font-medium text-[#783C2D]">
                  {group.items.map((item) => (
                    <li key={item} className="flex items-start gap-1.5">
                      <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D54F62]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href={group.href}
                className="mt-4 inline-flex min-h-9 items-center gap-1 text-xs font-bold text-[#B34353] hover:text-[#783C2D]"
              >
                {group.cta} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </article>
          ))}
        </div>

        {/* Neighbourhood Delivery & Dine-In Coverage */}
        <div className="mt-6 rounded-2xl border border-[#F0E1DF] bg-[#FFFDFB] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A2B26]">
              <MapPin className="h-4 w-4 text-[#D54F62]" />
              Serving Dine-In, Custom Cakes &amp; 7 km Delivery Across Guntur
            </p>
            <Link href="/delivery-info" className="text-xs font-semibold text-[#B34353] hover:underline">
              Delivery zones &amp; fees →
            </Link>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {GUNTUR_SERVICE_AREAS.map((area) => (
              <span
                key={area}
                className="rounded-full border border-[#EFE1D9] bg-white px-3 py-1 text-[11px] font-medium text-[#735E58]"
              >
                {area}
              </span>
            ))}
          </div>
        </div>

        {/* Native Accordion FAQ (accessible & fast on iOS/Android, zero JS needed) */}
        <div className="mt-6 space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#8F4D59]">
            Frequently Asked Questions
          </h3>
          <div className="grid gap-2 lg:grid-cols-2">
            {LOCAL_FAQ_ITEMS.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-xl border border-[#EFE1D9] bg-white px-4 py-3 text-left"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-xs font-bold text-[#4A2B26] sm:text-sm">
                  <span>{faq.question}</span>
                  <ChevronDown className="h-4 w-4 shrink-0 text-[#B34353] transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-2 text-xs leading-5 text-[#735E58]">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
