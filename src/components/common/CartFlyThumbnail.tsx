"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";

export function CartFlyThumbnail({
  src,
  startX,
  startY,
  onComplete,
}: {
  src: string;
  startX: number;
  startY: number;
  onComplete: () => void;
}) {
  const elRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = elRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onComplete();
      return;
    }

    const visibleTargets = Array.from(document.querySelectorAll<HTMLElement>("[data-cart-target]"))
      .map((element) => ({ element, rect: element.getBoundingClientRect() }))
      .filter(({ element, rect }) => getComputedStyle(element).display !== "none" && rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < window.innerHeight);

    const target = visibleTargets[0]?.rect;
    const dx = target ? target.left + target.width / 2 - startX : 0;
    const dy = target ? target.top + target.height / 2 - startY : -45;

    const anim = el.animate(
      [
        { transform: "translate3d(0, 0, 0) scale(1)", opacity: 1 },
        { transform: `translate3d(${dx}px, ${dy}px, 0) scale(0.24)`, opacity: 0.2 },
      ],
      { duration: 420, easing: "cubic-bezier(0.22, 0.61, 0.36, 1)", fill: "forwards" },
    );
    const fallback = window.setTimeout(onComplete, 480);
    anim.onfinish = () => {
      window.clearTimeout(fallback);
      onComplete();
    };
    return () => {
      window.clearTimeout(fallback);
      anim.cancel();
    };
  }, [onComplete, startX, startY]);

  if (typeof document === "undefined") return null;
  return createPortal(
    <div
      ref={elRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[140] h-[42px] w-[42px] overflow-hidden rounded-xl border-2 border-white shadow-[0_8px_24px_rgba(50,29,25,.3)] will-change-transform"
      style={{ transform: `translate3d(${startX - 21}px, ${startY - 21}px, 0)`, left: startX - 21, top: startY - 21 }}
    >
      <Image src={src} alt="" fill sizes="42px" className="object-cover" />
    </div>,
    document.body,
  );
}
