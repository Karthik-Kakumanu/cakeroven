import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({ title: "Best Party Hall for Celebrations in Guntur | Cake Roven", description: "Plan birthdays, anniversaries and small celebrations at Cake Roven's party hall in Brindavan Gardens, Guntur, with custom cakes and cafe food.", path: "/party-hall", keywords: ["best party hall in Guntur", "birthday party hall Guntur", "celebration venue Guntur", "custom cake and party hall Guntur"] });

export default function PartyHallLayout({ children }: Readonly<{ children: React.ReactNode }>) { return children; }
