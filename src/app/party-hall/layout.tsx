import type { Metadata } from "next";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Best Party Hall & Birthday Celebration Venue in Guntur",
  description:
    "Host birthdays, anniversaries, bridal showers and family celebrations at Cake Roven's cosy party lounge in Brindavan Gardens, Guntur — complete with custom cakes and café platters.",
  path: "/party-hall",
  keywords: [
    "best party hall in Guntur",
    "birthday celebration place in Guntur",
    "private cafe party venue Guntur",
    "anniversary dinner places in Guntur",
    "Brindavan Gardens party lounge",
  ],
  image: "/images/cafe-experience/themed-seating.webp",
});

export default function PartyHallLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const breadcrumb = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Party Hall", path: "/party-hall" },
  ]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      {children}
    </>
  );
}
