import type { Metadata } from "next";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Customer Reviews & Google Ratings — 4.2★ Rated Café in Guntur",
  description:
    "Read verified customer ratings and 1,098+ Google reviews of Cake Roven in Guntur — praised for custom birthday cakes, pizzas, burgers, apricot delight, honeyboats and warm service.",
  path: "/reviews",
  keywords: [
    "Cake Roven reviews Guntur",
    "best rated cafe in Guntur",
    "best custom cake reviews Guntur",
    "Brindavan Gardens cafe reviews",
  ],
});

export default function ReviewsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const breadcrumb = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Reviews", path: "/reviews" },
  ]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      {children}
    </>
  );
}
