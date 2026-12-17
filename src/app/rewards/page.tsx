"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CakeSlice,
  ChevronRight,
  Crown,
  Gift,
  Home,
  ScanLine,
  Sparkles,
  UserCheck,
} from "lucide-react";

const rewardsUrl = process.env.NEXT_PUBLIC_CRM_REWARDS_URL || "https://cakeroven-crm.onrender.com";

const faq = [
  {
    question: "How do I earn a Sweet Club stamp?",
    answer:
      "Dine-in bills of ₹500 or more and website orders of ₹1,000 or more earn one stamp, both contributing to the same card.",
  },
  {
    question: "Can a single bill be split to earn extra stamps?",
    answer: "No. Only one stamp per person per qualifying bill is issued, and bill splitting is not allowed.",
  },
  {
    question: "What happens after I collect 11 stamps?",
    answer:
      "Cake Roven gifts your 12th stamp. Your 12th stamp unlocks ₹1,000 worth of free food on your next dine-in visit.",
  },
  {
    question: "Do I need a separate app download?",
    answer: "No app download is required. Scan the counter QR or track stamps in My Account on this website.",
  },
  {
    question: "Is there a special birthday treat?",
    answer: "Yes! Birthday visits at Cake Roven receive a complimentary bonus treat.",
  },
];

const stampSlots = Array.from({ length: 12 }, (_, index) => index + 1);

export default function RewardsPage() {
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
              The Sweet Club
            </span>
          </nav>

          <Link
            href="/profile"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#EAD6CC] bg-[#FFF5EE] px-3 py-1 text-[11px] font-semibold text-[#783C2D] hover:border-[#D54F62]/40 hover:text-[#D54F62] sm:text-xs"
          >
            <UserCheck className="h-3.5 w-3.5 text-[#D54F62]" />
            <span>My Stamps</span>
          </Link>
        </div>
      </div>

      {/* Mobile-First Espresso & Champagne Gold Membership Hero */}
      <section className="relative overflow-hidden bg-[#241614] text-[#FFF9F4]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(230,197,150,0.16),transparent_48%),radial-gradient(circle_at_bottom_left,rgba(213,79,98,0.18),transparent_48%)]"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-7 px-4 py-7 sm:px-6 sm:py-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12 lg:px-8 lg:py-16">
          {/* Tactile Stamp Card Showcase (compact & magnetic on mobile too) */}
          <section
            aria-label="Illustrative Sweet Club digital stamp card"
            className="order-1 rounded-[1.5rem] border border-[#E6C596]/30 bg-gradient-to-br from-[#FFF9F4] via-[#FFF6EC] to-[#FDF0DF] p-4 text-[#2B1B17] shadow-2xl sm:rounded-[2rem] sm:p-7 lg:order-2"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#EBDCCB] pb-3.5 sm:pb-5">
              <div>
                <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#B34353]">
                  <Crown className="h-3.5 w-3.5 text-[#C08B2C]" />
                  Member Pass · Illustration
                </p>
                <h2 className="mt-1 font-serif text-xl font-semibold text-[#4A2B26] sm:text-3xl">
                  Your Sweet Club Card
                </h2>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#241614] text-[#E6C596] sm:h-12 sm:w-12">
                <CakeSlice className="h-5 w-5 sm:h-6 sm:w-6" />
              </span>
            </div>

            <div className="mt-4 grid grid-cols-4 gap-2 sm:mt-5 sm:grid-cols-6 sm:gap-3">
              {stampSlots.map((stamp) => {
                const isFinal = stamp === 12;
                return (
                  <div
                    key={stamp}
                    className={`relative flex aspect-square min-h-[54px] flex-col items-center justify-center rounded-xl border transition-colors sm:rounded-2xl ${
                      isFinal
                        ? "border-[#C89B3C] bg-gradient-to-br from-[#FFF3C4] to-[#FFE7A3] text-[#6B4A10] shadow-[0_6px_18px_rgba(200,155,60,0.3)]"
                        : "border-[#E9DAC9] bg-white/90 text-[#783C2D]"
                    }`}
                  >
                    {isFinal ? (
                      <>
                        <Gift className="h-5 w-5 text-[#A53345] sm:h-6 sm:w-6" />
                        <span className="mt-1 text-[9px] font-extrabold tracking-[0.12em] text-[#6B4A10]">
                          FREE ₹1K
                        </span>
                        <span className="sr-only">Final gift: 12th stamp reward</span>
                      </>
                    ) : (
                      <>
                        <span className="relative block h-6 w-6 overflow-hidden rounded-full border border-[#E6C596] bg-[#FFF8E6] p-0.5 sm:h-9 sm:w-9">
                          <Image
                            src="/images/hero/cake-roven-logo-cutout.webp"
                            alt=""
                            fill
                            sizes="36px"
                            className="object-contain"
                          />
                        </span>
                        <span className="mt-1 text-[9px] font-bold text-[#9C7D74]">
                          {String(stamp).padStart(2, "0")}
                        </span>
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E6C596]/50 bg-[#241614] px-3.5 py-2.5 text-white sm:mt-5 sm:rounded-2xl sm:px-4 sm:py-3">
              <p className="text-xs leading-snug text-[#FFF9F4]">
                <strong className="text-[#E6C596]">11 stamps collected?</strong> Cake Roven gifts your 12th!
              </p>
              <span className="rounded-full bg-[#D54F62] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-white">
                Dine-in treat
              </span>
            </div>
            <p className="mt-2.5 text-center text-[10px] font-medium text-[#7A5B52]">
              Sample card · Check your live stamp balance anytime inside{" "}
              <Link href="/profile" className="font-semibold text-[#B34353] underline underline-offset-2">
                My Account
              </Link>
              .
            </p>
          </section>

          <div className="order-2 lg:order-1">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-[#E6C596]/30 bg-white/5 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E6C596] sm:text-[11px]">
              <Sparkles className="h-3.5 w-3.5 text-[#E6C596]" />
              The Sweet Club · Loyalty Program
            </p>
            <h1 className="mt-3 font-serif text-[clamp(1.85rem,5.4vw,3.6rem)] font-semibold leading-[1.06] tracking-[-0.02em] text-[#FFF9F4] sm:mt-4">
              Scan. Collect.{" "}
              <span className="block italic text-[#E6C596]">Enjoy ₹1,000 On Us.</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#E7D8D1] sm:mt-4 sm:text-base sm:leading-7">
              Spend ₹500 or more on a dine-in bill, or ₹1,000 or more on a website order, to earn one stamp. Collect 11 stamps; the 12th stamp unlocks ₹1,000 of dine-in food.
            </p>

            {/* Fast Rules Snapshot */}
            <div className="mt-5 grid grid-cols-3 gap-2 sm:mt-6 sm:gap-3">
              <div className="rounded-xl border border-white/15 bg-white/[0.05] px-2.5 py-2.5 sm:rounded-2xl sm:px-3.5 sm:py-3">
                <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#CBB3AA] sm:text-[10px]">
                  Dine-In
                </p>
                <p className="mt-0.5 font-serif text-sm font-semibold text-[#E6C596] sm:text-lg">₹500+</p>
                <p className="mt-0.5 truncate text-[10px] text-[#D8C5BD]">1 stamp / bill</p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/[0.05] px-2.5 py-2.5 sm:rounded-2xl sm:px-3.5 sm:py-3">
                <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#CBB3AA] sm:text-[10px]">
                  Online Order
                </p>
                <p className="mt-0.5 font-serif text-sm font-semibold text-[#E6C596] sm:text-lg">₹1,000+</p>
                <p className="mt-0.5 truncate text-[10px] text-[#D8C5BD]">Same progress</p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/[0.05] px-2.5 py-2.5 sm:rounded-2xl sm:px-3.5 sm:py-3">
                <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#CBB3AA] sm:text-[10px]">
                  12th Stamp
                </p>
                <p className="mt-0.5 font-serif text-sm font-semibold text-[#FFF9F4] sm:text-lg">Free ₹1,000</p>
                <p className="mt-0.5 truncate text-[10px] text-[#D8C5BD]">Cake Roven treat</p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:mt-6 sm:flex sm:flex-wrap sm:gap-3">
              <a
                href={rewardsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#D54F62] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#bf3e51] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C596]"
              >
                Check My Stamps
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                href="/profile"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#E6C596]/40 bg-white/[0.06] px-5 text-sm font-semibold text-[#FFF9F4] transition-colors hover:bg-white/10"
              >
                Open Rewards Portal
              </Link>
            </div>
            <p className="mt-2.5 text-[11px] text-[#CBB3AA]">No app download required · One stamp per qualifying bill.</p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-10 sm:px-6 sm:pt-16 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#D54F62]">Easy as one, two, treat</p>
          <h2 className="mt-1.5 font-serif text-[clamp(1.6rem,3.4vw,2.5rem)] font-semibold text-[#4A2B26]">
            How the Sweet Club works
          </h2>
        </div>

        <div className="mt-6 grid gap-4 md:mt-8 md:grid-cols-3">
          {[
            {
              step: "01",
              title: "Dine or Order Online",
              copy: "Spend ₹500+ at our Brindavan Gardens café or ₹1,000+ online via website ordering to unlock a stamp.",
              icon: ScanLine,
            },
            {
              step: "02",
              title: "Collect 11 Stamps",
              copy: "Both dine-in and website stamps add up on one Sweet Club card. No bill splitting; one stamp per bill.",
              icon: CakeSlice,
            },
            {
              step: "03",
              title: "Claim Your ₹1,000 Treat",
              copy: "Your 12th stamp is our gift—redeem ₹1,000 worth of free food when dining with us, plus birthday bonus treats!",
              icon: Gift,
            },
          ].map(({ step, title, copy, icon: Icon }) => (
            <article
              key={step}
              className="rounded-[1.5rem] border border-[#EEDFD7] bg-white p-5 shadow-[0_10px_28px_rgba(74,43,38,0.04)] sm:rounded-[1.75rem] sm:p-6"
            >
              <div className="flex items-center justify-between">
                <span className="font-serif text-sm font-semibold tracking-[0.16em] text-[#B34353]">STEP {step}</span>
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF2F4] text-[#D54F62]">
                  <Icon className="h-5 w-5" />
                </span>
              </div>
              <h3 className="mt-4 font-serif text-xl font-semibold text-[#4A2B26] sm:text-2xl">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5E4842]">{copy}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Birthday Perk Highlight */}
      <section className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 sm:pt-12 lg:px-8">
        <div className="flex flex-col justify-between gap-5 overflow-hidden rounded-[1.5rem] border border-[#F0D6DA] bg-gradient-to-r from-[#FFF1F3] via-[#FFF7F2] to-[#FFF6E7] p-5 sm:flex-row sm:items-center sm:rounded-[2rem] sm:px-9 sm:py-8">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#B34353]">
              <Award className="h-3.5 w-3.5" />A Birthday Visit, Made Sweeter
            </p>
            <h2 className="mt-1.5 font-serif text-2xl font-semibold text-[#4A2B26] sm:text-3xl">
              A little birthday treat, from us to you.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5E4842]">
              Celebrate your special day at Cake Roven in Guntur and receive a bonus birthday treat on your visit.
            </p>
          </div>
          <Link
            href="/cakes"
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#4A2B26] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#341d19]"
          >
            Browse Birthday Cakes
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Official Scannable QR Pass */}
      <section className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 sm:pt-12 lg:px-8">
        <div className="grid items-center gap-7 rounded-[1.75rem] border border-[#EEDFD7] bg-white p-5 shadow-sm sm:rounded-[2rem] sm:p-9 lg:grid-cols-[1fr_auto] lg:gap-12 lg:p-11">
          <div>
            <p className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#D54F62]">
              <ScanLine className="h-4 w-4" /> Scan to Start Collecting
            </p>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-[#4A2B26] sm:text-4xl">
              Your next sweet reward is one scan away.
            </h2>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[#5E4842] sm:text-base">
              Scan our official Sweet Club QR code right at your table. Spend ₹500 or more on a dine-in bill, or ₹1,000 or more on a website order, to earn one stamp. Collect 11 stamps; the 12th stamp unlocks ₹1,000 of dine-in food.
            </p>
          </div>

          <div className="mx-auto flex w-fit flex-col items-center gap-3">
            <a
              href={rewardsUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open the Sweet Club rewards platform from the original QR code"
              className="block w-fit rounded-[1.5rem] border border-[#EEDBD1] bg-[#FFF9F4] p-4 shadow-md transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]"
            >
              <Image
                src="/images/rewards/sweet-club-qr.png"
                alt="Original Cake Roven Sweet Club QR code, extracted from the official poster"
                width={203}
                height={199}
                sizes="(max-width: 640px) 180px, 203px"
                className="h-[180px] w-[184px] object-contain sm:h-[199px] sm:w-[203px]"
              />
              <span className="mt-2 block text-center text-[10px] font-semibold uppercase tracking-[0.15em] text-[#8E7068]">
                Official Sweet Club QR
              </span>
            </a>
            <a
              href={rewardsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#D54F62] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#bf3e51]"
            >
              Open Rewards Platform
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      {/* Clear Mobile-Friendly FAQ */}
      <section className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 sm:pt-14">
        <div className="mb-5 text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D54F62]">The Details, Made Simple</p>
          <h2 className="mt-1.5 font-serif text-2xl font-semibold text-[#4A2B26] sm:text-3xl">Frequently asked</h2>
        </div>
        <div className="divide-y divide-[#EFE1D9] rounded-[1.5rem] border border-[#EEDFD7] bg-white px-5 sm:px-7">
          {faq.map((item) => (
            <details key={item.question} className="group py-4">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-serif text-base font-semibold text-[#4A2B26] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] sm:text-lg">
                <span>{item.question}</span>
                <span
                  aria-hidden="true"
                  className="shrink-0 text-xl font-normal text-[#D54F62] transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-2 pr-6 text-sm leading-6 text-[#5E4842]">{item.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
