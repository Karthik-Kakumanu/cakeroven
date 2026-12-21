"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { PointerEvent, TouchEvent } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowRight, BookOpen, Camera, ChevronLeft, ChevronRight, CirclePause, CirclePlay, Expand, Heart, Maximize2, Minus, Pause, Play, Plus, RotateCcw, Share2, ShoppingBag, Volume2, VolumeX, X } from "lucide-react";
import mediaData from "@/data/cake-atelier-media.json";
import { CUSTOMER_REVIEWS } from "@/data/reviews";
import { STORE_CONFIG, STORE_MAP_URL } from "@/store/store-config";
import type { CustomizationOption, MenuItem } from "@/types/cafe";
import { useCartStore } from "@/store/cart-store";
import dynamic from "next/dynamic";

const DynamicCakeWorldExperience = dynamic(
  () => import("./CakeWorldExperience").then((mod) => mod.CakeWorldExperience),
  { ssr: true }
);

export type Media = (typeof mediaData.items)[number] & {
  publicVisible?: boolean;
  occasionTags?: string[];
  designTags?: string[];
  collectionIds?: string[];
  editorialDetail?: boolean;
  heroRole?: "center" | "left" | "right" | null;
  lookbookSpread?: number | null;
  lookbookPosition?: "left" | "right" | null;
  galleryDisplayOrder?: number;
};
export type ViewerState = { type: "photo" | "video"; index: number } | null;
const IMAGE_EXTENSIONS = /\.(avif|gif|jpe?g|png|webp)$/i;
const VIDEO_EXTENSIONS = /\.(m4v|mov|mp4|webm|ogg)$/i;
function isImageMedia(item: Media) {
  return item.mediaType === "photo" && IMAGE_EXTENSIONS.test(item.optimizedPath ?? item.sourcePath ?? "");
}
function isVideoMedia(item: Media) {
  return item.mediaType === "video" && VIDEO_EXTENSIONS.test(item.optimizedPath ?? item.sourcePath ?? "");
}
// Keep every active cake photograph in the public archive. `publicVisible` is
// used for editorial curation, but the Cakes page is the complete customer
// lookbook and should not hide the rest of the supplied cake designs.
export const allPhotos = (mediaData.items.filter((item) => isImageMedia(item as Media) && item.active) as Media[])
  .sort((a, b) => (a.galleryDisplayOrder ?? a.displayOrder ?? 0) - (b.galleryDisplayOrder ?? b.displayOrder ?? 0));
// The third source reel is excluded from all public cake-video surfaces until
// its orientation/content is replaced with an approved version.
export const allVideos = mediaData.items.filter((item) => isVideoMedia(item as Media) && item.active).filter((_, index) => index !== 2) as Media[];
export const runwayVideos = allVideos.filter((item) => item.runway).slice(0, 10);
export const OCCASION_FILTERS = [
  { id: "birthday", label: "Birthday" },
  { id: "kids-birthday", label: "Kids’ Birthday" },
  { id: "wedding", label: "Wedding" },
  { id: "anniversary", label: "Anniversary" },
  { id: "baby-shower", label: "Baby Shower" },
  { id: "special-occasions", label: "Special Occasions" },
  { id: "achievements", label: "Achievements" },
].filter((category) => allPhotos.some((photo) => photo.occasionTags?.includes(category.id)));
export const DESIGN_FILTERS = [
  { id: "luxury-multitier", label: "Tiered & Elegant" },
  { id: "floral-butterfly", label: "Floral & Butterfly" },
  { id: "character-theme", label: "Character Cakes" },
  { id: "minimalist", label: "Simple Designs" },
  { id: "vintage-heart", label: "Heart & Vintage" },
  { id: "artistic", label: "Artistic Designs" },
].filter((category) => allPhotos.some((photo) => photo.designTags?.includes(category.id)));
export const SIGNATURE_COLLECTIONS = (() => {
  const collections = [
  { id: "royal", name: "Elegant Tiered Cakes", caption: "Statement cakes for big celebrations.", designTag: "luxury-multitier" },
  { id: "buttercream", name: "Floral Cakes", caption: "Flowers and soft details, finished by hand.", designTag: "floral-butterfly" },
  { id: "wonderland", name: "Character Cakes", caption: "Fun designs inspired by favourite characters.", designTag: "character-theme" },
  { id: "love", name: "Heart & Romantic Cakes", caption: "For anniversaries and moments worth celebrating.", designTag: "vintage-heart" },
  { id: "little", name: "Simple & Elegant Cakes", caption: "Clean designs with thoughtful details.", designTag: "minimalist" },
  { id: "milestones", name: "Celebration Cakes", caption: "Made for birthdays, achievements, and big moments.", designTag: "artistic" },
  ].map((collection) => ({ ...collection, photos: allPhotos.filter((photo) => photo.collectionIds?.includes(collection.id)) }))
    .filter((collection) => collection.photos.length > 0);
  const usedThumbnailIds = new Set<string>();
  return collections.map((collection) => {
    const thumbnail = collection.photos.find((photo) => !usedThumbnailIds.has(photo.id)) ?? collection.photos[0];
    usedThumbnailIds.add(thumbnail.id);
    return { ...collection, thumbnail };
  });
})();

export const CAKE_MENU_SECTIONS = [
  {
    title: "Classic flavours",
    note: "Fresh cream cakes · ½ kg / 1 kg",
    items: [
      ["Vanilla · Pineapple · Strawberry · Butterscotch", "₹600", "₹1,000"],
      ["Black Currant · Blueberry", "₹600", "₹1,000"],
      ["White Forest · Black Forest", "₹600", "₹1,000"],
      ["Caramel & Nuts", "₹600", "₹1,000"],
      ["Choco Nut", "₹600", "₹1,300"],
      ["Choco Truffle", "₹600", "₹1,300"],
      ["Choco Chip", "₹600", "₹1,300"],
      ["Choco Oreo", "₹600", "₹1,300"],
      ["Choco Almond", "₹600", "₹1,300"],
      ["Honey Almond", "₹600", "₹1,300"],
      ["Milky Badam", "₹600", "₹1,300"],
    ],
  },
  {
    title: "Signature cakes",
    note: "Specialty designs · 1 kg minimum where marked",
    items: [
      ["Red Velvet", "₹700", "₹1,300"],
      ["Choco Fantasy · Full Chocolate", "—", "₹1,800"],
      ["Belgium Chocolate · White Chocolate", "—", "₹2,000"],
      ["French Delight", "—", "₹2,500"],
      ["KitKat", "—", "₹1,600"],
      ["Fresh Fruit · Mango · Kiwi · Litchi", "—", "₹1,500"],
      ["Pineapple & Cherry", "—", "₹1,500"],
      ["Rasmalai · Gulab Jamun", "—", "₹1,800"],
      ["Fondant Cake", "—", "₹1,800"],
      ["Ferrero Rocher · Hazelnut", "—", "₹1,800"],
      ["Nutella Cake", "—", "₹2,000"],
      ["Cheesecake", "—", "₹2,000"],
      ["Choco Dry Fruit Cake", "—", "₹2,000"],
    ],
  },
] as const;

const activeRunwayVideos = new Set<HTMLVideoElement>();
function getVideoFallback(media: Media) {
  return media.posterPath
    ?? allPhotos.find((photo) => (media.relatedMediaIds as readonly string[] | undefined)?.includes(photo.id))?.optimizedPath
    ?? allPhotos[(media.displayOrder ?? 0) % Math.max(1, allPhotos.length)]?.optimizedPath
    ?? "/images/cake-atelier/normalized/cr-cake-0001.webp";
}

function playVisibleVideo(video: HTMLVideoElement) {
  const max = window.matchMedia("(max-width: 767px)").matches ? 1 : 2;
  activeRunwayVideos.add(video);
  while (activeRunwayVideos.size > max) {
    const oldest = activeRunwayVideos.values().next().value as HTMLVideoElement | undefined;
    if (!oldest || oldest === video) break;
    oldest.pause();
    activeRunwayVideos.delete(oldest);
  }
  video.muted = true;
  void video.play().catch(() => undefined);
}

export function AutoVideo({ media, onOpen, pauseAll = false, className = "" }: { media: Media; onOpen: () => void; pauseAll?: boolean; className?: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const visibleRef = useRef(false);
  const [visible, setVisible] = useState(false);
  const [autoplayFailed, setAutoplayFailed] = useState(false);
  const [mediaFailed, setMediaFailed] = useState(false);
  useEffect(() => {
    const element = videoRef.current;
    if (!element || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      visibleRef.current = entry.isIntersecting && entry.intersectionRatio >= 0.35;
      setVisible(visibleRef.current);
      if (!visibleRef.current) {
        element.pause();
        activeRunwayVideos.delete(element);
      }
    }, { threshold: [0, 0.35, 0.6] });
    observer.observe(element);
    return () => { observer.disconnect(); element.pause(); activeRunwayVideos.delete(element); };
  }, []);
  useEffect(() => {
    const element = videoRef.current;
    if (!element) return;
    if (pauseAll || document.visibilityState === "hidden" || !visible) {
      element.pause();
      activeRunwayVideos.delete(element);
    } else {
      playVisibleVideo(element);
    }
  }, [visible, pauseAll]);
  useEffect(() => {
    const onVisibility = () => {
      const element = videoRef.current;
      if (!element) return;
      if (document.visibilityState === "hidden") element.pause();
      else if (visibleRef.current && !pauseAll) playVisibleVideo(element);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [pauseAll]);
  return (
    <button type="button" data-cursor="PLAY" onClick={onOpen} className={`group relative block w-full overflow-hidden bg-transparent text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] focus-visible:ring-offset-2 ${className}`} aria-label="Open Cake Roven cake film">
      {!mediaFailed && <video ref={videoRef} src={visible && !pauseAll ? media.optimizedPath ?? undefined : undefined} poster={getVideoFallback(media)} muted playsInline loop preload="none" {...({ loading: "lazy" } as Record<string, string>)} onPlay={() => setAutoplayFailed(false)} onError={() => { setMediaFailed(true); setAutoplayFailed(false); activeRunwayVideos.delete(videoRef.current!); }} className="h-full w-full object-cover" />}
      {mediaFailed && <Image src={getVideoFallback(media)} alt={media.alt || "Handcrafted Cake Roven cake"} fill sizes="(max-width: 640px) 70vw, 220px" className="object-cover" />}
      {(autoplayFailed || !visible || mediaFailed) && <span className="pointer-events-none absolute inset-0 grid place-items-center bg-black/10"><span className="grid h-11 w-11 place-items-center rounded-full border border-white/70 bg-black/30 text-white backdrop-blur-sm"><Play className="ml-0.5 h-4 w-4 fill-current" /></span></span>}
    </button>
  );
}

function useRunwayMotion(reducedMotion: boolean) {
  const scroller = useRef<HTMLDivElement>(null);
  const pausedByButton = useRef(reducedMotion);
  const hovered = useRef(false);
  const dragging = useRef(false);
  const pointerX = useRef(0);
  const scrollAtDown = useRef(0);
  const [manuallyPaused, setManuallyPaused] = useState(reducedMotion);
  useEffect(() => {
    const element = scroller.current;
    if (!element || reducedMotion) return;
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
  }, [reducedMotion]);
  const togglePause = () => {
    pausedByButton.current = !pausedByButton.current;
    setManuallyPaused(pausedByButton.current);
  };
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    dragging.current = true;
    pointerX.current = event.clientX;
    scrollAtDown.current = event.currentTarget.scrollLeft;
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (dragging.current && event.pointerType === "mouse") event.currentTarget.scrollLeft = scrollAtDown.current - (event.clientX - pointerX.current);
  };
  const onPointerUp = () => { dragging.current = false; };
  const handlers = {
    onPointerEnter: () => { hovered.current = true; },
    onPointerLeave: () => { hovered.current = false; dragging.current = false; },
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel: onPointerUp,
  };
  return { scroller, handlers, togglePause, manuallyPaused };
}

function CakeRunway({ onOpen, pauseVideos, compact = false, editorial = false, tone = "dark" }: { onOpen: (index: number) => void; pauseVideos: boolean; compact?: boolean; editorial?: boolean; tone?: "dark" | "light" }) {
  const reducedMotion = useReducedMotion() ?? false;
  const motionState = useRunwayMotion(reducedMotion);
  const repeated = [...runwayVideos, ...runwayVideos];
  const light = tone === "light";
  return (
    <section className={`relative overflow-hidden ${editorial ? "" : light ? "bg-[#f8ebe7] py-9 text-[#442923] sm:py-12" : "bg-[#251a18] py-9 text-white sm:py-12"}`} aria-label={editorial ? "Cake Roven moving video exhibition" : undefined} aria-labelledby={editorial ? undefined : compact ? "home-runway-title" : "runway-title"}>
      {!editorial && <div className="mx-auto mb-5 flex max-w-7xl items-end justify-between gap-4 px-5 sm:px-8">
        <div><p className={`text-[9px] font-semibold uppercase tracking-[.26em] ${light ? "text-[#a95061]" : "text-[#f3b2bb]"}`}>Cake Videos</p><h2 id={compact ? "home-runway-title" : "runway-title"} className={`mt-1 font-serif text-2xl font-semibold sm:text-3xl ${light ? "text-[#3f2824]" : "text-white"}`}>See Our Cakes in Motion</h2></div>
        <button type="button" onClick={motionState.togglePause} aria-pressed={motionState.manuallyPaused} className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-3 text-[10px] font-medium transition focus-visible:outline-none focus-visible:ring-2 ${light ? "border-[#d9c2bd] bg-white/60 text-[#5b3e37] hover:bg-white focus-visible:ring-[#D54F62]" : "border-white/20 text-white/90 hover:bg-white/10 focus-visible:ring-[#f3b2bb]"}`}>
          {motionState.manuallyPaused ? <CirclePlay className="h-4 w-4" /> : <CirclePause className="h-4 w-4" />}{motionState.manuallyPaused ? "Play videos" : "Pause videos"}
        </button>
      </div>}
      {editorial && <div className="mb-2 flex items-center justify-between gap-3 px-1"><span className="text-[9px] font-medium text-[#967b72]">Swipe or drag to browse</span><button type="button" onClick={motionState.togglePause} aria-pressed={motionState.manuallyPaused} className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#ead7d5] bg-white px-3 text-[9px] font-semibold text-[#783C2D] transition hover:border-[#D54F62]">{motionState.manuallyPaused ? <CirclePlay className="h-3.5 w-3.5" /> : <CirclePause className="h-3.5 w-3.5" />}{motionState.manuallyPaused ? "Play videos" : "Pause videos"}</button></div>}
      {reducedMotion && <p className={`mb-3 text-[10px] ${editorial ? "px-1 text-[#967b72]" : light ? "px-5 text-[#826a63] sm:px-8" : "px-5 text-white/60 sm:px-8"}`}>Automatic movement is off because reduced motion is enabled. Swipe or drag to browse.</p>}
      <div ref={motionState.scroller} {...motionState.handlers} className={`no-scrollbar flex cursor-grab gap-3 overflow-x-auto active:cursor-grabbing sm:gap-4 ${editorial ? "px-1 py-2" : "px-5 sm:px-8"}`} style={{ touchAction: "pan-x" }} aria-label="Cake videos. Swipe or drag to browse.">
        {repeated.map((video, index) => <div key={`${video.id}-${index}`} className={`rotate-0 shrink-0 overflow-hidden rounded-[1.3rem] ${editorial ? `w-[clamp(9rem,17vw,13rem)] bg-[#fffaf7] ring-1 ring-[#eddeda] shadow-[0_12px_28px_-20px_rgba(75,45,40,.35)] ${index % runwayVideos.length === 2 ? "sm:scale-[1.035] sm:shadow-[0_16px_34px_-18px_rgba(120,60,45,.35)] sm:ring-[#dfb8b7]" : ""}` : `${light ? "border border-[#e9d8d2] bg-white/40" : "border border-white/10"} ${compact ? "w-[145px] sm:w-[178px]" : "w-[168px] sm:w-[205px]"}`}`} style={{ aspectRatio: video.width && video.height && video.width > video.height ? `${video.height} / ${video.width}` : `${video.width || 9} / ${video.height || 16}`, transform: "none" }}>
          <AutoVideo media={video} pauseAll={pauseVideos} onOpen={() => onOpen((index % runwayVideos.length))} className={`h-full ${editorial ? "bg-[#fffaf7]" : ""}`} />
        </div>)}
      </div>
      {!editorial && <div className={`pointer-events-none absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t ${light ? "from-[#f8ebe7]" : "from-[#251a18]"} to-transparent`} />}
    </section>
  );
}

function PhotoCard({ media, onOpen, compact = false, index = 0 }: { media: Media; onOpen: (origin: HTMLButtonElement) => void; compact?: boolean; index?: number }) {
  const tilt = compact ? "" : index % 3 === 1 ? "sm:-rotate-[.7deg]" : index % 3 === 2 ? "sm:rotate-[.55deg]" : "";
  return <button type="button" data-cursor="VIEW" onClick={(event) => onOpen(event.currentTarget)} className={`group relative mb-3 block w-full break-inside-avoid overflow-hidden rounded-[1rem] bg-[#f7eeeb] text-left shadow-[0_12px_30px_-24px_rgba(70,43,36,.45)] transition duration-300 hover:-translate-y-1 hover:rotate-0 hover:shadow-[0_20px_38px_-24px_rgba(70,43,36,.38)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] focus-visible:ring-offset-2 sm:mb-4 motion-reduce:transform-none motion-reduce:transition-none ${tilt}`} aria-label="Open cake photo">
    <Image src={media.optimizedPath!} alt={media.alt || "Handcrafted Cake Roven celebration cake"} width={media.width || 900} height={media.height || 1200} sizes={compact ? "(max-width: 640px) 45vw, 23vw" : "(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 20vw"} loading={media.featured ? "eager" : "lazy"} className="h-auto w-full transition-transform duration-[600ms] ease-[cubic-bezier(.2,.75,.25,1)] group-hover:scale-[1.06] motion-reduce:transform-none motion-reduce:transition-none" />
    {!compact && <span className="pointer-events-none absolute inset-0 flex items-end justify-between bg-gradient-to-t from-black/35 via-transparent to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"><span className="translate-y-1 text-[10px] font-medium text-white transition-transform duration-300 group-hover:translate-y-0 group-focus-visible:translate-y-0">View cake</span><Maximize2 className="h-4 w-4 text-white" /></span>}
  </button>;
}

export function CakeReelsViewer({ viewer, onClose, photos: sourcePhotos, videos: sourceVideos }: { viewer: ViewerState; onClose: () => void; photos: Media[]; videos: Media[] }) {
  // Keep the viewer isolated too, so a caller can never mix the two media feeds.
  const photos = sourcePhotos.filter(isImageMedia);
  const videos = sourceVideos.filter(isVideoMedia);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [videoFailed, setVideoFailed] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [shareMessage, setShareMessage] = useState("");
  const reducedMotion = useReducedMotion() ?? false;
  const videoRef = useRef<HTMLVideoElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const filmstripRef = useRef<HTMLDivElement>(null);
  const startX = useRef(0);
  const pinchStart = useRef(0);
  const pinchZoomStart = useRef(1);
  const lastTap = useRef(0);
  const panDrag = useRef<{ active: boolean; x: number; y: number; originX: number; originY: number }>({ active: false, x: 0, y: 0, originX: 0, originY: 0 });
  const previousScroll = useRef(0);
  const close = useCallback(() => { onClose(); window.scrollTo({ top: previousScroll.current, behavior: "instant" as ScrollBehavior }); }, [onClose]);
  // This component uses a local active record so navigation never closes the viewer.
  const [localViewer, setLocalViewer] = useState<ViewerState>(viewer);
  useEffect(() => { setLocalViewer(viewer); }, [viewer]);
  const currentIndex = localViewer?.index ?? 0;
  const currentMedia = localViewer ? (localViewer.type === "video" ? videos[currentIndex] : photos[currentIndex]) : null;
  useEffect(() => { setVideoFailed(false); setPlaying(true); }, [currentMedia?.id]);
  const navigate = useCallback((delta: number) => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setLocalViewer((current) => {
      if (!current) return current;
      const source = current.type === "video" ? videos : photos;
      return { ...current, index: (current.index + delta + source.length) % source.length };
    });
  }, [videos, photos]);
  useEffect(() => {
    if (!viewer) return;
    previousScroll.current = window.scrollY;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus({ preventScroll: true });
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight" || event.key === "ArrowDown") navigate(1);
      if (event.key === "ArrowLeft" || event.key === "ArrowUp") navigate(-1);
      if (event.key === "Tab" && modalRef.current) {
        const focusable = Array.from(modalRef.current.querySelectorAll<HTMLElement>('button:not(:disabled),a[href]')).filter((element) => element.offsetParent !== null);
        if (focusable.length < 2) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", keydown);
    return () => { document.body.style.overflow = old; window.removeEventListener("keydown", keydown); };
  }, [viewer, close, navigate]);
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = muted;
    if (playing) void video.play().catch(() => setPlaying(false));
    else video.pause();
  }, [currentMedia, muted, playing]);
  useEffect(() => {
    if (!currentMedia || localViewer?.type !== "photo") return;
    filmstripRef.current?.querySelector<HTMLElement>("[data-active-thumbnail='true']")?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [currentMedia?.id, localViewer?.type]);
  if (!viewer || !currentMedia) return null;
  const onShare = async () => {
    const url = new URL("/cakes", window.location.origin);
    url.searchParams.set(localViewer?.type === "video" ? "reel" : "design", currentMedia.id);
    const title = localViewer?.type === "video" ? "Cake video from Cake Roven" : "Cake photo from Cake Roven";
    const text = localViewer?.type === "video" ? "Watch this Cake Roven cake video." : "See this handcrafted cake from Cake Roven.";
    try {
      if (navigator.share) await navigator.share({ title, text, url: url.toString() });
      else { await navigator.clipboard.writeText(url.toString()); setShareMessage("Cake link copied"); }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      try { await navigator.clipboard.writeText(url.toString()); setShareMessage("Cake link copied"); }
      catch { setShareMessage("Could not copy the link"); }
    }
    window.setTimeout(() => setShareMessage(""), 1800);
  };
  const designUrl = new URL("/cakes", window.location.origin);
  designUrl.searchParams.set(localViewer?.type === "video" ? "reel" : "design", currentMedia.id);
  const enquiry = `https://wa.me/${STORE_CONFIG.phone.replace("+", "")}?text=${encodeURIComponent(`Hello Cake Roven, I like this cake design: ${designUrl.toString()}. Is it available, and how can I place an order?`)}`;
  const onTouchStart = (event: TouchEvent) => {
    startX.current = event.touches[0]?.clientX ?? 0;
    if (event.touches.length === 2) {
      const dx = event.touches[0].clientX - event.touches[1].clientX;
      const dy = event.touches[0].clientY - event.touches[1].clientY;
      pinchStart.current = Math.hypot(dx, dy);
      pinchZoomStart.current = zoom;
    }
  };
  const onTouchMove = (event: TouchEvent) => {
    if (event.touches.length === 2 && pinchStart.current > 0) {
      event.preventDefault();
      const dx = event.touches[0].clientX - event.touches[1].clientX;
      const dy = event.touches[0].clientY - event.touches[1].clientY;
      setZoom(Math.max(1, Math.min(3, pinchZoomStart.current * Math.hypot(dx, dy) / pinchStart.current)));
    } else if (event.touches.length === 1 && zoom > 1 && panDrag.current.active) {
      event.preventDefault();
      setPan({ x: panDrag.current.originX + event.touches[0].clientX - panDrag.current.x, y: panDrag.current.originY + event.touches[0].clientY - panDrag.current.y });
    }
  };
  const onTouchEnd = (event: TouchEvent) => {
    if (event.changedTouches.length === 1 && localViewer?.type === "video") {
      const change = startX.current - event.changedTouches[0].clientX;
      if (Math.abs(change) > 60) navigate(change > 0 ? 1 : -1);
    } else if (event.changedTouches.length === 1 && localViewer?.type === "photo") {
      const change = event.changedTouches[0].clientX - startX.current;
      if (Math.abs(change) > 75 && zoom === 1) navigate(change < 0 ? 1 : -1);
      else if (Math.abs(change) < 12 && zoom === 1) {
        const now = Date.now();
        if (now - lastTap.current < 320) { setZoom(2); setPan({ x: 0, y: 0 }); lastTap.current = 0; }
        else lastTap.current = now;
      }
    }
    panDrag.current.active = false;
    pinchStart.current = 0;
  };
  return <AnimatePresence><motion.div ref={modalRef} data-cake-photo-viewer role="dialog" aria-modal="true" aria-label={currentMedia.mediaType === "video" ? "Cake video viewer" : "Cake photo viewer"} key="cake-viewer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[180] flex items-center justify-center bg-[#171111]/95 p-2 text-white backdrop-blur-md sm:p-5">
    <button ref={closeButtonRef} type="button" onClick={close} aria-label="Close viewer" className="absolute right-3 top-3 z-20 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-black/45 text-white hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3b2bb]" style={{ top: "max(.75rem, env(safe-area-inset-top))", right: "max(.75rem, env(safe-area-inset-right))" }}><X className="h-5 w-5" /></button>
    <button type="button" onClick={() => navigate(-1)} aria-label="Previous cake" className="absolute left-2 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-black/45 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3b2bb] sm:grid"><ChevronLeft className="h-5 w-5" /></button>
    <button type="button" onClick={() => navigate(1)} aria-label="Next cake" className="absolute right-2 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-black/45 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3b2bb] sm:grid"><ChevronRight className="h-5 w-5" /></button>
    <div className="flex h-full w-full max-w-[min(100%,1150px)] flex-col items-center justify-center gap-3 pt-[max(3.5rem,env(safe-area-inset-top))] pb-[max(.5rem,env(safe-area-inset-bottom))] sm:pt-12">
      <div className="relative flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden" onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd} onWheel={(event) => { if (localViewer?.type !== "photo") return; event.preventDefault(); setZoom((v) => Math.max(1, Math.min(3, v + (event.deltaY < 0 ? .15 : -.15)))); }} style={{ touchAction: localViewer?.type === "photo" ? "none" : "pan-y" }}>
        {localViewer?.type === "video" ? <div className="relative aspect-[9/16] h-[min(82dvh,800px)] max-w-[min(92vw,450px)] overflow-hidden rounded-[1.75rem] border border-white/15 bg-black shadow-2xl">{videoFailed ? <Image src={getVideoFallback(currentMedia)} alt={currentMedia.alt || "Handcrafted Cake Roven cake"} fill sizes="(max-width: 640px) 92vw, 450px" priority className="object-cover" /> : <video key={currentMedia.id} ref={videoRef} src={currentMedia.optimizedPath || undefined} poster={getVideoFallback(currentMedia)} muted={muted} playsInline loop autoPlay controls={false} controlsList="nodownload nofullscreen noremoteplayback" disablePictureInPicture onClick={() => setPlaying((v) => !v)} onError={() => { setVideoFailed(true); setPlaying(false); }} className="h-full w-full object-cover" onTimeUpdate={(event) => { const progress = event.currentTarget.parentElement?.querySelector<HTMLElement>("[data-video-progress]"); if (progress && event.currentTarget.duration) progress.style.transform = `scaleX(${event.currentTarget.currentTime / event.currentTarget.duration})`; }} />}{!videoFailed && <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20"><div data-video-progress className="h-full origin-left scale-x-0 bg-[#D54F62]" /></div>}{videoFailed && <div className="absolute inset-x-3 bottom-3 rounded-xl bg-black/55 px-3 py-2 text-center text-[10px] font-semibold text-white">Showing a cake photo while this video is unavailable on this device.</div>}</div> : <AnimatePresence mode="wait"><motion.div key={currentMedia.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0 : .2 }} className="relative flex h-full w-full items-center justify-center"><Image src={currentMedia.optimizedPath!} alt={currentMedia.alt || "Handcrafted Cake Roven cake"} width={currentMedia.width || 900} height={currentMedia.height || 1200} priority className="max-h-full max-w-full select-none rounded-[1rem] object-contain transition-transform duration-150" style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, transformOrigin: "center" }} onDoubleClick={() => { setZoom((v) => v === 1 ? 2 : 1); setPan({ x: 0, y: 0 }); }} onPointerDown={(event) => { if (zoom <= 1) return; panDrag.current = { active: true, x: event.clientX, y: event.clientY, originX: pan.x, originY: pan.y }; event.currentTarget.setPointerCapture(event.pointerId); }} onPointerMove={(event) => { if (panDrag.current.active) setPan({ x: panDrag.current.originX + event.clientX - panDrag.current.x, y: panDrag.current.originY + event.clientY - panDrag.current.y }); }} onPointerUp={() => { panDrag.current.active = false; }} onPointerCancel={() => { panDrag.current.active = false; }} /></motion.div></AnimatePresence>}
      </div>
      <div className="flex min-h-12 w-full flex-wrap items-center justify-center gap-2 sm:gap-3">
        <span aria-live="polite" className="mr-1 text-[10px] text-white/70">{localViewer?.type === "video" ? `Video ${localViewer.index + 1} of ${videos.length}` : `Cake ${localViewer?.index! + 1} of ${photos.length}`}</span>
        {localViewer?.type === "video" ? <><button type="button" onClick={() => setPlaying((v) => !v)} aria-label={playing ? "Pause video" : "Play video"} className="viewer-button">{playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}</button><button type="button" onClick={() => setMuted((v) => !v)} aria-label={muted ? "Unmute video" : "Mute video"} className="viewer-button">{muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}</button></> : <><button type="button" onClick={() => setZoom((v) => { const next = Math.max(1, v - .25); if (next === 1) setPan({ x: 0, y: 0 }); return next; })} aria-label="Zoom out" className="viewer-button"><Minus className="h-4 w-4" /></button><button type="button" onClick={() => setZoom((v) => Math.min(3, v + .25))} aria-label="Zoom in" className="viewer-button"><Plus className="h-4 w-4" /></button><button type="button" onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }} aria-label="Reset photo zoom" className="viewer-button"><RotateCcw className="h-3.5 w-3.5" /></button></>}
        <button type="button" onClick={onShare} className="viewer-button" aria-label="Share this cake"><Share2 className="h-4 w-4" /> <span className="hidden sm:inline">Share</span></button>
        <a href={enquiry} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#D54F62] px-4 text-[10px] font-semibold text-white hover:bg-[#bf4054] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">Ask about this cake <ArrowRight className="h-3.5 w-3.5" /></a>
        <span aria-live="polite" className="text-[10px] text-[#f3b2bb]">{shareMessage}</span>
      </div>
      {localViewer?.type === "photo" && <div ref={filmstripRef} role="group" aria-label="Cake photos" className="no-scrollbar flex w-full shrink-0 items-center gap-2 overflow-x-auto py-1">{photos.map((photo, index) => <button key={photo.id} data-active-thumbnail={index === currentIndex} type="button" onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); setLocalViewer({ type: "photo", index }); }} aria-label={`Show cake ${index + 1} of ${photos.length}`} aria-current={index === currentIndex ? "true" : undefined} className={`relative h-[58px] w-[54px] shrink-0 overflow-hidden rounded-lg border-2 bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:h-[66px] sm:w-[60px] ${index === currentIndex ? "border-[#D54F62]" : "border-white/15 hover:border-white/60"}`}><Image src={photo.thumbnailPath || photo.optimizedPath!} alt="" fill sizes="60px" className="object-contain" /></button>)}</div>}
    </div>
  </motion.div></AnimatePresence>;
}

function Collections({ onChoose }: { onChoose: (collectionId: string) => void }) {
  return <section className="relative overflow-hidden bg-[#38231C] py-12 text-white sm:py-16" aria-labelledby="collections-title">
    <div className="mx-auto max-w-7xl px-5 sm:px-8">
      <p className="atelier-kicker !text-[#f3b8c0]">Browse cakes by style</p>
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between"><div><h2 id="collections-title" className="mt-1 font-serif text-[clamp(1.8rem,3vw,2.7rem)] font-medium text-white">Explore Our Cake Collections</h2><p className="mt-2 text-sm text-white/70">Choose a style to find a cake you love.</p></div><span className="font-serif text-xs italic text-[#e8c3b5]">Select a collection to see its cakes</span></div>
      <div className="no-scrollbar flex snap-x gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:gap-3 sm:overflow-visible lg:grid-cols-3 xl:gap-4">
        {SIGNATURE_COLLECTIONS.map((collection, index) => <button type="button" data-cursor="EXPLORE" key={collection.id} onClick={() => onChoose(collection.id)} className="group relative aspect-[1.4] w-[84vw] max-w-[21rem] shrink-0 snap-center overflow-hidden rounded-[1.25rem] border border-white/10 bg-[#53382d] text-left shadow-[0_12px_32px_-20px_rgba(0,0,0,.55)] transition duration-[400ms] hover:-translate-y-1.5 hover:rotate-[.25deg] hover:shadow-[0_22px_44px_-22px_rgba(0,0,0,.72)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3b8c0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#38231C] motion-reduce:transform-none motion-reduce:transition-none sm:aspect-auto sm:w-auto sm:max-w-none sm:min-h-[250px]">
          <Image src={collection.thumbnail.optimizedPath!} alt={`Cake photograph from ${collection.name}`} fill priority={index === 0} quality={88} sizes="(max-width: 640px) 84vw, (max-width: 1024px) 45vw, 30vw" className="object-cover brightness-[1.08] transition-transform duration-700 group-hover:scale-[1.035] motion-reduce:transform-none motion-reduce:transition-none" />
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#211513]/72 via-[#211513]/5 to-transparent" />
          <span className="absolute bottom-0 left-0 right-0 p-4 sm:p-5"><span className="block font-serif text-xl font-semibold text-white sm:text-2xl">{collection.name}</span><span className="mt-1 block text-[10px] leading-5 text-white/85">{collection.caption}</span><span className="mt-2 inline-flex items-center gap-1 text-[9px] text-[#f6c1c7]">View {collection.photos.length} cakes <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" /></span></span>
        </button>)}
      </div>
    </div>
  </section>;
}

function CakeMenuItem({ name, half, full }: { name: string; half: string; full: string }) {
  const addItem = useCartStore((state) => state.addItem);
  const halfPrice = half === "—" ? null : Number(half.replace(/[^0-9]/g, ""));
  const fullPrice = Number(full.replace(/[^0-9]/g, ""));
  const [weight, setWeight] = useState<"half" | "full">("full");
  const selectedPrice = weight === "half" && halfPrice != null ? halfPrice : fullPrice;
  const selectedSize: CustomizationOption = { id: `${name}-${weight}`, name: weight === "half" ? "½ kg" : "1 kg", price: selectedPrice, priceIsAbsolute: true };
  const menuItem: MenuItem = { id: `cake-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`, name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), description: "Freshly finished Cake Roven celebration cake.", price: fullPrice, categoryId: "pastries", dietary: null, image: "/images/menu-generated/pastries.webp", isAvailable: true };
  const addCake = () => { addItem(menuItem, 1, selectedSize); };
  return <div className="grid gap-3 border-b border-[#f0e3da] py-4 last:border-b-0 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center sm:gap-5">
    <div className="min-w-0"><span className="block text-xs font-semibold leading-5 text-[#452923] sm:text-[13px]">{name}</span>{halfPrice == null && <span className="mt-0.5 inline-block rounded-full bg-[#fff3f5] px-2 py-0.5 text-[9px] font-semibold text-[#a04c5d]">1 kg minimum</span>}</div>
    <fieldset className="grid grid-cols-2 gap-2 sm:flex sm:items-center" aria-label={`Choose cake weight for ${name}`}>
      <legend className="sr-only">Choose cake weight</legend>
      {halfPrice != null && <label className={`flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 text-[11px] font-semibold transition ${weight === "half" ? "border-[#D54F62] bg-[#FFF0F2] text-[#9f3e50] ring-1 ring-[#D54F62]/20" : "border-[#eadbd5] bg-white text-[#8c7068] hover:border-[#e5adb5]"}`}><input type="radio" name={`weight-${menuItem.id}`} value="half" checked={weight === "half"} onChange={() => setWeight("half")} className="accent-[#D54F62]" /><span>½ kg</span><span className="font-normal">₹{halfPrice.toLocaleString("en-IN")}</span></label>}
      <label className={`flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 text-[11px] font-semibold transition ${halfPrice == null ? "col-span-2 sm:col-span-1" : ""} ${weight === "full" ? "border-[#D54F62] bg-[#FFF0F2] text-[#9f3e50] ring-1 ring-[#D54F62]/20" : "border-[#eadbd5] bg-white text-[#8c7068] hover:border-[#e5adb5]"}`}><input type="radio" name={`weight-${menuItem.id}`} value="full" checked={weight === "full"} onChange={() => setWeight("full")} className="accent-[#D54F62]" /><span>1 kg</span><span className="font-normal">₹{fullPrice.toLocaleString("en-IN")}</span></label>
    </fieldset>
    <button type="button" onClick={addCake} className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-[#D54F62] px-4 text-xs font-bold text-white shadow-[0_8px_18px_-10px_rgba(213,79,98,0.7)] transition hover:bg-[#bf4054] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] sm:w-auto sm:min-w-[104px]"><ShoppingBag className="h-3.5 w-3.5" />Add {weight === "half" ? "½ kg" : "1 kg"}</button>
  </div>;
}

export function CakeMenu() {
  return <section id="cake-menu" className="relative overflow-hidden bg-[#fff9f5] py-12 sm:py-16" aria-labelledby="cake-menu-title">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="atelier-kicker">Tasting Menu</p><h2 id="cake-menu-title" className="atelier-heading">Choose Your Flavour</h2><p className="mt-2 max-w-xl text-sm leading-6 text-[#846e66]">Fresh cream &amp; signature cakes, crafted to order for every celebration.</p></div>
        <a href="#cake-wall" className="inline-flex min-h-11 items-center gap-2 self-start rounded-full border border-[#e8cbd0] bg-white px-4 text-xs font-semibold text-[#783C2D] transition hover:bg-[#FFF3F5] sm:self-auto">Browse cake designs <ArrowRight className="h-3.5 w-3.5" /></a>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        {CAKE_MENU_SECTIONS.map((section) => <article key={section.title} className="overflow-hidden rounded-[1.5rem] border border-[#e8d5c9] bg-white shadow-[0_22px_50px_-34px_rgba(70,43,36,.42)]">
          <div className="border-b border-[#e8c589]/25 bg-gradient-to-r from-[#24130f] to-[#3a211b] px-5 py-4 text-white sm:px-6"><p className="text-[9px] font-bold uppercase tracking-[.22em] text-[#e8c589]">Cake Roven Patisserie</p><h3 className="mt-1 font-serif text-xl sm:text-2xl">{section.title}</h3><p className="mt-1 text-[11px] text-[#f2d6ce]">{section.note}</p><div className="mt-3 hidden text-[9px] font-semibold uppercase tracking-[.15em] text-[#e8c589]/75 sm:grid sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:gap-5"><span>Cake flavour</span><span>Choose weight</span><span>Add to cart</span></div></div>
          <div className="px-4 py-2 sm:px-6">{section.items.flatMap(([names, half, full]) => names.split(" · ").map((name) => <CakeMenuItem key={`${section.title}-${name}`} name={name} half={half} full={full} />))}</div>
        </article>)}
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-[11px] text-[#783C2D]">
        <span className="rounded-full border border-[#eadbd5] bg-white px-3.5 py-1.5">½ kg and 1 kg prices shown where available</span>
        <span className="rounded-full border border-[#eadbd5] bg-white px-3.5 py-1.5">Photo cake: +₹200/kg</span>
        <span className="rounded-full border border-[#eadbd5] bg-white px-3.5 py-1.5">Eggless cake: +₹200/kg</span>
      </div>
    </div>
  </section>;
}

function Gallery({ photos, onOpen, compact = false }: { photos: Media[]; onOpen: (index: number, origin: HTMLButtonElement) => void; compact?: boolean }) {
  const imagePhotos = photos.filter(isImageMedia);
  const [limit, setLimit] = useState(compact ? 4 : 24);
  useEffect(() => setLimit(compact ? 4 : 24), [compact, imagePhotos.length]);
  const visible = imagePhotos.slice(0, limit);
  return <>
    <div className={`columns-2 gap-3 sm:gap-4 ${compact ? "sm:columns-4" : "md:columns-3 xl:columns-5"}`}>
      {visible.map((photo, index) => <PhotoCard key={photo.id} media={photo} index={index} onOpen={(origin) => onOpen(imagePhotos.findIndex((item) => item.id === photo.id), origin)} compact={compact} />)}
    </div>
    {!compact && limit < imagePhotos.length && <div className="mt-7 text-center"><button type="button" onClick={() => setLimit((v) => Math.min(imagePhotos.length, v + 24))} className="min-h-11 rounded-full border border-[#e9cfd1] bg-white px-6 text-xs font-semibold text-[#783C2D] transition hover:border-[#D54F62] hover:bg-[#FFF3F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]">Show more cakes <span className="ml-1 text-[#9f7774]">({imagePhotos.length - visible.length} left)</span></button></div>}
  </>;
}

export function Reviews() {
  const reviews = CUSTOMER_REVIEWS.filter((review) => review.categories.includes("Custom Cakes") || /\bcake(s)?\b/i.test(review.reviewText)).slice(0, 4);
  if (!reviews.length) return null;
  return <section className="bg-[#fff9f7] py-12 sm:py-16"><div className="mx-auto max-w-7xl px-5 sm:px-8"><p className="atelier-kicker">Customer reviews</p><div className="flex items-end justify-between gap-4"><h2 className="atelier-heading">Kind Words from Cake Customers</h2><Link href="/reviews" className="inline-flex items-center gap-1 text-xs font-semibold text-[#783C2D]">Read all reviews <ArrowRight className="h-3.5 w-3.5" /></Link></div><div className="mt-6 grid gap-3 md:grid-cols-2">{reviews.map((review) => <article key={review.id} className="rounded-2xl border border-[#f1e5e1] bg-white p-5"><div className="flex items-center gap-1 text-[#D54F62]" aria-label={review.rating ? `${review.rating} out of 5 stars` : "Customer review; no star rating available"}>{review.rating ? Array.from({ length: review.rating }, (_, i) => <Heart key={i} className="h-3.5 w-3.5 fill-current" />) : <span className="text-[9px] font-semibold uppercase tracking-wider">Google review</span>}</div><p className="mt-3 text-sm leading-6 text-[#614b45]">“{review.reviewText}”</p><p className="mt-4 border-t border-[#f3e7e4] pt-3 text-[10px] text-[#967d75]"><strong className="text-[#783C2D]">{review.reviewerName}</strong> · {review.originalDateLabel}</p></article>)}</div></div></section>;
}

function CakeHero({ compact = false, onWatch }: { compact?: boolean; onWatch: () => void }) {
  const reducedMotion = useReducedMotion() ?? false;
  const mainCake = allPhotos.find((photo) => photo.heroRole === "center");
  const sideCakes = allPhotos.filter((photo) => photo.heroRole === "left" || photo.heroRole === "right");
  if (!mainCake) return null;
  return <section className={`relative isolate overflow-hidden bg-[#fff7f2] text-[#452923] ${compact ? "rounded-[1.6rem]" : ""}`} style={{ backgroundImage: "radial-gradient(ellipse at 78% 28%,rgba(226,177,150,.30),transparent 38%),radial-gradient(ellipse at 12% 8%,rgba(213,79,98,.10),transparent 36%),linear-gradient(135deg,#fffaf5,#f8e9e3 68%,#f4e3df)" }}>
    <div aria-hidden="true" className="pointer-events-none absolute -right-20 top-10 h-64 w-64 rounded-full border border-white/50 md:h-96 md:w-96" />
    <div className="relative mx-auto grid max-w-7xl items-center gap-5 px-4 py-5 sm:px-8 sm:py-10 md:min-h-[570px] md:grid-cols-[.78fr_1.22fr] md:gap-7 md:py-12 lg:gap-12 lg:py-14">
      <div className="order-2 text-center md:order-1 md:text-left">
        <p className="mx-auto inline-flex items-center gap-2 rounded-full border border-[#ead4cc] bg-white/70 px-3 py-1.5 font-serif text-[9px] font-medium uppercase tracking-[.2em] text-[#8b4b42] shadow-sm md:mx-0 sm:text-[10px]"><span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#D54F62]" />Cake Roven Custom Cakes</p>
        <h1 className="mt-3 font-serif text-[clamp(2.7rem,10vw,4.8rem)] font-medium leading-[.92] tracking-[-.045em] text-[#452923]"><span className="block sm:inline">Cakes for Every</span>{" "}<span className="text-[#b94a60]">Celebration</span></h1>
        <h2 className="mt-3 font-serif text-lg font-medium text-[#783C2D] sm:mt-4 sm:text-2xl">Made by hand for your special day.</h2>
        <p className="mt-2 text-xs leading-5 text-[#745a51] sm:text-sm">Choose a design that makes your celebration feel like yours.</p>
        {!compact && <p className="mx-auto mt-1 max-w-md text-[11px] leading-5 text-[#876e65] md:mx-0">Handcrafted in Guntur for birthdays, weddings, and other special occasions.</p>}
        <div className="mx-auto mt-5 grid max-w-sm gap-2 sm:flex sm:max-w-none sm:flex-wrap sm:justify-center md:mx-0 md:justify-start">
          <a href="#cake-wall" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#cf5064] to-[#b9435e] px-5 text-xs font-semibold text-white shadow-[0_12px_26px_-14px_rgba(180,61,83,.65)] transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#783C2D] motion-reduce:transition-none">Browse Our Cakes <ArrowDown className="h-4 w-4" /></a>
          {!compact && <button type="button" onClick={onWatch} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#d9c2bd] bg-white/65 px-4 text-xs font-semibold text-[#69463e] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#783C2D]"><Play className="h-3.5 w-3.5 fill-current" /> Watch Cake Videos</button>}
        </div>
        {!compact && <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[9px] font-medium text-[#785f57] md:justify-start"><span className="rounded-full border border-[#ead4cc] bg-white/60 px-3 py-1.5">Made in Guntur</span><span className="rounded-full border border-[#ead4cc] bg-white/60 px-3 py-1.5">Custom orders: 2 kg or more</span></div>}
      </div>
      <div className="order-1 min-w-0 md:order-2">
        <div className="hidden h-[430px] grid-cols-[.8fr_1.3fr_.8fr] items-center gap-2.5 sm:gap-3 md:grid lg:h-[492px] lg:gap-4">
          {sideCakes[0] && <div className="relative mt-14 aspect-[.72] max-h-[310px] overflow-hidden rounded-[1.15rem] border border-white/70 bg-[#fffaf5] p-2 shadow-[0_22px_60px_-35px_rgba(91,52,40,.35)]"><Image src={sideCakes[0].optimizedPath!} alt={sideCakes[0].alt || "Cake Roven cake"} fill sizes="(max-width: 1200px) 20vw, 240px" loading="lazy" className="object-contain p-3" /></div>}
          <button type="button" data-cursor="VIEW" onClick={() => document.getElementById("cake-wall")?.scrollIntoView({ behavior: "smooth" })} aria-label="Explore the featured cake photograph" className="group relative aspect-[.72] max-h-[430px] overflow-hidden rounded-[1.35rem] border border-white bg-[#fffaf5] p-2 shadow-[0_30px_70px_-35px_rgba(91,52,40,.42)] transition-transform duration-700 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] lg:max-h-[490px]">
            <Image src={mainCake.optimizedPath!} alt={mainCake.alt || "Cake Roven signature cake"} fill priority sizes="(max-width: 1200px) 34vw, 420px" className="object-contain p-3 transition-transform duration-700 group-hover:scale-[1.025] motion-reduce:transform-none motion-reduce:transition-none" />
            <span className="absolute bottom-3 left-3 rounded-full bg-[#fffaf5]/90 px-3 py-1.5 font-serif text-[10px] italic text-[#783C2D] shadow-sm">Featured cake</span>
          </button>
          {sideCakes[1] && <div className="relative -mt-10 aspect-[.72] max-h-[310px] overflow-hidden rounded-[1.15rem] border border-white/70 bg-[#fffaf5] p-2 shadow-[0_22px_60px_-35px_rgba(91,52,40,.35)]"><Image src={sideCakes[1].optimizedPath!} alt={sideCakes[1].alt || "Cake Roven cake"} fill sizes="(max-width: 1200px) 20vw, 240px" loading="lazy" className="object-contain p-3" /></div>}
        </div>
        <div className="mx-auto w-full max-w-[34rem] overflow-visible md:hidden">
          <div className="flex items-center justify-center gap-1 px-0.5 sm:gap-2">
            {sideCakes[0] && <motion.div initial={reducedMotion ? false : { opacity: 0, x: -18, y: 18, rotate: -4 }} animate={reducedMotion ? undefined : { opacity: 1, x: 0, y: [0, 7, 0], rotate: [-4, -2, -4] }} transition={reducedMotion ? undefined : { opacity: { duration: .45 }, x: { duration: .45 }, y: { duration: 3.8, repeat: Infinity, ease: "easeInOut" }, rotate: { duration: 3.8, repeat: Infinity, ease: "easeInOut" } }} className="relative aspect-[.72] w-[22%] shrink-0 overflow-hidden rounded-[.8rem] border border-white/90 bg-[#fffaf5] p-1 shadow-[0_18px_36px_-24px_rgba(91,52,40,.4)]"><Image src={sideCakes[0].optimizedPath!} alt={sideCakes[0].alt || "Cake Roven cake"} fill sizes="22vw" loading="lazy" className="object-contain p-1" /></motion.div>}
            <div className="relative aspect-[.9] w-[54%] shrink-0 overflow-hidden rounded-[1.7rem] border border-white/90 bg-[#f7ebe5] shadow-[0_24px_50px_-28px_rgba(91,52,40,.32)]">
              <Image src={mainCake.optimizedPath!} alt={mainCake.alt || "Cake Roven signature cake"} fill priority sizes="(max-width: 640px) 54vw, 520px" className="object-contain transition-transform duration-700 motion-reduce:transition-none" />
              <span className="absolute left-2 top-2 rounded-full border border-white/80 bg-white/85 px-2 py-1 text-[8px] font-semibold tracking-wide text-[#783C2D] shadow-sm">FEATURED CAKE</span>
              <span className="absolute bottom-2 right-2 rounded-full bg-[#fffaf5]/90 px-2 py-1 font-serif text-[9px] italic text-[#783C2D] shadow-sm">Made for your day</span>
            </div>
            {sideCakes[1] && <motion.div initial={reducedMotion ? false : { opacity: 0, x: 18, y: -16, rotate: 4 }} animate={reducedMotion ? undefined : { opacity: 1, x: 0, y: [0, -7, 0], rotate: [4, 2, 4] }} transition={reducedMotion ? undefined : { opacity: { duration: .45, delay: .08 }, x: { duration: .45, delay: .08 }, y: { duration: 4.2, repeat: Infinity, ease: "easeInOut", delay: .2 }, rotate: { duration: 4.2, repeat: Infinity, ease: "easeInOut", delay: .2 } }} className="relative aspect-[.72] w-[22%] shrink-0 overflow-hidden rounded-[.8rem] border border-white/90 bg-[#fffaf5] p-1 shadow-[0_18px_36px_-24px_rgba(91,52,40,.4)]"><Image src={sideCakes[1].optimizedPath!} alt={sideCakes[1].alt || "Cake Roven cake"} fill sizes="22vw" loading="lazy" className="object-contain p-1" /></motion.div>}
          </div>
        </div>
      </div>
    </div>
  </section>;
}

export function BespokeStudio() {
  const wa = `https://wa.me/${STORE_CONFIG.phone.replace("+", "")}?text=${encodeURIComponent("Hello Cake Roven, I would like to ask about a custom cake for an order of 2 kg or more.")}`;
  return <section className="relative overflow-hidden bg-gradient-to-br from-[#24120e] via-[#3a1d17] to-[#1a0c09] py-12 text-white sm:py-16">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="grid gap-8 rounded-[2rem] border border-[#e8c589]/25 bg-white/[0.03] p-6 sm:p-9 lg:grid-cols-[1.1fr_.9fr] lg:items-center">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[.24em] text-[#e8c589]">Private Custom Cake Concierge</p>
          <h2 className="mt-2 font-serif text-3xl font-medium sm:text-4xl">Let’s Design Your Celebration Cake</h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-[#e3d1c8]">Share your theme, colours, and guest count. Our pastry team in Guntur crafts bespoke tiered and sculpted cakes tailored to your celebration.</p>
          <p className="mt-3 inline-flex items-center rounded-full border border-[#e8c589]/35 bg-[#e8c589]/10 px-3.5 py-1 text-xs font-semibold text-[#f6d9a7]">Custom designs available for orders of 2 kg or more</p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
            <a href={wa} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D54F62] to-[#b93c52] px-6 text-xs font-bold uppercase tracking-wider text-white shadow-lg transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">Ask About a Custom Cake <ArrowRight className="h-4 w-4" /></a>
            <a href={`tel:${STORE_CONFIG.phone}`} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#e8c589]/40 px-6 text-xs font-semibold text-[#fff4e6] transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8c589]">Call the Bakery</a>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
          {[
            { step: "01", title: "Pick Inspiration", desc: "Save any photo from our gallery or share your own theme." },
            { step: "02", title: "Choose Size (2 kg+)", desc: "Ideal for birthdays, engagements, weddings, and grand milestones." },
            { step: "03", title: "Freshly Crafted", desc: "Finished by hand in Guntur with your preferred flavour & dietary choice." },
          ].map((item) => (
            <div key={item.step} className="rounded-2xl border border-white/10 bg-[#140a08]/65 p-4">
              <span className="font-serif text-xs font-bold tracking-widest text-[#e8c589]">{item.step}</span>
              <h3 className="mt-1 font-serif text-base font-semibold text-white">{item.title}</h3>
              <p className="mt-1 text-xs leading-5 text-[#cbb5aa]">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>;
}

export function CakeLookbook({ onOpen }: { onOpen: (mediaId: string) => void }) {
  const lookbookPhotos = allPhotos.filter((photo) => photo.lookbookSpread).sort((a, b) => (a.lookbookSpread! - b.lookbookSpread!) || (a.lookbookPosition === "left" ? -1 : 1));
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(0);
  const [mobile, setMobile] = useState(false);
  const [dragStart, setDragStart] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const reducedMotion = useReducedMotion() ?? false;
  const spreadCount = Math.max(1, ...lookbookPhotos.map((photo) => photo.lookbookSpread || 1));
  const currentSpread = Math.floor(page / 2) + 1;
  const spread = lookbookPhotos.filter((photo) => photo.lookbookSpread === currentSpread);
  const mobilePhoto = lookbookPhotos[page];
  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const update = () => setMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus({ preventScroll: true });
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (document.querySelector("[data-cake-photo-viewer]")) return;
      if (event.key === "Escape") { setOpen(false); requestAnimationFrame(() => triggerRef.current?.focus()); }
      if (event.key === "ArrowRight") setPage((current) => Math.min(lookbookPhotos.length - 1, current + (mobile ? 1 : 2)));
      if (event.key === "ArrowLeft") setPage((current) => Math.max(0, current - (mobile ? 1 : 2)));
      if (event.key === "Tab") {
        const dialog = document.querySelector<HTMLElement>("[aria-labelledby='lookbook-modal-title']");
        const focusable = dialog ? Array.from(dialog.querySelectorAll<HTMLElement>('button:not(:disabled)')) : [];
        if (focusable.length < 2) return;
        if (event.shiftKey && document.activeElement === focusable[0]) { event.preventDefault(); focusable[focusable.length - 1].focus(); }
        else if (!event.shiftKey && document.activeElement === focusable[focusable.length - 1]) { event.preventDefault(); focusable[0].focus(); }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener("keydown", onKeyDown); };
  }, [open, mobile, lookbookPhotos.length]);
  const go = (delta: -1 | 1) => setPage((current) => Math.max(0, Math.min(lookbookPhotos.length - 1, current + delta * (mobile ? 1 : 2))));
  const close = () => { setOpen(false); requestAnimationFrame(() => triggerRef.current?.focus()); };
  return <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16" aria-labelledby="cake-lookbook-title">
    <div className="flex flex-col gap-4 rounded-[1.6rem] border border-[#f0e1dc] bg-[#fff9f6] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
      <div><p className="atelier-kicker">Cake inspiration</p><h2 id="cake-lookbook-title" className="atelier-heading">Browse Cake Photos</h2><p className="mt-2 text-sm text-[#846e66]">Explore more designs and find ideas for your celebration.</p></div>
      <button ref={triggerRef} type="button" onClick={() => { setPage(0); setOpen(true); }} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#783C2D] px-5 text-xs font-semibold text-white transition hover:bg-[#5f3027] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] focus-visible:ring-offset-2"><BookOpen className="h-4 w-4" />View Cake Photos</button>
    </div>
    <AnimatePresence>
      {open && <motion.div key="cake-lookbook" role="dialog" aria-modal="true" aria-labelledby="lookbook-modal-title" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[170] flex items-center justify-center bg-[#1e1512]/95 p-3 text-white backdrop-blur-sm sm:p-6">
        <button ref={closeRef} type="button" onClick={close} aria-label="Close lookbook" className="absolute right-3 top-3 z-20 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-white/10 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3b8c0]"><X className="h-5 w-5" /></button>
        <button type="button" onClick={() => go(-1)} disabled={page === 0} aria-label="Previous lookbook page" className="absolute left-2 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/20 text-white hover:bg-white/10 disabled:opacity-30 md:grid"><ChevronLeft /></button>
        <button type="button" onClick={() => go(1)} disabled={page >= lookbookPhotos.length - (mobile ? 1 : 2)} aria-label="Next lookbook page" className="absolute right-2 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/20 text-white hover:bg-white/10 disabled:opacity-30 md:grid"><ChevronRight /></button>
        <div className="flex h-full w-full max-w-6xl flex-col items-center justify-center gap-3 pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)]">
          <p id="lookbook-modal-title" className="font-serif text-xl text-[#fff4ec] sm:text-2xl">Cake Photos</p>
          <AnimatePresence mode="wait">
            {mobile ? mobilePhoto && <motion.div key={`mobile-${page}`} initial={{ opacity: 0, x: reducedMotion ? 0 : 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: reducedMotion ? 0 : -16 }} transition={{ duration: reducedMotion ? 0.12 : 0.32 }} onTouchStart={(event) => setDragStart(event.touches[0]?.clientX ?? null)} onTouchEnd={(event) => { if (dragStart === null) return; const delta = dragStart - (event.changedTouches[0]?.clientX ?? dragStart); if (Math.abs(delta) > 55) go(delta > 0 ? 1 : -1); setDragStart(null); }} className="relative min-h-0 w-full max-w-[560px] flex-1 overflow-hidden rounded-[1.2rem] border border-[#f2d8ca] bg-[#fffaf5] p-2 shadow-2xl">
              <Image src={mobilePhoto.optimizedPath!} alt={mobilePhoto.alt || "Cake Roven cake"} fill sizes="(max-width: 767px) 94vw, 560px" className="object-contain p-2" />
              <button type="button" onClick={() => onOpen(mobilePhoto.id)} aria-label="View this cake photo" className="absolute inset-0" />
            </motion.div> : <motion.div key={`spread-${currentSpread}`} initial={{ opacity: 0, rotateY: reducedMotion ? 0 : 9, x: reducedMotion ? 0 : 12 }} animate={{ opacity: 1, rotateY: 0, x: 0 }} exit={{ opacity: 0, rotateY: reducedMotion ? 0 : -8, x: reducedMotion ? 0 : -12 }} transition={{ duration: reducedMotion ? 0.12 : 0.48, ease: [0.2, 0.75, 0.25, 1] }} className="hidden min-h-0 w-full flex-1 items-stretch gap-1 rounded-[1.25rem] bg-[#f2e8df] p-2 shadow-2xl md:flex" style={{ perspective: 1400 }}>
              {spread.map((photo) => <div key={photo.id} className="relative min-w-0 flex-1 overflow-hidden border border-[#e8d5c4] bg-[#fffaf4] shadow-inner"><Image src={photo.optimizedPath!} alt={photo.alt || "Cake Roven cake"} fill sizes="(max-width: 1024px) 45vw, 520px" className="object-contain p-4" /><button type="button" onClick={() => onOpen(photo.id)} aria-label="View this cake photo" className="absolute inset-0" /></div>)}
              <div className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-[#38231C]/90 px-3 py-1 font-serif text-[10px] text-white">{SIGNATURE_COLLECTIONS.find((item) => item.id === spread[0]?.collectionIds?.[0])?.name || "Cake Roven"}</div>
            </motion.div>}
          </AnimatePresence>
          <div className="flex w-full max-w-6xl items-center justify-between gap-3">
            <button type="button" onClick={() => go(-1)} disabled={page === 0} aria-label="Previous cake photo" className="grid h-10 w-10 place-items-center rounded-full border border-white/20 text-white disabled:opacity-30 md:hidden"><ChevronLeft /></button>
            <span className="text-[10px] tracking-wide text-white/70">{mobile ? `Photo ${page + 1} of ${lookbookPhotos.length}` : `Pages ${(currentSpread - 1) * 2 + 1}-${Math.min(currentSpread * 2, lookbookPhotos.length)} of ${lookbookPhotos.length}`}</span>
            <div className="mx-auto hidden gap-1.5 md:flex" aria-label="Choose photo pages">{Array.from({ length: spreadCount }, (_, index) => <button key={index} type="button" onClick={() => setPage(index * 2)} aria-label={`Go to photo pages ${index * 2 + 1}-${Math.min(index * 2 + 2, lookbookPhotos.length)}`} aria-current={currentSpread === index + 1 ? "page" : undefined} className={`h-2 rounded-full transition-all ${currentSpread === index + 1 ? "w-7 bg-[#D54F62]" : "w-2 bg-white/40 hover:bg-white/70"}`} />)}</div>
            <button type="button" onClick={() => go(1)} disabled={page >= lookbookPhotos.length - (mobile ? 1 : 2)} aria-label="Next cake photo" className="grid h-10 w-10 place-items-center rounded-full border border-white/20 text-white disabled:opacity-30 md:hidden"><ChevronRight /></button>
          </div>
        </div>
      </motion.div>}
    </AnimatePresence>
  </section>;
}

export function CakeAtelierHomeFeature() {
  const [viewer, setViewer] = useState<ViewerState>(null);
  const atelierRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: atelierRef, offset: ["start end", "end start"] });
  const leftImageY = useTransform(scrollYProgress, [0, 1], reducedMotion ? [0, 0] : [9, -9]);
  const rightImageY = useTransform(scrollYProgress, [0, 1], reducedMotion ? [0, 0] : [-8, 8]);
  const leftCake = allPhotos.find((photo) => photo.heroRole === "left");
  const rightCake = allPhotos.find((photo) => photo.heroRole === "right");
  const centerVideo = runwayVideos.find((video) => video.featured) ?? runwayVideos[0];
  if (!leftCake || !rightCake || !centerVideo) return null;
  const videoIndex = allVideos.findIndex((video) => video.id === centerVideo.id);
  const openPhoto = (photo: Media) => setViewer({ type: "photo", index: allPhotos.findIndex((item) => item.id === photo.id) });
  const photoCard = (photo: Media, position: "left" | "right", mobile = false) => <button key={`${position}-${photo.id}`} type="button" onClick={() => openPhoto(photo)} aria-label="View selected Cake Roven cake" className={`group relative block w-full overflow-hidden rounded-[1.15rem] border border-[#ead7c9]/35 bg-[#fffaf3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3b8c0] ${mobile ? "aspect-[.95]" : `hidden aspect-[.72] max-h-[380px] md:block ${position === "left" ? "mt-16" : "-mt-12"}`}`}><motion.span style={{ y: position === "left" ? leftImageY : rightImageY }} className="absolute inset-[-4%] block"><Image src={photo.optimizedPath!} alt={photo.alt || "Handcrafted Cake Roven cake"} fill sizes={mobile ? "42vw" : "23vw"} loading="lazy" className="object-contain p-3 transition-transform duration-700 group-hover:scale-[1.035] motion-reduce:transform-none motion-reduce:transition-none" /></motion.span></button>;
  return <motion.section ref={atelierRef} className="relative overflow-hidden bg-[#2b1b16] py-14 text-white sm:py-20" aria-labelledby="home-cake-atelier-title"><style>{cakeAtelierStyles}</style>
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-50" style={{ background: "radial-gradient(ellipse at 50% 36%,rgba(201,157,105,.16),transparent 48%),linear-gradient(115deg,transparent 20%,rgba(255,255,255,.025),transparent 72%)" }} />
    <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="mb-8 text-center"><p className="homepage-editorial-label atelier-kicker text-[#e6c898]">Cake Roven Presents</p><h2 id="home-cake-atelier-title" className="mx-auto mt-3 max-w-3xl font-serif text-[clamp(2rem,5vw,4.35rem)] font-semibold leading-[1.04] tracking-[-.025em] text-[#fffaf3]">Not Just Cakes. Works of Art.</h2><p className="mt-3 font-serif text-base italic text-[#e6c898] sm:text-xl">Your Imagination. Our Craftsmanship.</p></div>
      <div className="mx-auto grid max-w-5xl items-center gap-3 md:grid-cols-[.78fr_1fr_.78fr] md:gap-5">
        {photoCard(leftCake, "left")}
        <div className="order-first mx-auto w-full max-w-[245px] overflow-hidden rounded-[1.25rem] border border-[#e6c898]/40 bg-[#fffaf3] shadow-[0_26px_70px_-34px_rgba(0,0,0,.9)] md:order-none md:max-w-none" style={{ aspectRatio: centerVideo.width && centerVideo.height && centerVideo.width > centerVideo.height ? `${centerVideo.height} / ${centerVideo.width}` : "9 / 16" }}><AutoVideo media={centerVideo} pauseAll={Boolean(viewer)} onOpen={() => setViewer({ type: "video", index: videoIndex })} className="h-full" /></div>
        {photoCard(rightCake, "right")}
        <div className="order-2 grid grid-cols-2 gap-3 md:hidden">{photoCard(leftCake, "left", true)}{photoCard(rightCake, "right", true)}</div>
      </div>
      <div className="mt-7 flex flex-col items-center gap-3 text-center"><Link href="/cakes" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#D54F62] px-6 text-sm font-semibold text-white transition hover:bg-[#bd4055] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">Enter The Cake Studio <ArrowRight className="h-4 w-4" /></Link><p className="text-[10px] text-white/60">Customized cakes available exclusively for orders above 2 kg.</p></div>
    </div>
    <CakeReelsViewer viewer={viewer} onClose={() => setViewer(null)} photos={allPhotos} videos={allVideos} />
  </motion.section>;
}

export function CakeRunwayHomeFeature() {
  const [viewer, setViewer] = useState<ViewerState>(null);
  return <div className="bg-[#241916] py-10 text-white sm:py-14"><div className="mx-auto max-w-7xl"><CakeRunway compact onOpen={(index) => { const selected = runwayVideos[index % runwayVideos.length]; const videoIndex = allVideos.findIndex((video) => video.id === selected?.id); setViewer({ type: "video", index: videoIndex }); }} pauseVideos={Boolean(viewer)} /></div><CakeReelsViewer viewer={viewer} onClose={() => setViewer(null)} photos={allPhotos} videos={allVideos} /></div>;
}

const portfolioIds = ["CR-CAKE-0091", "CR-CAKE-0058", "CR-CAKE-0019", "CR-CAKE-0044", "CR-CAKE-0104", "CR-CAKE-0015", "CR-CAKE-0089", "CR-CAKE-0063"];
const portfolioPhotos = portfolioIds.map((id) => allPhotos.find((photo) => photo.id === id)).filter((photo): photo is Media => Boolean(photo));

export function HomepageCakePortfolio() {
  const [viewer, setViewer] = useState<ViewerState>(null);
  if (!portfolioPhotos.length) return null;
  return <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8" aria-labelledby="home-cake-portfolio-title">
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><p className="atelier-kicker">The Signature Edit</p><h2 id="home-cake-portfolio-title" className="atelier-heading mt-2">Beautiful in Every Detail.</h2><p className="mt-2 text-sm text-[#846e66]">A closer look at selected Cake Roven creations.</p></div><Link href="/cakes" className="inline-flex min-h-11 w-fit items-center gap-2 rounded-full border border-[#e8cbd0] bg-white px-5 text-xs font-semibold text-[#783C2D] transition hover:bg-[#FFF3F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]">Explore The Cake Studio <ArrowRight className="h-4 w-4" /></Link></div>
    <div className="grid auto-rows-[150px] grid-cols-2 gap-3 sm:auto-rows-[190px] sm:gap-4 lg:auto-rows-[210px] lg:grid-cols-4">
      {portfolioPhotos.map((photo, index) => <button key={photo.id} type="button" onClick={() => setViewer({ type: "photo", index: allPhotos.findIndex((item) => item.id === photo.id) })} aria-label="Open Cake Roven cake photograph" className={`group relative overflow-hidden rounded-[1.15rem] border border-[#efe3dc] bg-[#fffaf4] p-2 shadow-[0_14px_34px_-28px_rgba(70,43,36,.4)] transition duration-500 hover:-translate-y-1 hover:shadow-[0_22px_40px_-26px_rgba(70,43,36,.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] motion-reduce:transform-none motion-reduce:transition-none ${index === 0 ? "col-span-2 row-span-2" : index === 1 || index === 4 ? "row-span-2" : ""}`}><Image src={photo.optimizedPath!} alt={photo.alt || "Cake Roven handcrafted cake"} fill sizes={index === 0 ? "(max-width: 640px) 92vw, 48vw" : "(max-width: 640px) 45vw, 24vw"} loading="lazy" className="object-contain transition-transform duration-700 group-hover:scale-[1.035] motion-reduce:transform-none motion-reduce:transition-none" /></button>)}
    </div>
    <CakeReelsViewer viewer={viewer} onClose={() => setViewer(null)} photos={allPhotos} videos={allVideos} />
  </section>;
}

function CakeVideoHero({ onWatch }: { onWatch: () => void }) {
  const heroVideo = allVideos.find((video) => video.featured) ?? allVideos[0];
  if (!heroVideo) return null;
  return <section className="relative isolate overflow-hidden bg-[#251a18] text-white">
    <div className="relative mx-auto grid max-w-7xl items-center gap-6 px-4 py-8 sm:px-8 sm:py-12 md:min-h-[570px] md:grid-cols-[.78fr_1.22fr] md:gap-10 md:py-14">
      <div className="order-2 text-center md:order-1 md:text-left">
        <p className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 font-serif text-[9px] font-medium uppercase tracking-[.2em] text-[#f3b2bb] md:mx-0 sm:text-[10px]"><span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#D54F62]" />Cake Roven Cake Films</p>
        <h1 className="mt-3 font-serif text-[clamp(2.7rem,10vw,4.8rem)] font-medium leading-[.92] tracking-[-.045em]">Cakes in <span className="text-[#f3b2bb]">Motion</span></h1>
        <h2 className="mt-3 font-serif text-lg font-medium text-[#f3dfbd] sm:mt-4 sm:text-2xl">Watch every detail come alive.</h2>
        <p className="mt-2 text-xs leading-5 text-white/70 sm:text-sm">Hand-finished celebration cakes, captured in short vertical films.</p>
        <button type="button" onClick={onWatch} className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#D54F62] px-5 text-xs font-semibold text-white hover:bg-[#bf4054]"><Play className="h-3.5 w-3.5 fill-current" /> Play featured film</button>
      </div>
      <div className="order-1 mx-auto w-full max-w-[360px] overflow-hidden rounded-[1.5rem] border border-white/15 bg-black/30 shadow-[0_28px_70px_-38px_rgba(0,0,0,.9)] md:order-2 md:max-w-[430px]" style={{ aspectRatio: "9 / 16" }}>
        <AutoVideo media={heroVideo} pauseAll={false} onOpen={onWatch} className="h-full" />
      </div>
    </div>
  </section>;
}

export function CakeAtelierPage() {
  return <DynamicCakeWorldExperience />;
}

function CakeVideoOnlyPage() {
  const [viewer, setViewer] = useState<ViewerState>(null);
  const openVideo = (index: number) => setViewer({ type: "video", index });
  const closeViewer = () => setViewer(null);
  return <div className="-mt-2 space-y-0 bg-[#fff9f5]"><style>{cakeAtelierStyles}</style>
    <CakeVideoHero onWatch={() => openVideo(0)} />
    <CakeRunway tone="light" onOpen={(index) => openVideo(index % allVideos.length)} pauseVideos={Boolean(viewer)} />
    <section className="bg-[#f8eee9] py-12 sm:py-16" aria-labelledby="reels-title"><div className="mx-auto max-w-7xl px-5 sm:px-8"><p className="atelier-kicker">Cake Videos</p><div className="mb-5 flex items-end justify-between gap-4"><div><h2 id="reels-title" className="atelier-heading">See Our Cakes in Motion</h2><p className="mt-2 text-sm text-[#846e66]">Watch the details and decorations up close.</p></div><button type="button" onClick={() => openVideo(0)} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#783C2D] px-4 text-[10px] font-semibold text-white hover:bg-[#5f3027]">View all videos <Expand className="h-3.5 w-3.5" /></button></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{allVideos.map((video, index) => <div key={video.id} className="rotate-0 overflow-hidden rounded-2xl" style={{ aspectRatio: video.width && video.height && video.width > video.height ? `${video.height} / ${video.width}` : `${video.width || 9} / ${video.height || 16}`, transform: "none" }}><AutoVideo media={video} pauseAll={Boolean(viewer)} onOpen={() => openVideo(index)} className="h-full" /></div>)}</div></div></section>
    <BespokeStudio />
    {CUSTOMER_REVIEWS.some((review) => review.categories.includes("Custom Cakes") || /\bcake(s)?\b/i.test(review.reviewText)) && <Reviews />}
    <section className="mx-auto grid max-w-7xl gap-5 px-5 py-12 sm:px-8 sm:py-16 md:grid-cols-[1fr_auto] md:items-center"><div><p className="atelier-kicker">Visit Cake Roven</p><h2 className="atelier-heading">Let’s Make Your Celebration Special</h2><p className="mt-2 max-w-xl text-sm leading-6 text-[#806b65]">Visit our bakery in Guntur or call us to discuss a cake for your celebration.</p><address className="mt-4 not-italic text-[11px] leading-5 text-[#846e66]">{STORE_CONFIG.address}<br /><a href={`tel:${STORE_CONFIG.phone}`} className="underline underline-offset-2">{STORE_CONFIG.phone}</a></address></div><a href={`tel:${STORE_CONFIG.phone}`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#D54F62] px-5 text-xs font-semibold text-white hover:bg-[#bf4054]">Call the Bakery</a></section>
    <CakeReelsViewer viewer={viewer} onClose={closeViewer} photos={[]} videos={allVideos} />
  </div>;
}

function LegacyCakeAtelierPage() {
  const [filterMode, setFilterMode] = useState<"occasion" | "design">("occasion");
  const [category, setCategory] = useState("all");
  const [collectionFilter, setCollectionFilter] = useState<string | null>(null);
  const [viewer, setViewer] = useState<ViewerState>(null);
  const originRef = useRef<HTMLElement | null>(null);
  const reducedMotion = useReducedMotion() ?? false;
  const filteredPhotos = useMemo(() => {
    if (collectionFilter) return allPhotos.filter((photo) => photo.collectionIds?.includes(collectionFilter));
    if (category === "all") return allPhotos;
    return allPhotos.filter((photo) => (filterMode === "occasion" ? photo.occasionTags : photo.designTags)?.includes(category));
  }, [category, collectionFilter, filterMode]);
  const openFirstReel = () => setViewer({ type: "video", index: 0 });
  const featured = allPhotos.filter((photo) => photo.featured);
  const reviewCount = CUSTOMER_REVIEWS.filter((review) => review.categories.includes("Custom Cakes") || /\bcake(s)?\b/i.test(review.reviewText)).length;
  const collectionChoose = (id: string) => {
    setFilterMode("design");
    setCollectionFilter(id);
    setCategory("all");
    window.setTimeout(() => document.getElementById("cake-wall")?.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
  };
  const openLookbookPhoto = (mediaId: string) => {
    originRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const index = allPhotos.findIndex((photo) => photo.id === mediaId);
    if (index < 0) return;
    setCollectionFilter(null);
    setCategory("all");
    setViewer({ type: "photo", index });
  };
  const closeViewer = () => {
    setViewer(null);
    const url = new URL(window.location.href);
    url.searchParams.delete("design");
    url.searchParams.delete("reel");
    window.history.replaceState(window.history.state, "", url.toString());
    requestAnimationFrame(() => originRef.current?.focus({ preventScroll: true }));
  };
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const designId = params.get("design");
    const reelId = params.get("reel");
    if (designId) {
      const index = allPhotos.findIndex((photo) => photo.id === designId);
      if (index >= 0) setViewer({ type: "photo", index });
    } else if (reelId) {
      const index = allVideos.findIndex((video) => video.id === reelId);
      if (index >= 0) setViewer({ type: "video", index });
    }
  }, []);
  const currentFilters = filterMode === "occasion" ? OCCASION_FILTERS : DESIGN_FILTERS;
  const selectedCollection = SIGNATURE_COLLECTIONS.find((item) => item.id === collectionFilter);
  return <div className="-mt-2 space-y-0 bg-[#fff9f5]"><style>{cakeAtelierStyles}</style>
    <CakeHero onWatch={openFirstReel} />
    <CakeRunway tone="light" onOpen={(index) => setViewer({ type: "video", index: allVideos.findIndex((video) => video.id === runwayVideos[index % runwayVideos.length]?.id) })} pauseVideos={Boolean(viewer)} />
    <div id="collections"><Collections onChoose={collectionChoose} /></div>
    <section id="cake-wall" className="scroll-mt-20 bg-[#fff9f5] py-12 sm:py-16" aria-labelledby="cake-wall-title">
      <div className="mx-auto max-w-7xl px-5 sm:px-8"><p className="atelier-kicker">Cake Gallery</p><div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><h2 id="cake-wall-title" className="atelier-heading">Find a Cake for Your Celebration</h2><p className="mt-2 text-sm text-[#846e66]">Browse our cakes by occasion or design.</p></div><span className="text-[10px] text-[#9a8179]">{filteredPhotos.length} cakes</span></div>
        <div className="mb-3 inline-flex rounded-full border border-[#eadbd8] bg-[#fff9f7] p-1" role="tablist" aria-label="Browse cakes by occasion or design"><button type="button" role="tab" aria-selected={filterMode === "occasion"} onClick={() => { setFilterMode("occasion"); setCategory("all"); setCollectionFilter(null); }} className={`min-h-9 rounded-full px-4 text-[10px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] ${filterMode === "occasion" ? "bg-[#783C2D] text-white shadow-sm" : "text-[#725b53] hover:text-[#783C2D]"}`}>By Occasion</button><button type="button" role="tab" aria-selected={filterMode === "design"} onClick={() => { setFilterMode("design"); setCategory("all"); setCollectionFilter(null); }} className={`min-h-9 rounded-full px-4 text-[10px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] ${filterMode === "design" ? "bg-[#783C2D] text-white shadow-sm" : "text-[#725b53] hover:text-[#783C2D]"}`}>By Design</button></div>
        <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto pb-2" role="group" aria-label={`${filterMode === "occasion" ? "Occasion" : "Design"} filters`}><button type="button" onClick={() => { setCategory("all"); setCollectionFilter(null); }} aria-pressed={category === "all" && !collectionFilter} className={`min-h-10 shrink-0 rounded-full border px-4 text-[10px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] ${category === "all" && !collectionFilter ? "border-[#D54F62] bg-[#D54F62] text-white" : "border-[#eadbd8] bg-white text-[#725b53] hover:bg-[#FFF3F5]"}`}>All Cakes</button>{currentFilters.map((filter) => <button key={filter.id} type="button" onClick={() => { setCollectionFilter(null); setCategory(filter.id); }} aria-pressed={category === filter.id && !collectionFilter} className={`min-h-10 shrink-0 rounded-full border px-4 text-[10px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] ${category === filter.id && !collectionFilter ? "border-[#D54F62] bg-[#D54F62] text-white" : "border-[#eadbd8] bg-white text-[#725b53] hover:bg-[#FFF3F5]"}`}>{filter.label}</button>)}</div>
        {selectedCollection && <div className="mb-4 flex items-center gap-2 rounded-xl bg-[#fff7f5] px-3 py-2 text-xs text-[#783C2D]"><span>Showing: {selectedCollection.name}</span><button type="button" onClick={() => setCollectionFilter(null)} aria-label="Clear collection filter" className="rounded-full border border-[#e9d6d1] bg-white px-2 py-1 text-[10px] font-semibold hover:border-[#D54F62]">Clear</button></div>}
        {filteredPhotos.length ? <AnimatePresence mode="wait"><motion.div key={`${filterMode}-${category}-${collectionFilter || "all"}`} initial={{ opacity: 0, y: reducedMotion ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reducedMotion ? 0 : -5 }} transition={{ duration: reducedMotion ? 0 : .24 }}><Gallery photos={filteredPhotos} onOpen={(index, origin) => { originRef.current = origin; setViewer({ type: "photo", index }); }} /></motion.div></AnimatePresence> : <p className="rounded-2xl bg-[#fff9f7] p-8 text-center text-sm text-[#806b65]">No cakes found in this category. Try another filter.</p>}
      </div>
    </section>
    <CakeMenu />
    <CakeLookbook onOpen={openLookbookPhoto} />
    <section className="bg-[#f8eee9] py-12 sm:py-16" aria-labelledby="reels-title"><div className="mx-auto max-w-7xl px-5 sm:px-8"><p className="atelier-kicker">Cake Videos</p><div className="mb-5 flex items-end justify-between gap-4"><div><h2 id="reels-title" className="atelier-heading">See Our Cakes in Motion</h2><p className="mt-2 text-sm text-[#846e66]">Watch the details and decorations up close.</p></div><button type="button" onClick={openFirstReel} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#783C2D] px-4 text-[10px] font-semibold text-white hover:bg-[#5f3027]">View all videos <Expand className="h-3.5 w-3.5" /></button></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{allVideos.map((video, index) => <div key={video.id} className="rotate-0 overflow-hidden rounded-2xl" style={{ aspectRatio: video.width && video.height && video.width > video.height ? `${video.height} / ${video.width}` : `${video.width || 9} / ${video.height || 16}`, transform: "none" }}><AutoVideo media={video} pauseAll={Boolean(viewer)} onOpen={() => setViewer({ type: "video", index })} className="h-full" /></div>)}</div></div></section>
    <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16"><p className="atelier-kicker">Featured cakes</p><h2 className="atelier-heading">Made with Care, Finished by Hand</h2><div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{featured.slice(0, 6).map((photo, index) => <article key={photo.id} className={`group overflow-hidden rounded-[1.2rem] bg-white shadow-[0_12px_30px_-24px_rgba(70,43,36,.38)] transition duration-[400ms] hover:-translate-y-1.5 hover:shadow-[0_20px_40px_-26px_rgba(70,43,36,.4)] motion-reduce:transform-none motion-reduce:transition-none ${index % 2 ? "lg:translate-y-8" : ""}`}><button type="button" data-cursor="VIEW" onClick={(event) => { originRef.current = event.currentTarget; setCollectionFilter(null); setCategory("all"); setViewer({ type: "photo", index: allPhotos.findIndex((item) => item.id === photo.id) }); }} className="relative block w-full overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]"><Image src={photo.optimizedPath!} alt={photo.alt || "Handcrafted Cake Roven cake"} width={photo.width!} height={photo.height!} sizes="(max-width: 640px) 90vw, 33vw" className="h-auto max-h-[520px] w-full object-contain transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none" /><span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2c1d19]/65 to-transparent p-3 text-left font-serif text-[10px] text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">{photo.collections[0] || "Cake collection"}</span></button><div className="p-4"><h3 className="font-serif text-xl text-[#783C2D]">{["Hand-finished with care", "Made for your celebration", "A design to remember", "Created for your moment", "Finished with floral detail", "Made to be the centrepiece"][index]}</h3><p className="mt-1 text-[10px] text-[#967e75]">{photo.collections[0] || "Cake collection"}</p></div></article>)}</div></section>
    <BespokeStudio />
    {reviewCount > 0 && <Reviews />}
    <section className="mx-auto grid max-w-7xl gap-5 px-5 py-12 sm:px-8 sm:py-16 md:grid-cols-[1fr_auto] md:items-center"><div><p className="atelier-kicker">Visit Cake Roven</p><h2 className="atelier-heading">Let’s Make Your Celebration Special</h2><p className="mt-2 max-w-xl text-sm leading-6 text-[#806b65]">Visit our bakery in Guntur or call us to discuss a cake for your celebration.</p><p className="mt-3 text-xs font-semibold text-[#783C2D]">Custom cake designs are available for orders of 2 kg or more.</p><address className="mt-4 not-italic text-[11px] leading-5 text-[#846e66]">{STORE_CONFIG.address}<br /><a href={`tel:${STORE_CONFIG.phone}`} className="underline underline-offset-2">{STORE_CONFIG.phone}</a></address></div><div className="flex flex-wrap gap-2"><a href={STORE_MAP_URL} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#e8cbd0] px-4 text-xs font-semibold text-[#783C2D] hover:bg-[#FFF3F5]">Get Directions <ArrowRight className="h-4 w-4" /></a><Link href="/cakes#cake-wall" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#D54F62] px-4 text-xs font-semibold text-white hover:bg-[#bf4054]">Browse All Cakes <Camera className="h-4 w-4" /></Link></div></section>
    <CakeReelsViewer viewer={viewer} onClose={closeViewer} photos={filteredPhotos} videos={allVideos} />
  </div>;
}

export const cakeAtelierStyles = `
.atelier-kicker{font-size:.625rem;font-weight:700;letter-spacing:.22em;text-transform:uppercase;color:#bd7280}
.atelier-heading{margin-top:.35rem;font-family:var(--font-playfair,Georgia,serif);font-size:clamp(1.65rem,3vw,2.55rem);font-weight:500;line-height:1.12;color:#783C2D}
.viewer-button{display:inline-flex;min-height:2.5rem;align-items:center;justify-content:center;gap:.4rem;border:1px solid rgba(255,255,255,.25);border-radius:9999px;padding:.5rem .8rem;color:white;font-size:.65rem;transition:background .2s}
.viewer-button:hover{background:rgba(255,255,255,.12)}
`;
