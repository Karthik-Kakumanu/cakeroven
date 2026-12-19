import Image from "next/image";
import Link from "next/link";
import { HeroFilmButton } from "@/components/common/HeroFilmButton";

export function CinematicHero() {
  return (
    <section
      aria-label="Cake Roven featured introduction"
      className="relative w-full overflow-hidden border-b border-[#f2dfe2] bg-gradient-to-br from-[#fffafa] via-white to-[#fff3f5]"
    >
      <div className="mx-auto grid max-w-[1440px] items-center gap-5 px-4 pb-6 pt-3 sm:gap-7 sm:px-6 sm:pb-8 sm:pt-5 lg:min-h-[470px] lg:grid-cols-[.9fr_1.1fr] lg:gap-10 lg:px-10 lg:py-8 2xl:min-h-[min(70vh,660px)]">
        <div className="order-2 flex flex-col justify-center text-center lg:order-1 lg:py-4 lg:text-left">
          <p className="text-[10px] font-bold uppercase tracking-[.22em] text-[#b95262] sm:text-xs">
            Cake Roven · Guntur
          </p>
          <h1 className="hero-premium-title mx-auto mt-2 max-w-2xl text-balance text-[clamp(1.85rem,7.2vw,2.75rem)] font-bold leading-[1.02] tracking-[-.03em] text-[#783C2D] lg:mx-0 lg:mt-3 lg:text-[clamp(2.5rem,4.6vw,4.75rem)] lg:leading-[.96]">
            <span className="block">Good Food.</span>
            <span className="block">Great Cakes.</span>
            <span className="mt-1 block font-semibold italic text-[#D54F62]">Beautiful Memories.</span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[#735e58] sm:mt-4 sm:text-base lg:mx-0">
            Handcrafted celebration cakes, wood-fired café plates, and shared moments in the heart of Brindavan Gardens.
          </p>
          <div className="mt-5 grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2 lg:mt-7 lg:flex lg:flex-wrap lg:items-center lg:justify-start lg:gap-3">
            <Link
              href="/menu"
              prefetch={true}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#A33F4D] px-5 text-sm font-semibold text-white shadow-[0_10px_22px_-12px_rgba(163,63,77,.75)] transition hover:-translate-y-0.5 hover:bg-[#8d3442] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A33F4D] focus-visible:ring-offset-2 active:scale-[.98] sm:px-6"
            >
              <span>Order Food</span>
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              href="/cakes"
              prefetch={true}
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#e7c4ca] bg-white px-5 text-sm font-semibold text-[#783C2D] transition hover:border-[#D54F62] hover:bg-[#fff7f8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] focus-visible:ring-offset-2 sm:px-6"
            >
              Order a Cake
            </Link>
            <Link href="/party-hall" prefetch={true} className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#e7c4ca] bg-white px-5 text-sm font-semibold text-[#783C2D] transition hover:border-[#D54F62] hover:bg-[#fff7f8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] focus-visible:ring-offset-2 sm:px-6">
              Plan a Party
            </Link>
          </div>
        </div>

        <div className="relative order-1 aspect-[16/10] w-full overflow-hidden rounded-[1.35rem] border border-[#f2dce0] bg-[#fff5f6] shadow-[0_24px_56px_-34px_rgba(72,38,38,.45)] sm:aspect-video sm:rounded-[1.75rem] lg:order-2">
          <Image
            src="/images/hero/cakeroven-final.webp"
            alt="Cake Roven handcrafted celebration cakes and café favourites"
            fill
            priority
            fetchPriority="high"
            quality={78}
            decoding="async"
            sizes="(min-width: 1024px) 52vw, (max-width: 639px) 360px, 92vw"
            className="object-cover object-center"
          />

          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 right-3 z-[2] block h-10 w-12 sm:h-12 sm:w-14"
          >
            <Image
              src="/images/hero/cake-roven-logo-cutout.webp"
              alt=""
              fill
              sizes="56px"
              className="object-contain drop-shadow-[0_2px_6px_rgba(80,35,35,.32)]"
            />
          </span>

          <HeroFilmButton />
        </div>
      </div>
    </section>
  );
}
