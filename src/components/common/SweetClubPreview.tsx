"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Gift } from "lucide-react";

export function SweetClubPreview() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <section className="overflow-hidden rounded-[1.75rem] border border-[#f3dfe2] bg-[#FFF3F5] px-4 py-6 sm:rounded-[2rem] sm:px-8 sm:py-9 lg:px-10">
        <div className="grid items-center gap-6 md:grid-cols-[.85fr_1.15fr] lg:gap-12">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.22em] text-[#D54F62]">The Sweet Club</p>
            <h2 className="mt-2 font-serif text-3xl font-semibold leading-tight text-[#783C2D] sm:text-4xl">
              Scan. Collect. Enjoy.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-6 text-[#765f58]">
              Spend ₹500 or more on a dine-in bill, or ₹1,000 or more on a website order, to earn one stamp. Collect 11 stamps; the 12th stamp unlocks ₹1,000 of dine-in food.
            </p>
            <Link
              href="/rewards"
              className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#D54F62] px-5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#c74458] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF3F5]"
            >
              <span>Explore My Rewards</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="rounded-[1.5rem] border border-white bg-white p-4 shadow-[0_20px_42px_-34px_rgba(120,60,45,.45)] sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-serif text-lg font-semibold text-[#783C2D]">Your Sweet Club Card</p>
                <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[.14em] text-[#a88780]">
                  11 stamps · 12th is our treat
                </p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#FFF3F5] text-[#D54F62]">
                <Gift className="h-5 w-5" />
              </span>
            </div>

            <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-6 sm:gap-2.5" aria-label="Illustrative 12-slot stamp card">
              {Array.from({ length: 12 }, (_, index) => {
                const isGift = index === 11;
                return (
                  <div
                    key={index}
                    className={`flex aspect-square flex-col items-center justify-center rounded-xl border transition-colors ${
                      isGift
                        ? "border-[#E8CB83] bg-[#FFF8DF] text-[#8c6a27] shadow-[0_0_14px_rgba(232,203,131,.38)]"
                        : "border-[#eadfc9] bg-[#fffdf8] text-[#D54F62]"
                    }`}
                  >
                    {isGift ? (
                      <>
                        <Gift aria-hidden="true" className="h-5 w-5 fill-[#f2dfaa] stroke-[#9c762e]" />
                        <span className="mt-1 text-[8px] font-bold text-[#806124]">GIFT</span>
                      </>
                    ) : (
                      <>
                        <span className="relative block h-7 w-7 overflow-hidden rounded-full border border-[#E8CB83] bg-[#FFF4C9] p-1 shadow-sm sm:h-8 sm:w-8">
                          <Image src="/images/hero/cake-roven-logo-cutout.webp" alt="" fill sizes="32px" className="object-contain" />
                        </span>
                        <span className="mt-1 text-[9px] font-bold text-[#a88780]">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            <p className="mt-3 text-center text-[10px] text-[#a88780]">
              Illustrative card · Sign in via My Account for your live stamp count
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
