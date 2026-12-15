import type { Pool } from "mysql2/promise";

type DefaultMedia = {
  id: string;
  assetType: "cake" | "video";
  title: string;
  fileUrl: string;
  altText: string;
  sortOrder: number;
};

// These are the assets already shipped with the public Cake Roven website.  The
// first production read promotes them into media_assets so admin and storefront
// use one source of truth. Uploaded assets then replace these slots normally.
const DEFAULT_IMAGES = [
  ["cr-cake-0001", "Rainbow and character cake for a children’s celebration"],
  ["cr-cake-0003", "Colourful vehicle-themed cake with a road design"],
  ["cr-cake-0006", "Multi-tier celebration cake with playful character decorations"],
  ["cr-cake-0007", "Watch-inspired cake with a dark face and gold detailing"],
  ["cr-cake-0009", "Blue cake with delicate white floral piping"],
  ["cr-cake-0010", "White celebration cake topped with a sculpted teddy bear"],
  ["cr-cake-0014", "Blue ice-princess themed celebration cake"],
  ["cr-cake-0015", "Achievement cake with a celebratory topper"],
  ["cr-cake-0017", "Pastel multi-tier cake with a character topper"],
  ["cr-cake-0019", "Tiered white cake with a bride and groom decoration"],
  ["cr-cake-0023", "Bright orange lion-face celebration cake"],
  ["cr-cake-0027", "First-birthday cake with a teddy bear topper"],
  ["cr-cake-0028", "Multi-tier number-four themed cake"],
  ["cr-cake-0029", "Blue princess-themed celebration cake"],
  ["cr-cake-0031", "Pink ombré tiered cake decorated with roses"],
  ["cr-cake-0034", "Doll-themed celebration cake with a pink skirt design"],
  ["cr-cake-0035", "Black and white designer cake with a dramatic silhouette"],
  ["cr-cake-0036", "Superhero-themed cake with a character topper"],
  ["cr-cake-0037", "Red web-pattern superhero cake"],
  ["cr-cake-0042", "Pastel tiered cake with delicate flower accents"],
] as const;

const DEFAULT_VIDEOS = [
  ["cr-reel-8bbfb7aa", "Cake film"],
  ["cr-reel-938022f8", "Cake film"],
  ["cr-reel-4df1b9a9", "Cake film"],
  ["cr-reel-1782339e", "Cake film"],
  ["cr-reel-cbad2be1", "Cake film"],
  ["cr-reel-9a62f73c", "Cake film"],
] as const;

const makeId = (slot: number) => `00000000-0000-4000-8000-${String(slot).padStart(12, "0")}`;

const DEFAULT_MEDIA: DefaultMedia[] = [
  ...DEFAULT_IMAGES.map(([slug, altText], index) => ({
    id: makeId(index + 1),
    assetType: "cake" as const,
    title: "Cake design",
    fileUrl: `/images/cake-atelier/normalized/${slug}.webp`,
    altText,
    sortOrder: index + 1,
  })),
  ...DEFAULT_VIDEOS.map(([slug, title], index) => ({
    id: makeId(index + 101),
    assetType: "video" as const,
    title,
    fileUrl: `/videos/cake-atelier/${slug}.mp4`,
    altText: `Cake Roven cake film, reference ${slug.toUpperCase()}`,
    sortOrder: index + 1,
  })),
];

/** Seed only an empty media type; normal uploads and deletes are never overwritten. */
export async function ensureDefaultGalleryMedia(pool: Pool) {
  for (const assetType of ["cake", "video"] as const) {
    const [rows] = await pool.query("SELECT COUNT(*) AS count FROM media_assets WHERE asset_type = ?", [assetType]) as [{ count: number }[], unknown];
    if (Number(rows[0]?.count || 0) > 0) continue;
    for (const media of DEFAULT_MEDIA.filter((item) => item.assetType === assetType)) {
      await pool.query(
        "INSERT IGNORE INTO media_assets (id, asset_type, title, file_url, alt_text, is_visible, sort_order) VALUES (?, ?, ?, ?, ?, 1, ?)",
        [media.id, media.assetType, media.title, media.fileUrl, media.altText, media.sortOrder],
      );
    }
  }
}
