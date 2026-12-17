import { readFile } from "node:fs/promises";
import path from "node:path";

const CATEGORY_BACKGROUNDS: Record<string, string> = { pizza: "/images/menu-generated/pizza.webp", noodles: "/images/menu-generated/noodles.webp", "fried-rice": "/images/menu-generated/fried-rice.webp", shakes: "/images/menu-generated/shakes.webp", beverages: "/images/menu-generated/beverages.webp", desserts: "/images/menu-generated/desserts.webp", pastries: "/images/menu-generated/pastries.webp" };
const ACCENTS = ["#D54F62", "#C58A42", "#2F8C73", "#7C5AA8", "#E07A3F", "#3E79A6"];

export async function GET(_request: Request, { params }: { params: Promise<{ category: string; slug: string }> }) {
  const resolvedParams = await params;
  const category = decodeURIComponent(resolvedParams.category);
  const slug = decodeURIComponent(resolvedParams.slug).replace(/\.svg$/, "");
  const background = CATEGORY_BACKGROUNDS[category] ?? CATEGORY_BACKGROUNDS.desserts;
  const backgroundPath = path.join(process.cwd(), "public", background.replace(/^\//, ""));
  const backgroundData = (await readFile(backgroundPath)).toString("base64");
  const seed = Array.from(slug).reduce((total, character) => total + character.charCodeAt(0), 0);
  const accent = ACCENTS[seed % ACCENTS.length];
  const accentTwo = ACCENTS[(seed + 2) % ACCENTS.length];
  const label = slug.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase()).replace(/[&<>\"']/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><defs><clipPath id="clip"><rect width="640" height="480" rx="34"/></clipPath><linearGradient id="wash" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${accent}" stop-opacity=".12"/><stop offset="1" stop-color="${accentTwo}" stop-opacity=".20"/></linearGradient></defs><g clip-path="url(#clip)"><image href="data:image/webp;base64,${backgroundData}" width="640" height="480" preserveAspectRatio="xMidYMid slice"/><rect width="640" height="480" fill="url(#wash)"/><circle cx="74" cy="74" r="34" fill="${accent}" opacity=".8"/><circle cx="564" cy="390" r="52" fill="${accentTwo}" opacity=".42"/><path d="M0 420 Q160 340 320 420 T640 420 V480 H0Z" fill="#2b1d14" opacity=".18"/><text x="32" y="438" fill="white" font-family="Arial,sans-serif" font-size="20" font-weight="700">${label}</text></g></svg>`;
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=86400" } });
}
