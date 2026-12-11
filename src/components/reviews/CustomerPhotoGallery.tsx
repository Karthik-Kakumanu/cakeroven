"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Images, X } from "lucide-react";

export interface CustomerPhoto {
  src: string;
  alt: string;
  reviewerName?: string;
}

export function CustomerPhotoGallery({ photos = [] }: { photos?: CustomerPhoto[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const reducedMotion = useReducedMotion() ?? false;
  const activePhoto = activeIndex === null ? null : photos[activeIndex];

  useEffect(() => {
    if (activeIndex === null) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveIndex(null);
      if (event.key === "ArrowRight") setActiveIndex((index) => index === null ? null : (index + 1) % photos.length);
      if (event.key === "ArrowLeft") setActiveIndex((index) => index === null ? null : (index - 1 + photos.length) % photos.length);
      if (event.key === "Tab") {
        const focusable = document.querySelectorAll<HTMLElement>('[aria-label="Customer photo viewer"] button:not([disabled])');
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      returnFocusRef.current?.focus();
    };
  }, [activeIndex, photos.length]);

  return <section aria-labelledby="customer-photo-title" className="mt-12 rounded-[1.6rem] border border-[#f0e2dc] bg-[#FFFCF7] p-5 sm:p-7">
    <div className="flex items-center gap-3">
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF3F5] text-[#D54F62]"><Images className="h-5 w-5" /></span>
      <div><h2 id="customer-photo-title" className="font-serif text-xl font-semibold text-[#783C2D]">Customer photo gallery</h2><p className="mt-0.5 text-xs text-[#8e756c]">Only photos shared with permission will appear here.</p></div>
    </div>
    {photos.length ? <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {photos.map((photo, index) => <button key={`${photo.src}-${index}`} type="button" onClick={() => { returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null; setActiveIndex(index); }} aria-label={`Open photo${photo.reviewerName ? ` shared by ${photo.reviewerName}` : ""}`} className="group relative aspect-square overflow-hidden rounded-2xl bg-[#f4e8e3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]">
        <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 640px) 50vw, 25vw" className="object-cover transition-transform duration-300 group-hover:scale-105" />
      </button>)}
    </div> : <p className="mt-5 rounded-xl border border-dashed border-[#e7d6d1] bg-white/80 px-4 py-5 text-xs leading-5 text-[#8e756c]">No customer photos are available for publication yet. We won’t use contributor photos without permission.</p>}

    <AnimatePresence>
      {activePhoto && <motion.div className="fixed inset-0 z-[90] flex items-center justify-center bg-[#241614]/90 p-3 sm:p-8" role="dialog" aria-modal="true" aria-label="Customer photo viewer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) setActiveIndex(null); }}>
        <button ref={closeButtonRef} type="button" onClick={() => setActiveIndex(null)} aria-label="Close photo viewer" className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#59362e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]"><X className="h-5 w-5" /></button>
        {photos.length > 1 && <button type="button" onClick={() => setActiveIndex((index) => index === null ? null : (index - 1 + photos.length) % photos.length)} aria-label="Previous photo" className="absolute left-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-[#59362e] sm:left-8"><ArrowLeft className="h-5 w-5" /></button>}
        <motion.figure initial={reducedMotion ? false : { scale: 0.96, y: 8 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.97 }} className="relative h-[82vh] w-full max-w-4xl">
          <Image src={activePhoto.src} alt={activePhoto.alt} fill sizes="90vw" className="object-contain" priority />
          {activePhoto.reviewerName && <figcaption className="absolute bottom-0 left-1/2 -translate-x-1/2 rounded-t-xl bg-white/95 px-4 py-2 text-xs font-semibold text-[#783C2D]">Shared by {activePhoto.reviewerName}</figcaption>}
        </motion.figure>
        {photos.length > 1 && <button type="button" onClick={() => setActiveIndex((index) => index === null ? null : (index + 1) % photos.length)} aria-label="Next photo" className="absolute right-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-[#59362e] sm:right-8"><ArrowRight className="h-5 w-5" /></button>}
      </motion.div>}
    </AnimatePresence>
  </section>;
}
