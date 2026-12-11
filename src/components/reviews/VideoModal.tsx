"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ExternalLink, X } from "lucide-react";
import type { DemoVideo } from "@/data/videoReviews";
import { formatVideoDuration } from "./VideoReviewCard";

export function VideoModal({ video, onClose, onPrevious, onNext }: { video: DemoVideo | null; onClose: () => void; onPrevious: () => void; onNext: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const reducedMotion = useReducedMotion() ?? false;

  useEffect(() => {
    if (!video) return;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); onClose(); }
      if (event.key === "ArrowLeft") onPrevious();
      if (event.key === "ArrowRight") onNext();
      if (event.key !== "Tab") return;
      const focusable = document.querySelectorAll<HTMLElement>('[data-video-modal] button:not([disabled]), [data-video-modal] video[controls]');
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      videoRef.current?.pause();
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus();
    };
  }, [video, onClose, onPrevious, onNext]);

  return <AnimatePresence>
    {video && <motion.div data-video-modal className="fixed inset-0 z-[85] flex items-center justify-center bg-[#251715]/90 p-3 backdrop-blur-md sm:p-6" role="dialog" aria-modal="true" aria-labelledby="demo-video-title" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <motion.section initial={reducedMotion ? false : { opacity: 0, y: 16, scale: 0.985 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.99 }} className="relative flex max-h-[94dvh] w-full max-w-2xl flex-col overflow-hidden rounded-[1.5rem] border border-white/15 bg-[#fffaf7] shadow-2xl">
        <header className="flex items-center justify-between gap-4 border-b border-[#f0e1dd] px-4 py-3 sm:px-5">
          <div className="min-w-0"><p className="text-[9px] font-bold uppercase tracking-[.18em] text-[#D54F62]">Demo footage · not a customer endorsement</p><h2 id="demo-video-title" className="mt-0.5 truncate font-serif text-lg font-semibold text-[#783C2D]">{video.title}</h2></div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close video" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#ead8d5] bg-white text-[#783C2D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]"><X className="h-5 w-5" /></button>
        </header>
        <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-[#1e1513] p-2 sm:p-4">
          <video key={video.id} ref={videoRef} src={video.videoUrl} poster={video.posterUrl} controls controlsList="nodownload nofullscreen noremoteplayback" disablePictureInPicture playsInline preload="none" className="aspect-[9/16] h-[min(76dvh,720px)] max-w-[min(90vw,405px)] rounded-2xl object-cover" aria-label={`${video.title}, ${formatVideoDuration(video.duration)}, stock demonstration video`} />
        </div>
        <footer className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <button type="button" onClick={onPrevious} aria-label="Previous demo video" className="flex h-9 w-9 items-center justify-center rounded-full border border-[#ead8d5] bg-white text-[#783C2D] hover:bg-[#FFF3F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]"><ArrowLeft className="h-4 w-4" /></button>
            <button type="button" onClick={onNext} aria-label="Next demo video" className="flex h-9 w-9 items-center justify-center rounded-full border border-[#ead8d5] bg-white text-[#783C2D] hover:bg-[#FFF3F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]"><ArrowRight className="h-4 w-4" /></button>
            <span className="text-[10px] text-[#8c746b]">{formatVideoDuration(video.duration)} · Demo Footage</span>
          </div>
          {video.sourceUrl ? <a href={video.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#9f4755] hover:underline">Source: {video.creator ?? "Pexels"}<ExternalLink className="h-3 w-3" /></a> : <span className="text-[10px] text-[#9b8178]">Clip source details need confirmation</span>}
        </footer>
      </motion.section>
    </motion.div>}
  </AnimatePresence>;
}
