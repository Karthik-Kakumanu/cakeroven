"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { ArrowRight, Camera } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { getVisibleDemoVideos } from "@/data/videoReviews";
import { VideoReviewCard } from "./VideoReviewCard";
import { VideoModal } from "./VideoModal";

export function VideoGallery() {
  const videos = getVisibleDemoVideos();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const reduceMotion = useReducedMotion() ?? false;
  const close = useCallback(() => setActiveIndex(null), []);
  const previous = useCallback(() => setActiveIndex((index) => index === null ? null : (index - 1 + videos.length) % videos.length), [videos.length]);
  const next = useCallback(() => setActiveIndex((index) => index === null ? null : (index + 1) % videos.length), [videos.length]);
  const activeVideo = activeIndex === null ? null : videos[activeIndex];

  if (!videos.length) return null;
  return <>
    <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8" aria-labelledby="video-gallery-title">
      <div className="mx-auto mb-8 max-w-2xl text-center">
        <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.22em] text-[#D54F62]"><Camera className="h-4 w-4" />The Sweeter Side of Life</span>
        <h2 id="video-gallery-title" className="mt-3 font-serif text-3xl font-semibold leading-tight text-[#783C2D] sm:text-4xl">Sweet Moments, Real Smiles.</h2>
        <p className="mt-3 text-sm leading-6 text-[#826b62]">A little inspiration for the celebrations, bakes and café moments that make a day.</p>
        <p className="mt-2 text-[10px] leading-5 text-[#a08b82]">These are licensed stock demonstration clips, not Cake Roven customers, staff or endorsements. <a href="https://www.pexels.com/license/" target="_blank" rel="noreferrer" className="font-semibold underline underline-offset-2">Pexels licence</a></p>
      </div>
      <motion.div data-cursor="DRAG" initial={reduceMotion ? false : { opacity: 0, y: 16 }} whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.08 }} transition={{ duration: reduceMotion ? 0 : 0.45 }} className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto pb-4 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible lg:grid-cols-4">
        {videos.map((video, index) => <VideoReviewCard key={video.id} video={video} index={index} onPlay={() => setActiveIndex(index)} />)}
      </motion.div>
      <div className="mt-3 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Link href="/reviews" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#e6cdd0] bg-white px-5 text-sm font-semibold text-[#9f4755] transition hover:bg-[#FFF3F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]">Explore the review wall <ArrowRight className="h-4 w-4" /></Link>
      </div>
    </section>
    <VideoModal video={activeVideo} onClose={close} onPrevious={previous} onNext={next} />
  </>;
}
