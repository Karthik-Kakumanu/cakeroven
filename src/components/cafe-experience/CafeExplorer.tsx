"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  MapPin,
  Minimize2,
  X,
} from "lucide-react";
import sceneConfig from "@/data/cafe-experience-scene-config.json";

type CafeScene = (typeof sceneConfig.scenes)[number];
type ViewMode = "miniature" | "zooming" | "scene" | "returning";

const sceneCopy: Record<string, { description: string; floor: "Ground floor" | "Upper floor" }> = {
  entrance: { description: "A look at the café entrance and the welcome that begins every visit.", floor: "Ground floor" },
  billing: { description: "A concept view of the billing counter. Browse the menu or visit the Sweet Club.", floor: "Ground floor" },
  "cake-display": { description: "Explore celebration cakes and share an idea with the Cake Roven team.", floor: "Ground floor" },
  "golden-seating": { description: "A supplied reference view of one of the café seating corners.", floor: "Ground floor" },
  "cafe-lounge": { description: "A supplied reference view of the café lounge.", floor: "Upper floor" },
  "themed-seating": { description: "A supplied reference view of themed seating.", floor: "Upper floor" },
  "party-hall": { description: "An illustrative preview of a party hall concept. Contact us to discuss your celebration.", floor: "Upper floor" },
  staircase: { description: "An illustrative staircase concept. Floor placement in this preview is approximate.", floor: "Ground floor" },
};

const actionLinks: Record<string, { label: string; href: string }[]> = {
  entrance: [{ label: "Discover Our Story", href: "/our-story" }],
  billing: [{ label: "Order from the menu", href: "/menu" }, { label: "Sweet Club rewards", href: "/rewards" }],
  "cake-display": [{ label: "Explore custom cakes", href: "/cakes" }],
  "golden-seating": [{ label: "Discover our café", href: "/our-story" }],
  "cafe-lounge": [{ label: "Explore the food menu", href: "/menu" }],
  "themed-seating": [{ label: "Explore our story", href: "/our-story" }],
  "party-hall": [{ label: "Plan your celebration", href: "/party-hall" }],
};

function assetLabel(status: string) {
  if (status === "generated_demo" || status === "miniature_crop_demo") return "Illustrative demo";
  if (status === "user_reference") return "Supplied reference";
  return "Café scene";
}

function sceneDescription(scene: CafeScene) {
  return sceneCopy[scene.id]?.description ?? "Explore this part of Cake Roven.";
}

export function CafeExplorer({ compact = false }: { compact?: boolean }) {
  const reducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLElement>(null);
  const transitionTimer = useRef<number | null>(null);
  const [mode, setMode] = useState<ViewMode>("miniature");
  const [activeSceneId, setActiveSceneId] = useState<string>(sceneConfig.scenes[0].id);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenFallback, setFullscreenFallback] = useState(false);

  const scenes = sceneConfig.scenes as readonly CafeScene[];
  const activeScene = useMemo(
    () => scenes.find((scene) => scene.id === activeSceneId) ?? scenes[0],
    [activeSceneId, scenes],
  );
  const activeIndex = scenes.findIndex((scene) => scene.id === activeScene.id);

  const clearTransition = useCallback(() => {
    if (transitionTimer.current !== null) {
      window.clearTimeout(transitionTimer.current);
      transitionTimer.current = null;
    }
  }, []);

  useEffect(() => clearTransition, [clearTransition]);

  useEffect(() => {
    const onFullscreenChange = () => {
      const active = document.fullscreenElement === rootRef.current;
      setIsFullscreen(active);
      if (!active) setFullscreenFallback(false);
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  const enterScene = useCallback((sceneId: string) => {
    clearTransition();
    setActiveSceneId(sceneId);
    if (mode === "scene") return;
    if (reducedMotion) {
      setMode("scene");
      return;
    }
    setMode("zooming");
    transitionTimer.current = window.setTimeout(() => {
      setMode("scene");
      transitionTimer.current = null;
    }, 520);
  }, [clearTransition, mode, reducedMotion]);

  const returnToMiniature = useCallback(() => {
    clearTransition();
    if (mode === "miniature") return;
    if (reducedMotion) {
      setMode("miniature");
      return;
    }
    setMode("returning");
    transitionTimer.current = window.setTimeout(() => {
      setMode("miniature");
      transitionTimer.current = null;
    }, 440);
  }, [clearTransition, mode, reducedMotion]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || document.fullscreenElement || fullscreenFallback) return;
      if (mode === "scene" || mode === "zooming") returnToMiniature();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [fullscreenFallback, mode, returnToMiniature]);

  const moveScene = useCallback((direction: -1 | 1) => {
    const nextIndex = (activeIndex + direction + scenes.length) % scenes.length;
    setActiveSceneId(scenes[nextIndex].id);
    setMode("scene");
  }, [activeIndex, scenes]);

  const switchFloor = useCallback(() => {
    const currentFloor = sceneCopy[activeScene.id]?.floor ?? "Ground floor";
    const nextFloor = currentFloor === "Ground floor" ? "Upper floor" : "Ground floor";
    const nextScene = scenes.find((scene) => sceneCopy[scene.id]?.floor === nextFloor);
    if (nextScene) enterScene(nextScene.id);
  }, [activeScene.id, enterScene, scenes]);

  const toggleFullscreen = useCallback(async () => {
    const root = rootRef.current;
    if (!root) return;
    if (document.fullscreenElement) {
      await document.exitFullscreen?.();
      return;
    }
    if (root.requestFullscreen) {
      try {
        await root.requestFullscreen();
      } catch {
        setFullscreenFallback(true);
      }
    } else {
      setFullscreenFallback(true);
    }
  }, []);

  const isMiniatureVisible = mode !== "scene";
  const zoomStyle = mode === "zooming" ? "scale-[2.25]" : mode === "returning" ? "scale-100" : "scale-100";
  const isInScene = mode === "scene";

  return (
    <section
      ref={rootRef}
      className={`cafe-explorer relative isolate overflow-hidden rounded-[2rem] border border-[#f0dadd] bg-gradient-to-br from-white via-[#fff9fa] to-[#fff0f3] shadow-[0_20px_58px_-38px_rgba(120,60,45,.34)] ${compact ? "p-4 sm:p-6 lg:p-8" : "p-4 sm:p-7 lg:p-9"} ${isFullscreen || fullscreenFallback ? "cafe-explorer-fullscreen" : ""}`}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft" && isInScene) { event.preventDefault(); moveScene(-1); }
        if (event.key === "ArrowRight" && isInScene) { event.preventDefault(); moveScene(1); }
      }}
    >
      <div className="pointer-events-none absolute -right-24 -top-24 -z-10 h-72 w-72 rounded-full bg-[#ffe8ed] blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-20 -z-10 h-72 w-72 rounded-full bg-[#fff4e7] blur-3xl" />

      <header className="relative z-10 mb-5 flex flex-col justify-between gap-4 sm:mb-6 sm:flex-row sm:items-end">
        <div>
          <p className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.23em] text-[#D54F62]">
            <MapPin className="h-3.5 w-3.5" /> A Little World of Happiness
          </p>
          <h2 className={`${compact ? "mt-2 text-2xl sm:text-3xl" : "mt-2 text-3xl sm:text-4xl"} font-serif font-semibold leading-tight text-[#783C2D]`}>
            Wanna Explore Our Café?
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#806961]">
            Step inside, discover our favourite corners and find your happy place.
          </p>
        </div>
        {compact && (
          <Link href="/explore-cafe" className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-[#D54F62] px-5 text-sm font-semibold text-white shadow-[0_10px_25px_-15px_rgba(213,79,98,.75)] transition hover:-translate-y-0.5 hover:bg-[#c74458] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] focus-visible:ring-offset-2 sm:self-auto">
            Step Inside Cake Roven <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(250px,.75fr)] lg:items-stretch">
        <div className="min-w-0">
          <div className="relative aspect-video overflow-hidden rounded-[1.45rem] border border-[#ead7d1] bg-[#38251f] shadow-[0_22px_46px_-28px_rgba(43,29,20,.65)]" aria-label="Interactive illustrated café preview">
            <motion.div
              className={`absolute inset-0 ${isMiniatureVisible ? "pointer-events-auto" : "pointer-events-none"}`}
              animate={{ opacity: isMiniatureVisible ? 1 : 0, scale: zoomStyle.includes("2.25") ? 2.25 : 1 }}
              transition={{ duration: reducedMotion ? 0 : mode === "returning" ? 0.4 : 0.52, ease: [0.22, 0.75, 0.24, 1] }}
              style={{ transformOrigin: `${activeScene.hotspot.xPercent}% ${activeScene.hotspot.yPercent}%` }}
              aria-hidden={!isMiniatureVisible}
            >
              <Image
                src={sceneConfig.miniature}
                alt="Illustrative two-storey Cake Roven café concept rendering"
                fill
                priority={!compact}
                sizes="(max-width: 1024px) 100vw, 65vw"
                className="object-contain"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#24130d]/45 via-transparent to-[#24130d]/10" />
              {scenes.map((scene, index) => (
                <button
                  key={scene.id}
                  type="button"
                  aria-label={`Explore ${scene.title}`}
                  data-cursor="EXPLORE"
                  onClick={() => enterScene(scene.id)}
                  tabIndex={isMiniatureVisible ? 0 : -1}
                  className={`group absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#D54F62] ${activeScene.id === scene.id && mode === "zooming" ? "pointer-events-none" : ""}`}
                  style={{ left: `${scene.hotspot.xPercent}%`, top: `${scene.hotspot.yPercent}%` }}
                >
                  <span className="relative flex h-8 w-8 items-center justify-center rounded-full border border-white/90 bg-[#D54F62]/90 shadow-[0_0_0_5px_rgba(255,255,255,.2),0_0_24px_rgba(213,79,98,.6)] transition duration-300 group-hover:scale-110 group-hover:bg-[#783C2D] sm:h-9 sm:w-9">
                    <span className="h-2 w-2 rounded-full bg-white" />
                    <span className="absolute inset-[-5px] animate-ping rounded-full border border-white/65 motion-reduce:animate-none" />
                  </span>
                  <span className={`pointer-events-none absolute left-1/2 top-full mt-2 hidden -translate-x-1/2 whitespace-nowrap rounded-full border border-white/40 bg-white/95 px-2.5 py-1 text-[10px] font-semibold text-[#783C2D] shadow-lg backdrop-blur transition group-hover:block group-focus-visible:block ${index === 1 ? "sm:top-auto sm:bottom-full sm:mb-2 sm:mt-0" : ""}`}>
                    {scene.title}
                  </span>
                </button>
              ))}
            </motion.div>

            <AnimatePresence mode="wait">
              {(mode === "zooming" || mode === "scene" || mode === "returning") && (
                <motion.div
                  key={activeScene.id}
                  className={`absolute inset-0 ${mode === "returning" ? "pointer-events-none" : ""}`}
                  initial={{ opacity: 0, scale: 1.035 }}
                  animate={{ opacity: mode === "returning" ? 0 : 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reducedMotion ? 0 : 0.48, ease: "easeOut" }}
                >
                  <Image src={activeScene.image} alt={`${activeScene.title} — ${assetLabel(activeScene.assetStatus).toLowerCase()} scene`} fill sizes="(max-width: 1024px) 100vw, 65vw" className="object-contain" />
                </motion.div>
              )}
            </AnimatePresence>

            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-2 p-3 sm:p-4">
              <div className="rounded-full border border-white/35 bg-[#261814]/70 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[.16em] text-white shadow-lg backdrop-blur sm:text-[10px]">
                {isInScene ? assetLabel(activeScene.assetStatus) : "Artistic visualization"}
              </div>
              <div className="pointer-events-auto flex items-center gap-2">
                {isInScene && <button type="button" onClick={returnToMiniature} className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/45 bg-white/95 px-3 text-[10px] font-semibold text-[#783C2D] shadow-lg transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"><ArrowLeft className="h-3.5 w-3.5" /> Back to Miniature</button>}
                <button type="button" onClick={toggleFullscreen} aria-label={isFullscreen || fullscreenFallback ? "Exit fullscreen" : "Explore fullscreen"} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/40 bg-[#271a15]/70 text-white shadow-lg backdrop-blur transition hover:bg-[#271a15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
                  {isFullscreen || fullscreenFallback ? <Minimize2 className="h-4 w-4" /> : <Expand className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>
          <p className="mt-2 px-1 text-[10px] leading-5 text-[#927c74]">
            Artistic visualization, not an architectural floor plan. Concept signage and demo interiors are illustrative; floor placement is approximate.
          </p>
        </div>

        <aside className="flex min-w-0 flex-col rounded-[1.4rem] border border-[#f0dfe1] bg-white/90 p-4 shadow-[0_14px_32px_-28px_rgba(120,60,45,.45)] sm:p-5" aria-live="polite">
          {isInScene ? (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[.2em] text-[#D54F62]">{sceneCopy[activeScene.id]?.floor ?? "Café"}</p>
                  <h3 className="mt-1 font-serif text-2xl font-semibold leading-tight text-[#783C2D]">{activeScene.title}</h3>
                </div>
                <span className="shrink-0 rounded-full bg-[#FFF3F5] px-2.5 py-1 text-[9px] font-bold text-[#9b5961]">{assetLabel(activeScene.assetStatus)}</span>
              </div>
              <p className="mt-3 text-sm leading-6 text-[#806961]">{sceneDescription(activeScene)}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {(actionLinks[activeScene.id] ?? []).map((action) => (
                  <Link key={action.href} href={action.href} className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#D54F62] px-4 text-[11px] font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#c74458] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] focus-visible:ring-offset-2">
                    {action.label} <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                ))}
                {activeScene.id === "staircase" && <button type="button" onClick={switchFloor} className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#ead2d5] bg-white px-4 text-[11px] font-semibold text-[#783C2D] transition hover:bg-[#FFF3F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]">Switch floor <ArrowUpRight className="h-3.5 w-3.5" /></button>}
              </div>
              <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#f2e5e7] pt-4">
                <button type="button" aria-label="Previous area" onClick={() => moveScene(-1)} className="inline-flex h-10 items-center gap-1 rounded-full border border-[#efdcdf] px-3 text-xs font-semibold text-[#783C2D] transition hover:bg-[#FFF3F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]"><ChevronLeft className="h-4 w-4" /> Previous</button>
                <span className="text-[10px] font-semibold tabular-nums text-[#a1857d]">{activeIndex + 1} / {scenes.length}</span>
                <button type="button" aria-label="Next area" onClick={() => moveScene(1)} className="inline-flex h-10 items-center gap-1 rounded-full border border-[#efdcdf] px-3 text-xs font-semibold text-[#783C2D] transition hover:bg-[#FFF3F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]">Next <ChevronRight className="h-4 w-4" /></button>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <p className="text-[9px] font-bold uppercase tracking-[.2em] text-[#D54F62]">Choose a corner</p>
                <span className="rounded-full bg-[#fff5f6] px-2.5 py-1 text-[9px] font-semibold text-[#a26c72]">8 areas</span>
              </div>
              <p className="mt-2 text-sm leading-6 text-[#806961]">Select a glowing spot on the preview or use this accessible area list.</p>
              <nav aria-label="Explore café areas" className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-1 xl:grid-cols-2">
                {scenes.map((scene, index) => (
                  <button key={scene.id} type="button" onClick={() => enterScene(scene.id)} className="group flex min-h-10 items-center gap-2 rounded-xl border border-[#f0e3e5] bg-white px-2.5 text-left text-[11px] font-semibold text-[#76564f] transition hover:border-[#e6bac1] hover:bg-[#fff8f9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FFF3F5] text-[9px] font-bold text-[#D54F62] group-hover:bg-[#D54F62] group-hover:text-white">{index + 1}</span>
                    <span className="min-w-0 flex-1 truncate">{scene.title}</span><ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#c69499]" />
                  </button>
                ))}
              </nav>
            </>
          )}
        </aside>
      </div>
    </section>
  );
}
