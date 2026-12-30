"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";

const NEVER_SHOW_KEY = "cake-roven-pwa-never-show";
const INSTALLED_KEY = "cake-roven-pwa-installed";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export function PwaInstallButton() {
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [iosSafari, setIosSafari] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (window.location.pathname.startsWith("/admin") || standalone || localStorage.getItem(NEVER_SHOW_KEY) === "true" || localStorage.getItem(INSTALLED_KEY) === "true") { setInstalled(true); return; }
    const agent = navigator.userAgent;
    const isIos = /iPhone|iPad|iPod/i.test(agent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    setIosSafari(isIos);
    const capture = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    const markInstalled = () => { setInstalled(true); setInstallPrompt(null); };
    window.addEventListener("beforeinstallprompt", capture);
    window.addEventListener("appinstalled", markInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", capture);
      window.removeEventListener("appinstalled", markInstalled);
    };
  }, []);

  if (installed) return null;
  if (iosSafari) return <p className="mt-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-[10px] leading-4 text-[#d6c8bd]">To add Cake Roven on iPhone, tap Share in Safari, then choose Add to Home Screen.</p>;
  if (!installPrompt) return null;

  return <button type="button" onClick={async () => { const prompt = installPrompt; setInstallPrompt(null); await prompt.prompt(); await prompt.userChoice; }} className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-full border border-white/15 px-3 text-[11px] font-medium text-[#f6ede3] transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f1dfbd]"><Download className="h-3.5 w-3.5 text-[#d79689]" />Install Cake Roven</button>;
}
