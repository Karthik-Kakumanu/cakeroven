import type { Metadata } from "next";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact Us, Directions & Hours — Brindavan Gardens, Guntur",
  description:
    "Visit or contact Cake Roven at 3, Lakshmipuram Main Rd, Brindavan Gardens, Guntur. Call or WhatsApp +91 99858 95175 for custom cakes, café tables, party hall bookings and 7 km delivery.",
  path: "/contact",
  keywords: [
    "Cake Roven Guntur contact",
    "Cake Roven phone number",
    "Brindavan Gardens bakery address",
    "Lakshmipuram Main Road cafe",
  ],
});

export default function ContactLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const breadcrumb = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Contact", path: "/contact" },
  ]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      {children}
    </>
  );
}
