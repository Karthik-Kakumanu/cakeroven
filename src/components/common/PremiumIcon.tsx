import Image from "next/image";

const assets = { cake: "/icons/cake-mini.svg", gift: "/icons/gift-mini.svg", celebration: "/icons/celebration-mini.svg", food: "/icons/food-mini.svg" } as const;
export type PremiumIconName = keyof typeof assets;

export function PremiumIcon({ name, className = "h-8 w-8", decorative = true }: { name: PremiumIconName; className?: string; decorative?: boolean }) {
  return <Image src={assets[name]} alt={decorative ? "" : name} aria-hidden={decorative} width={96} height={96} className={`shrink-0 object-contain transition-transform duration-300 group-hover:scale-105 ${className}`} />;
}
