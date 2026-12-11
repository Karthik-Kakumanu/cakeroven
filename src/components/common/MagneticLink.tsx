"use client";

import Link from "next/link";
import type { ReactNode, PointerEvent } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

export function MagneticLink({ href, children, className, cursor = "default" }: { href: string; children: ReactNode; className?: string; cursor?: string }) {
  const reducedMotion = useReducedMotion() ?? false;
  const xValue = useMotionValue(0);
  const yValue = useMotionValue(0);
  const x = useSpring(xValue, { stiffness: 300, damping: 24, mass: 0.35 });
  const y = useSpring(yValue, { stiffness: 300, damping: 24, mass: 0.35 });

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    xValue.set(Math.max(-6, Math.min(6, (event.clientX - rect.left - rect.width / 2) * 0.14)));
    yValue.set(Math.max(-6, Math.min(6, (event.clientY - rect.top - rect.height / 2) * 0.14)));
  };

  return <motion.div style={{ x, y }} onPointerMove={handlePointerMove} onPointerLeave={() => { xValue.set(0); yValue.set(0); }} className="inline-flex" data-cursor={cursor === "default" ? undefined : cursor}>
    <Link href={href} className={className}>{children}</Link>
  </motion.div>;
}
