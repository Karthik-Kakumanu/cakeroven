import type { Metadata } from "next";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Food Menu — Best Pizzas, Noodles, Fried Rice, Burgers, Shakes & Desserts",
  description:
    "Explore Cake Roven's full Guntur menu: crispy fried chicken, signature pizzas, Indo-Chinese noodles, fried rice, pastas, burgers, sandwiches, Maggi, mojitos, lemonades, shakes, pastries and desserts.",
  path: "/menu",
  keywords: [
    "Cake Roven menu Guntur",
    "best pizza in Guntur",
    "best Indo-Chinese noodles in Guntur",
    "best fried rice in Guntur",
    "best crispy fried chicken in Guntur",
    "best burgers in Guntur",
    "best pasta in Guntur",
    "best desserts in Guntur",
    "best apricot delight in Guntur",
    "best mojitos in Guntur",
    "best pastures and bakery in Guntur",
  ],
  image: "/images/menu-generated/pizza.webp",
});

export default function MenuLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const breadcrumb = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Food Menu", path: "/menu" },
  ]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      {children}
    </>
  );
}
