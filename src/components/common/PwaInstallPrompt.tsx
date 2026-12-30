"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

const NEVER_SHOW_KEY = "cake-roven-pwa-never-show";
const INSTALLED_KEY = "cake-roven-pwa-installed";
const DISMISSED_KEY = "cake-roven-pwa-dismissed-this-session";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

function isStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

export function PwaInstallPrompt() {
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [iosSafari, setIosSafari] = useState(false);

  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 767px)");
    const isMobile = () => mobileQuery.matches;
    const isIos = /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

    if (window.location.pathname.startsWith("/admin") || !isMobile() || isStandalone() || localStorage.getItem(NEVER_SHOW_KEY) === "true" ||
      localStorage.getItem(INSTALLED_KEY) === "true" || sessionStorage.getItem(DISMISSED_KEY) === "true") return;

    setIosSafari(isIos);

    const capture = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
      if (isMobile() && sessionStorage.getItem(DISMISSED_KEY) !== "true") setShowPrompt(true);
    };
    const markInstalled = () => {
      localStorage.setItem(INSTALLED_KEY, "true");
      setShowPrompt(false);
      setInstallPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", capture);
    window.addEventListener("appinstalled", markInstalled);
    // Show the mobile guidance card immediately. Some browsers do not emit
    // beforeinstallprompt until later, and iOS does not emit it at all.
    if (isMobile()) setShowPrompt(true);

    return () => {
      window.removeEventListener("beforeinstallprompt", capture);
      window.removeEventListener("appinstalled", markInstalled);
    };
  }, []);

  const dismissForNow = () => {
    sessionStorage.setItem(DISMISSED_KEY, "true");
    setShowPrompt(false);
  };

  const neverShowAgain = () => {
    localStorage.setItem(NEVER_SHOW_KEY, "true");
    setShowPrompt(false);
  };

  const install = async () => {
    if (!installPrompt) return;
    const prompt = installPrompt;
    setShowPrompt(false);
    await prompt.prompt();
    const choice = await prompt.userChoice;
    if (choice.outcome === "accepted") localStorage.setItem(INSTALLED_KEY, "true");
    else sessionStorage.setItem(DISMISSED_KEY, "true");
    setInstallPrompt(null);
  };

  if (!showPrompt) return null;

  return (
    <div className="fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-[100] sm:inset-x-auto sm:right-4 sm:w-[min(24rem,calc(100vw-2rem))]" role="dialog" aria-label="Install Cake Roven app">
      <div className="rounded-3xl border border-[#e3c89e]/30 bg-[#241713] p-5 text-[#f8f1e8] shadow-2xl shadow-black/40">
        <button type="button" onClick={dismissForNow} aria-label="Close install prompt" className="absolute right-6 top-6 inline-flex h-11 w-11 items-center justify-center rounded-full text-[#d6c8bd] transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f1dfbd]"><X className="h-5 w-5" /></button>
        <div className="pr-10"><p className="text-[10px] font-semibold uppercase tracking-[.22em] text-[#e3c89e]">Better on your phone</p><h2 className="mt-2 font-serif text-2xl font-semibold text-white">Install Cake Roven</h2><p className="mt-2 text-sm leading-5 text-[#d6c8bd]">Get faster access to our menu, cakes, offers and orders right from your home screen.</p></div>
        {iosSafari ? <p className="mt-4 rounded-2xl border border-white/10 bg-white/5 px-3 py-3 text-xs leading-5 text-[#d6c8bd]">Tap the <span className="font-semibold text-white">Share</span> button in Safari, then choose <span className="font-semibold text-white">Add to Home Screen</span>.</p> : installPrompt ? <button type="button" onClick={install} className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#e3c89e] px-4 text-sm font-semibold text-[#241713] transition hover:bg-[#f1dfbd] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f1dfbd]"><Download className="h-4 w-4" />Install app</button> : <p className="mt-4 rounded-2xl border border-white/10 bg-white/5 px-3 py-3 text-xs leading-5 text-[#d6c8bd]">Open your browser menu and choose <span className="font-semibold text-white">Install app</span> or <span className="font-semibold text-white">Add to Home screen</span>.</p>}
        <button type="button" onClick={neverShowAgain} className="mt-3 min-h-11 w-full text-xs text-[#ad9b8e] underline-offset-4 transition hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f1dfbd]">Don&apos;t show this again</button>
      </div>
    </div>
  );
}
