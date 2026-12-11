"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { CirclePause, CirclePlay, Play } from "lucide-react";
import runwayVideos from "@/data/cake-runway-videos.json";

type RunwayVideo = (typeof runwayVideos)[number];

const LazyCakeReelsViewer = dynamic(
  () => import("./CakeAtelierExperience").then((mod) => ({
    default: function RunwayModal({ index, onClose }: { index: number; onClose: () => void }) {
      const targetId = runwayVideos[index % runwayVideos.length]?.id;
      const resolvedIndex = Math.max(0, mod.allVideos.findIndex((video) => video.id === targetId));
      return <mod.CakeReelsViewer viewer={{ type: "video", index: resolvedIndex }} onClose={onClose} photos={mod.allPhotos} videos={mod.allVideos} />;
    },
  })),
  { ssr: false }
);

function RunwayVideoCard({ video, pauseAll, onOpen }: { video: RunwayVideo; pauseAll: boolean; onOpen: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = buttonRef.current;
    if (!element || !("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
        } else {
          videoRef.current?.pause();
        }
      },
      { rootMargin: "220px", threshold: 0.1 }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    if (pauseAll) videoEl.pause();
  }, [pauseAll]);

  return (
    <button
      ref={buttonRef}
      type="button"
      data-cursor="PLAY"
      onClick={onOpen}
      aria-label="Open Cake Roven cake film"
      className="group relative block h-full w-full overflow-hidden bg-transparent text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] focus-visible:ring-offset-2"
    >
      <video
        ref={videoRef}
        src={visible && !pauseAll ? video.optimizedPath : undefined}
        poster={visible ? video.posterPath : undefined}
        muted
        playsInline
        loop
        preload="none"
        className="h-full w-full object-cover"
      />
      <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
      <span className="pointer-events-none absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/45 bg-black/35 text-white transition group-hover:scale-110">
        <Play className="ml-0.5 h-4 w-4 fill-current" />
      </span>
    </button>
  );
}

export function CakeRunwayHomeFeature() {
  const scroller = useRef<HTMLDivElement>(null);
  const hovered = useRef(false);
  const dragging = useRef(false);
  const pausedByButton = useRef(false);
  const pointerX = useRef(0);
  const scrollAtDown = useRef(0);
  const [manuallyPaused, setManuallyPaused] = useState(false);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    if (mq.matches) pausedByButton.current = true;

    const element = scroller.current;
    if (!element || mq.matches) return;

    let frame = 0;
    let inView = false;
    let last = performance.now();

    const step = (now: number) => {
      const elapsed = Math.min(40, now - last);
      last = now;
      const half = element.scrollWidth / 2;
      if (inView && document.visibilityState === "visible" && !pausedByButton.current && !hovered.current && !dragging.current && half > 0) {
        element.scrollLeft += elapsed * 0.024;
        if (element.scrollLeft >= half) element.scrollLeft -= half;
      }
      if (inView && document.visibilityState === "visible") {
        frame = requestAnimationFrame(step);
      } else {
        frame = 0;
      }
    };
    const startLoop = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };
    const stopLoop = () => {
      if (!frame) return;
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const observer = "IntersectionObserver" in window
      ? new IntersectionObserver(([entry]) => {
          inView = entry.isIntersecting;
          if (inView && document.visibilityState === "visible") startLoop();
          else stopLoop();
        }, { threshold: 0.05 })
      : null;
    observer?.observe(element);
    if (!observer) { inView = true; startLoop(); }

    const onVisibility = () => {
      if (document.visibilityState === "visible" && inView) startLoop();
      else stopLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stopLoop();
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const repeated = [...runwayVideos, ...runwayVideos];

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    dragging.current = true;
    pointerX.current = event.clientX;
    scrollAtDown.current = event.currentTarget.scrollLeft;
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (dragging.current && event.pointerType === "mouse") {
      event.currentTarget.scrollLeft = scrollAtDown.current - (event.clientX - pointerX.current);
    }
  };
  const onPointerUp = () => { dragging.current = false; };

  return (
    <div className="bg-[#241916] py-10 text-white sm:py-14">
      <div className="mx-auto max-w-7xl">
        <section className="relative overflow-hidden py-1" aria-labelledby="home-runway-title">
          <div className="mx-auto mb-5 flex max-w-7xl items-end justify-between gap-4 px-5 sm:px-8">
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[.26em] text-[#f3b2bb]">Cake Videos</p>
              <h2 id="home-runway-title" className="mt-1 font-serif text-2xl font-semibold text-white sm:text-3xl">See Our Cakes in Motion</h2>
            </div>
            <button
              type="button"
              onClick={() => {
                pausedByButton.current = !pausedByButton.current;
                setManuallyPaused(pausedByButton.current);
              }}
              aria-pressed={manuallyPaused || reducedMotion}
              className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border border-white/20 px-3 text-[10px] font-medium text-white/90 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3b2bb]"
            >
              {manuallyPaused || reducedMotion ? <CirclePlay className="h-4 w-4" /> : <CirclePause className="h-4 w-4" />}
              {manuallyPaused || reducedMotion ? "Play videos" : "Pause videos"}
            </button>
          </div>
          <div
            ref={scroller}
            onPointerEnter={() => { hovered.current = true; }}
            onPointerLeave={() => { hovered.current = false; dragging.current = false; }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            className="no-scrollbar flex cursor-grab gap-3 overflow-x-auto px-5 active:cursor-grabbing sm:gap-4 sm:px-8"
            style={{ touchAction: "pan-x" }}
            aria-label="Cake videos. Swipe or drag to browse."
          >
            {repeated.map((video, index) => (
              <div
                key={`${video.id}-${index}`}
                className="w-[145px] shrink-0 overflow-hidden rounded-[1.3rem] border border-white/10 sm:w-[178px]"
                style={{ aspectRatio: `${video.width || 9} / ${video.height || 16}` }}
              >
                <RunwayVideoCard video={video} pauseAll={viewerIndex !== null} onOpen={() => setViewerIndex(index % runwayVideos.length)} />
              </div>
            ))}
          </div>
          <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-[#241916] to-transparent" />
        </section>
      </div>
      {viewerIndex !== null && <LazyCakeReelsViewer index={viewerIndex} onClose={() => setViewerIndex(null)} />}
    </div>
  );
}
