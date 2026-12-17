import type { Metadata } from "next";

export const metadata: Metadata = { title: "Food Menu | Cake Roven, Guntur", description: "Browse Cake Roven pizzas, soups, starters, desserts, beverages and more." };

export default function MenuLayout({ children }: Readonly<{ children: React.ReactNode }>) { return children; }
