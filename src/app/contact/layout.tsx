import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({ title: "Contact the Best Bakery & Cafe in Guntur | Cake Roven", description: "Contact Cake Roven in Brindavan Gardens, Guntur for custom cakes, cafe tables, food delivery, party hall bookings and celebration enquiries.", path: "/contact", keywords: ["best bakery contact Guntur", "Cake Roven phone number", "custom cake enquiry Guntur", "cafe booking Guntur"] });

export default function ContactLayout({ children }: Readonly<{ children: React.ReactNode }>) { return children; }
