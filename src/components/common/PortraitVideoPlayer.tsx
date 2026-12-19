"use client";

import { useEffect, useRef, useState } from "react";
import { Maximize2, X } from "lucide-react";

interface PortraitVideoPlayerProps {
  src: string;
  fallbackSrc?: string;
  poster: string;
  ariaLabel: string;
  footerLabel?: string;
  autoPlayInView?: boolean;
  onSyncTrigger?: boolean;
}

export function PortraitVideoPlayer({
  src,
  fallbackSrc,
  poster,
  ariaLabel,
  footerLabel = "Cake Roven Café · Guntur",
  autoPlayInView = false,
}: PortraitVideoPlayerProps) {
  void footerLabel;
  const inlineRef = useRef<HTMLVideoElement | null>(null);
  const fullRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const expandButtonRef = useRef<HTMLButtonElement | null>(null);
  const [inView, setInView] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [fullViewOpen, setFullViewOpen] = useState(false);
  const [resumeTime, setResumeTime] = useState(0);
  const [firstViewAutoplay, setFirstViewAutoplay] = useState(false);

  const viewedStorageKey = `cakeroven:intro-video-viewed:${src}`;

  useEffect(() => {
    try {
      setFirstViewAutoplay(window.localStorage.getItem(viewedStorageKey) !== "1");
    } catch {
      setFirstViewAutoplay(true);
    }
  }, [viewedStorageKey]);

  useEffect(() => {
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting && entry.intersectionRatio >= 0.18;
        setInView(visible);
        if (!visible && !fullViewOpen) {
          inlineRef.current?.pause();
        }
      },
      { threshold: [0, 0.18, 0.45], rootMargin: "160px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [fullViewOpen]);

  useEffect(() => {
    if (!autoPlayInView || !firstViewAutoplay || fullViewOpen) return;
    const video = inlineRef.current;
    if (!video) return;
    if (!inView || reducedMotion || document.visibilityState === "hidden") {
      video.pause();
    } else {
      video.muted = true;
      void video.play().catch(() => undefined);
    }
  }, [autoPlayInView, firstViewAutoplay, inView, reducedMotion, fullViewOpen]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        inlineRef.current?.pause();
        fullRef.current?.pause();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    if (!fullViewOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const fullVideo = fullRef.current;
    if (fullVideo) {
      try {
        fullVideo.currentTime = resumeTime;
      } catch {
        // Ignore seek errors before metadata loads
      }
      fullVideo.muted = false;
      void fullVideo.play().catch(() => {
        if (fullRef.current) {
          fullRef.current.muted = true;
          void fullRef.current.play().catch(() => undefined);
        }
      });
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeFullView();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [fullViewOpen, resumeTime]);

  const openFullView = () => {
    const inlineVideo = inlineRef.current;
    if (inlineVideo) {
      setResumeTime(inlineVideo.currentTime || 0);
      inlineVideo.pause();
    }
    setFullViewOpen(true);
  };

  const closeFullView = () => {
    const fullVideo = fullRef.current;
    const inlineVideo = inlineRef.current;
    if (fullVideo && inlineVideo) {
      try {
        inlineVideo.currentTime = fullVideo.currentTime || 0;
      } catch {
        // Ignore seek errors
      }
    }
    fullVideo?.pause();
    setFullViewOpen(false);
    requestAnimationFrame(() => expandButtonRef.current?.focus());
  };

  return (
    <>
      <div
        ref={containerRef}
        className="mx-auto w-full max-w-[285px] overflow-hidden rounded-[1.75rem] border border-white/15 bg-[#211713] shadow-[0_24px_60px_-34px_rgba(0,0,0,.85)] sm:max-w-[325px]"
      >
        <div className="relative aspect-[9/16] w-full bg-[#1B100E]">
          <video
            ref={inlineRef}
            src={inView ? src : undefined}
            aria-label={ariaLabel}
            muted
            autoPlay={autoPlayInView && firstViewAutoplay && inView && !reducedMotion && !fullViewOpen}
            loop
            playsInline
            controls
            controlsList="nodownload nofullscreen noremoteplayback"
            disablePictureInPicture
            preload="metadata"
            poster={poster}
            onPlay={() => {
              try {
                window.localStorage.setItem(viewedStorageKey, "1");
              } catch {
                // Video playback should never fail because storage is unavailable.
              }
              setFirstViewAutoplay(false);
            }}
            className="h-full w-full object-cover"
          >
            {inView && <source src={src} type="video/mp4" />}
            {inView && fallbackSrc ? <source src={fallbackSrc} type="video/webm" /> : null}
            <track kind="captions" />
          </video>

          <button
            ref={expandButtonRef}
            type="button"
            onClick={openFullView}
            aria-label="Open video in 9:16 mobile full view"
            className="absolute right-3 top-3 z-10 inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/25 bg-[#1B100E]/80 px-3 py-1.5 text-[11px] font-semibold text-[#FFF9F4] backdrop-blur-sm transition hover:bg-[#D54F62] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C596]"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span>Full View</span>
          </button>
        </div>

      </div>

      {fullViewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="9:16 mobile reel video full view"
          className="fixed inset-0 z-[120] flex items-center justify-center bg-[#120A08]/95 p-3 backdrop-blur-md sm:p-6"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeFullView();
          }}
        >
          <button
            type="button"
            onClick={closeFullView}
            aria-label="Close mobile full view"
            className="absolute right-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#241614] text-white shadow-lg transition hover:bg-[#D54F62] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C596]"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Enforces crisp 9:16 mobile reel aspect ratio across desktop & phones */}
          <div
            data-mobile-reel-modal="true"
            className="relative aspect-[9/16] h-[min(88dvh,820px)] max-w-[min(92vw,460px)] overflow-hidden rounded-[2rem] border border-white/20 bg-black shadow-[0_30px_90px_rgba(0,0,0,0.85)]"
          >
            <video
              ref={fullRef}
              poster={poster}
              aria-label={ariaLabel}
              controls
              controlsList="nodownload nofullscreen noremoteplayback"
              disablePictureInPicture
              playsInline
              loop
              className="h-full w-full object-cover"
            >
              <source src={src} type="video/mp4" />
              {fallbackSrc ? <source src={fallbackSrc} type="video/webm" /> : null}
              <track kind="captions" />
            </video>
          </div>
        </div>
      )}
    </>
  );
}
