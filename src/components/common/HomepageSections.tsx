"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, MapPin, MessageCircle, Phone } from "lucide-react";
import { STORE_CONFIG, STORE_MAP_URL } from "@/store/store-config";
import { PortraitVideoPlayer } from "@/components/common/PortraitVideoPlayer";
import { MENU_CATEGORY_REPRESENTATIVE_IMAGES } from "@/data/cake-roven-menu";

const menuCategories = [
  { id: "pizza", title: "Pizzas", image: MENU_CATEGORY_REPRESENTATIVE_IMAGES.pizza },
  { id: "burgers", title: "Burgers", image: "/images/menu-generated/burgers.webp" },
  { id: "pasta", title: "Pasta", image: "/images/menu-generated/pasta.webp" },
  { id: "starters", title: "Starters", image: "/images/menu-generated/veg-starters.webp" },
  { id: "noodles", title: "Indo-Chinese Noodles", image: MENU_CATEGORY_REPRESENTATIVE_IMAGES.noodles },
  { id: "fried-rice", title: "Rice Items", image: MENU_CATEGORY_REPRESENTATIVE_IMAGES["fried-rice"] },
  { id: "sandwiches", title: "Sandwiches", image: "/images/menu-generated/sandwiches.webp" },
  { id: "shakes", title: "Mojitos", image: MENU_CATEGORY_REPRESENTATIVE_IMAGES.shakes },
  { id: "beverages", title: "Lemonades", image: MENU_CATEGORY_REPRESENTATIVE_IMAGES.beverages },
  { id: "desserts", title: "Desserts", image: MENU_CATEGORY_REPRESENTATIVE_IMAGES.desserts },
  { id: "pastries", title: "Pastries", image: MENU_CATEGORY_REPRESENTATIVE_IMAGES.pastries },
] as const;

const MotionSection = ({ children, className = "", id, labelledBy }: { children: ReactNode; className?: string; id?: string; labelledBy?: string }) => {
  return <section id={id} aria-labelledby={labelledBy} className={className}>{children}</section>;
};

export function HomepageCategoryNavigation() {
  const categoriesRef = useRef<HTMLElement>(null);
  const slideCategories = (direction: number) => {
    categoriesRef.current?.scrollBy({ left: direction * Math.max(280, categoriesRef.current.clientWidth * 0.72), behavior: "smooth" });
  };

  return <MotionSection className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8" labelledBy="home-category-title">
    <div className="mb-4 flex items-end justify-between gap-4 sm:mb-5">
      <div><p className="homepage-editorial-label text-[10px] font-semibold uppercase tracking-[.2em] text-[#8f4d59]">From the kitchen</p><h2 id="home-category-title" className="mt-1 font-serif text-2xl font-semibold text-[#783C2D] sm:text-3xl">Find a favourite</h2></div>
      <Link href="/menu" className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-[#783C2D] transition hover:bg-[#FFF3F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]">Full menu <ArrowRight className="h-4 w-4" /></Link>
    </div>
    <div className="group relative">
      <button type="button" onClick={() => slideCategories(-1)} aria-label="Previous food categories" className="absolute left-1 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-[#ead3d6] bg-white/95 text-[#783C2D] shadow-lg transition hover:bg-[#FFF3F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] lg:grid">
        <ArrowLeft className="h-4 w-4" />
      </button>
      <nav ref={categoriesRef} aria-label="Popular food categories" className="no-scrollbar flex snap-x snap-mandatory gap-2.5 overflow-x-auto pb-2 sm:gap-4 sm:pb-3 lg:px-14">
        {menuCategories.map((category, index) => <Link key={category.id} href={`/menu?category=${category.id}#menu-category-navigation`} className="group w-[104px] shrink-0 snap-start rounded-[1.15rem] border border-[#f1e5df] bg-gradient-to-b from-white to-[#fffaf8] p-2 shadow-[0_10px_26px_-24px_rgba(72,43,36,.6)] transition duration-300 hover:-translate-y-1 hover:border-[#e6c4c8] hover:shadow-[0_18px_30px_-24px_rgba(120,60,45,.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] sm:w-[174px] sm:p-3 motion-reduce:transform-none motion-reduce:transition-none">
        <span className={`relative mx-auto block h-20 w-20 overflow-hidden rounded-[.9rem] sm:aspect-square sm:h-auto sm:w-auto ${index % 3 === 0 ? "bg-[#fbf4e7]" : index % 3 === 1 ? "bg-[#fff1f3]" : "bg-[#f5f1df]"}`}><Image src={category.image} alt={`${category.title} from the Cake Roven menu`} fill sizes="(max-width: 639px) 80px, (max-width: 1024px) 22vw, 12vw" className="object-contain p-1.5 transition-transform duration-300 sm:p-2 sm:group-hover:scale-[1.04] motion-reduce:transform-none motion-reduce:transition-none" /></span>
        <span className="mt-2 block min-h-8 text-center text-[11px] font-medium leading-4 text-[#56382f] sm:min-h-9 sm:text-xs">{category.title}</span>
        </Link>)}
      </nav>
      <button type="button" onClick={() => slideCategories(1)} aria-label="Next food categories" className="absolute right-1 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-[#ead3d6] bg-white/95 text-[#783C2D] shadow-lg transition hover:bg-[#FFF3F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] lg:grid">
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
    <p className="mt-1 text-center text-[10px] tracking-wide text-[#705b54] sm:hidden">Swipe to browse categories</p>
  </MotionSection>;
}

export function HomepagePartyInvitation() {
  return <MotionSection className="bg-[#38231C] py-10 text-[#fffaf3] sm:py-14" labelledBy="party-invitation-title">
    <div className="mx-auto grid max-w-7xl items-center gap-6 px-4 sm:px-6 md:grid-cols-[1.1fr_.9fr] lg:px-8">
      <div><p className="homepage-editorial-label text-[10px] font-medium uppercase tracking-[.24em] text-[#e6c898]">A Cake Roven celebration</p><h2 id="party-invitation-title" className="mt-2.5 max-w-xl font-serif text-3xl font-semibold leading-tight sm:mt-3 sm:text-5xl">Some Moments Deserve More.</h2><p className="mt-3 max-w-xl text-sm leading-6 text-white/80 sm:text-base">Celebrate birthdays, anniversaries and life&apos;s beautiful milestones.</p><div className="mt-5 grid grid-cols-1 gap-2.5 min-[380px]:grid-cols-2 sm:mt-6 sm:flex sm:flex-wrap sm:gap-3"><Link href="/party-hall" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#D54F62] px-5 text-sm font-semibold text-white transition hover:bg-[#bd4055] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">Explore Party Hall <ArrowRight className="h-4 w-4" /></Link><a href={`https://wa.me/${STORE_CONFIG.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/25 px-5 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">Enquire Now <MessageCircle className="h-4 w-4" /></a></div></div>
      <div className="relative overflow-hidden rounded-[1.5rem] border border-white/15 bg-[#4b3228] p-5 sm:p-8"><span className="absolute -right-14 -top-16 h-52 w-52 rounded-full border border-[#e6c898]/20" /><span className="absolute -right-7 -top-9 h-36 w-36 rounded-full border border-[#e6c898]/15" /><p className="relative font-serif text-xl italic leading-snug text-[#f3dfbd] sm:text-3xl">A place to gather, celebrate and make a memory.</p><p className="relative mt-3 text-[10px] uppercase tracking-[.18em] text-white/60 sm:mt-4">Cake Roven · Guntur</p><Link href="/party-hall" className="relative mt-5 inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-[#f3d8aa] underline-offset-4 hover:underline sm:mt-6">Discover the celebration space <ArrowUpRight className="h-4 w-4" /></Link></div>
    </div>
  </MotionSection>;
}

export function HomepageStoryPreview() {
  return <MotionSection className="mx-auto max-w-7xl px-4 py-9 sm:px-6 sm:py-14 lg:px-8" labelledBy="home-story-title">
    <div className="grid gap-6 md:grid-cols-[.78fr_1.22fr] md:items-center md:gap-12">
      <div className="md:self-center md:py-6"><p className="homepage-editorial-label text-[10px] font-semibold uppercase tracking-[.22em] text-[#b66b73]">Our story</p><h2 id="home-story-title" className="mt-2 font-serif text-3xl font-semibold leading-tight text-[#783C2D] sm:text-4xl">A Little Dream.<br />A Beautiful Journey.</h2><p className="mt-3 max-w-md text-sm leading-6 text-[#76655c]">Cake Roven began in Guntur with a simple dream: to bring fresh, delicious and heartwarming treats to our community.</p><Link href="/our-story" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-[#d8b7b6] bg-white px-5 text-xs font-semibold text-[#783C2D] transition hover:bg-[#FFF3F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]">Discover Our Story <ArrowRight className="h-4 w-4" /></Link></div>
      <div className="space-y-4 sm:space-y-6">
        <article className="grid items-center gap-4 rounded-[1.4rem] bg-[#fbf8ef] p-3 sm:grid-cols-[.8fr_1.2fr] sm:gap-6 sm:p-4"><div className="relative aspect-[4/3] overflow-hidden rounded-[1rem] border-[4px] border-white shadow-sm"><Image src="/images/story/storefront.webp" alt="Cake Roven storefront in Guntur" fill sizes="(max-width: 640px) 90vw, 30vw" className="object-cover" /></div><div className="px-2 pb-1 sm:px-0"><p className="homepage-editorial-label text-[10px] font-medium uppercase tracking-[.18em] text-[#b66b73]">Chapter 01 · January 8, 2021</p><h3 className="mt-1.5 font-serif text-xl font-semibold text-[#783C2D] sm:text-2xl">Where It All Began</h3><p className="mt-2 text-xs leading-5 text-[#76655c] sm:text-sm sm:leading-6">Founded by two brothers in Guntur, with a dream to bring fresh, delicious and heartwarming treats to the people of the city.</p></div></article>
        <article className="grid items-center gap-4 rounded-[1.4rem] bg-[#fff5f5] p-3 sm:grid-cols-[1.2fr_.8fr] sm:gap-6 sm:p-4"><div className="order-2 px-2 pb-1 sm:order-1 sm:px-0"><p className="homepage-editorial-label text-[10px] font-medium uppercase tracking-[.18em] text-[#b66b73]">Chapter 02 · A journey made with care</p><h3 className="mt-1.5 font-serif text-xl font-semibold text-[#783C2D] sm:text-2xl">Beyond Baking</h3><p className="mt-2 text-xs leading-5 text-[#76655c] sm:text-sm sm:leading-6">From lovingly crafted cakes to a wider menu and shared celebrations, Cake Roven continues to make space for the moments worth remembering.</p></div><div className="relative order-1 aspect-[4/3] overflow-hidden rounded-[1rem] border-[4px] border-white shadow-sm sm:order-2"><Image src="/images/story/cafe-seating.webp" alt="Cake Roven café seating area" fill sizes="(max-width: 640px) 90vw, 30vw" className="object-cover" /></div></article>
      </div>
    </div>
  </MotionSection>;
}

export function HomepageCafeLocation() {
  const directions = STORE_MAP_URL;
  const whatsapp = `https://wa.me/${STORE_CONFIG.phone.replace(/\D/g, "")}`;
  return <section className="bg-[#2c1c17] py-10 text-white sm:py-14" aria-labelledby="home-cafe-title">
    <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 md:grid-cols-[.9fr_1.1fr] md:items-center lg:px-8">
      <div className="order-2 md:order-1"><p className="homepage-editorial-label text-[10px] font-medium uppercase tracking-[.22em] text-[#e6c898]">A little closer to home</p><h2 id="home-cafe-title" className="mt-2 font-serif text-3xl font-semibold leading-tight sm:text-4xl">Your Favourite Place Awaits.</h2><h3 className="mt-2.5 font-serif text-xl italic text-[#f3dfbd] sm:mt-3">Experience Cake Roven.</h3><p className="mt-2 text-sm leading-6 text-white/75">Good food, beautiful spaces and unforgettable moments.</p><address className="mt-4 flex gap-2.5 not-italic text-xs leading-5 text-white/85 sm:mt-5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#e6c898]" /><span>{STORE_CONFIG.address}</span></address><div className="mt-5 grid grid-cols-1 gap-2 min-[380px]:grid-cols-2"><a href={directions} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#f1dfbd] px-4 text-xs font-semibold text-[#38231C] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"><MapPin className="h-4 w-4" />Get Directions</a><a href={`tel:${STORE_CONFIG.phone}`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/20 px-4 text-xs font-semibold text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"><Phone className="h-4 w-4" />Call Us</a><a href={whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/20 px-4 text-xs font-semibold text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"><MessageCircle className="h-4 w-4" />WhatsApp</a><a href={`mailto:${STORE_CONFIG.email}`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/20 px-4 text-xs font-semibold text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"><ArrowUpRight className="h-4 w-4" />Email Cake Roven</a></div></div>
      <div className="order-1 md:order-2">
        <PortraitVideoPlayer
          src="/videos/cake-roven-cafe.mp4"
          poster="/images/cafe-experience/cake-roven-location-poster.webp"
          ariaLabel="Original Cake Roven café exterior and interior video"
          footerLabel="Cake Roven Café · Guntur"
          autoPlayInView={true}
        />
      </div>
    </div>
  </section>;
}
