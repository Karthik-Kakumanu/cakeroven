"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { Play } from "lucide-react";
import type { DemoVideo } from "@/data/videoReviews";

export function formatVideoDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;
  return `${minutes}:${String(remaining).padStart(2, "0")}`;
}

export function VideoReviewCard({ video, index, onPlay }: { video: DemoVideo; index: number; onPlay: () => void }) {
  const reducedMotion = useReducedMotion() ?? false;
  return <motion.article initial={reducedMotion ? false : { opacity: 0, y: 18 }} whileInView={reducedMotion ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: reducedMotion ? 0 : 0.42, delay: reducedMotion ? 0 : index * 0.06 }} whileHover={reducedMotion ? undefined : { y: -5, rotate: index % 2 ? -0.5 : 0.5 }} className="w-[78vw] max-w-[310px] shrink-0 snap-center rounded-[1.45rem] border border-[#f0e5dd] bg-white p-3 shadow-[0_18px_38px_-28px_rgba(78,47,39,.42)] sm:w-auto sm:max-w-none sm:snap-none sm:p-3.5">
    <button type="button" data-cursor="PLAY" onClick={onPlay} aria-label={`Play demo footage: ${video.title}, ${formatVideoDuration(video.duration)}`} className="group relative block w-full overflow-hidden rounded-[1.05rem] bg-[#f3e9e3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]">
      <span className="relative block aspect-[9/16] w-full">
        <Image src={video.posterUrl} alt="" fill sizes="(max-width: 640px) 78vw, (max-width: 1024px) 42vw, 23vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.035]" />
        <span className="absolute inset-0 bg-gradient-to-t from-[#321b18]/70 via-transparent to-[#321b18]/10" />
        <span className="absolute left-3 top-3 rounded-full border border-white/60 bg-white/90 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[.14em] text-[#783C2D]">Demo footage</span>
        <span className="absolute bottom-3 right-3 rounded-full bg-[#2b1d14]/75 px-2 py-1 text-[10px] font-semibold text-white">{formatVideoDuration(video.duration)}</span>
        <span className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/70 bg-[#D54F62]/95 text-white shadow-[0_10px_30px_-12px_rgba(65,26,33,.65)] transition-transform duration-300 group-hover:scale-110"><Play className="ml-0.5 h-5 w-5 fill-current" /></span>
      </span>
    </button>
    <div className="flex items-start justify-between gap-2 px-1 pb-1 pt-3">
      <h3 className="font-serif text-base font-semibold leading-snug text-[#783C2D]">{video.title}</h3>
      <span aria-hidden="true" className="mt-0.5 shrink-0 text-[9px] font-semibold uppercase tracking-wide text-[#a47e73]">Stock</span>
    </div>
  </motion.article>;
}
