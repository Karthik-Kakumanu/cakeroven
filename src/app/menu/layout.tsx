import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({ title: "Best Cafe Food in Guntur | Cake Roven Menu", description: "Browse Cake Roven's popular cafe and restaurant menu in Guntur: pizzas, burgers, pasta, fried chicken, Indo-Chinese plates, desserts and beverages.", path: "/menu", keywords: ["best cafe food in Guntur", "best restaurant food in Guntur", "pizza in Guntur", "burgers in Guntur", "desserts in Guntur", "Cake Roven menu"] });

export default function MenuLayout({ children }: Readonly<{ children: React.ReactNode }>) { return children; }
