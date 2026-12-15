"use client";

import { useEffect, useRef, useState } from "react";
import { Play, X } from "lucide-react";

export function HeroFilmButton() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [filmPlaying, setFilmPlaying] = useState(false);

  const INTRO_SEEN_KEY = "cakeroven-intro-film-seen-v1";

  useEffect(() => {
    // Show the introduction once per browser. The normal Watch film button
    // remains available after that for visitors who want to replay it.
    try {
      if (window.localStorage.getItem(INTRO_SEEN_KEY) !== "1") setFilmPlaying(true);
    } catch {
      // If storage is blocked, keep the normal manual-play experience.
    }
  }, []);

  const stopFilm = () => {
    const video = videoRef.current;
    if (video) {
      video.pause();
      try {
        video.currentTime = 0;
      } catch {
        // Ignore seek failure if media metadata has not finished loading.
      }
    }
    try {
      window.localStorage.setItem(INTRO_SEEN_KEY, "1");
    } catch {
      // Ignore storage failures; closing the film still works.
    }
    setFilmPlaying(false);
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!filmPlaying || !video) return;
    video.muted = true;
    video.defaultMuted = true;
    video.load();
    void video.play().catch(() => {
      // Keep the film visible with native controls if autoplay is blocked.
      // Browsers can block playback even when a video is muted.
    });

    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") video.pause();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [filmPlaying]);

  if (!filmPlaying) {
    return (
      <button
        type="button"
        onClick={() => {
          try {
            window.localStorage.setItem(INTRO_SEEN_KEY, "1");
          } catch {
            // Ignore storage failures; the film can still be opened.
          }
          setFilmPlaying(true);
        }}
        aria-label="Play Cake Roven showcase film"
        className="absolute bottom-3 left-3 z-[3] inline-flex min-h-10 items-center gap-2 rounded-full border border-white/75 bg-white/92 px-3.5 text-xs font-semibold text-[#783C2D] shadow-md backdrop-blur-sm transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]"
      >
        <Play className="h-3.5 w-3.5 fill-[#D54F62] text-[#D54F62]" aria-hidden="true" />
        <span>Watch film</span>
      </button>
    );
  }

  return (
    <div className="absolute inset-0 z-[4] bg-[#241713]">
      <video
        ref={videoRef}
        aria-label="Cake Roven showcase film"
        muted
        playsInline
        autoPlay
        preload="auto"
        poster="/images/hero/cakeroven-final.webp"
        controls
        controlsList="nodownload nofullscreen noremoteplayback"
        disablePictureInPicture
        onEnded={stopFilm}
        onCanPlay={(event) => { if (filmPlaying) void event.currentTarget.play().catch(() => undefined); }}
        className="h-full w-full object-cover"
      >
        <source src="/videos/cakeroven-intro.webm" type="video/webm" />
        <source src="/videos/cakeroven-intro.mp4" type="video/mp4" />
      </video>
      <button
        type="button"
        onClick={stopFilm}
        aria-label="Close showcase film"
        className="absolute right-3 top-3 z-[5] flex h-10 w-10 items-center justify-center rounded-full bg-black/65 text-white transition hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
