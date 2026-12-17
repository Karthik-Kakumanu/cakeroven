/* Upload generated local menu product images to Cloudinary using the project's
 * configured CLOUDINARY_CLOUD_NAME + CLOUDINARY_UPLOAD_PRESET, update
 * src/data/generated-product-images.json, and optionally sync MySQL menu_items.
 */
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const CLOUDINARY_FOLDER = "cake-roven/gallery/images";
const TARGET_CATEGORIES = new Set([
  "pizza",
  "noodles",
  "fried-rice",
  "shakes",
  "beverages",
  "desserts",
  "pastries",
]);

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  for (const rawLine of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
}

function findLocalAsset(product) {
  const candidates = [
    path.join(root, "public", "images", "menu-optimized", product.categoryId, `${product.slug}.webp`),
    path.join(root, "public", "images", "menu-products", product.categoryId, `${product.slug}.jpg`),
    path.join(root, "public", "images", "menu-products", product.categoryId, `${product.slug}.png`),
    path.join(root, "public", "images", "menu-products", product.categoryId, `${product.slug}.webp`),
  ];
  return candidates.find((file) => fs.existsSync(file)) || null;
}

function mimeForFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".webp") return "image/webp";
  if (ext === ".png") return "image/png";
  if (ext === ".avif") return "image/avif";
  return "image/jpeg";
}

async function uploadToCloudinary(cloudName, uploadPreset, filePath, publicIdHint) {
  const bytes = fs.readFileSync(filePath);
  const blob = new Blob([bytes], { type: mimeForFile(filePath) });
  const form = new FormData();
  form.append("file", blob, path.basename(filePath));
  form.append("upload_preset", uploadPreset);
  form.append("folder", CLOUDINARY_FOLDER);
  if (publicIdHint) form.append("public_id", publicIdHint);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: "POST",
    body: form,
  });
  const data = await response.json();
  if (!response.ok || !data.secure_url) {
    throw new Error(data?.error?.message || `Cloudinary upload failed (${response.status})`);
  }
  return data.secure_url;
}

async function syncDatabase(updates) {
  const user = process.env.DB_USER;
  const password = process.env.DB_PASSWORD;
  const database = process.env.DB_NAME;
  if (!user || !password || !database) {
    console.log("Skipping MySQL update (DB_USER, DB_PASSWORD, or DB_NAME not set).");
    return 0;
  }

  const mysql = require("mysql2/promise");
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user,
    password,
    database,
  });

  let updatedRows = 0;
  try {
    for (const { categoryId, slug, imageUrl } of updates) {
      const [result] = await connection.query(
        "UPDATE menu_items SET image_url = ? WHERE category_id = ? AND slug = ?",
        [imageUrl, categoryId, slug],
      );
      updatedRows += Number(result.affectedRows || 0);
    }
  } finally {
    await connection.end();
  }
  return updatedRows;
}

async function main() {
  loadEnvFile(path.join(root, ".env.local"));
  loadEnvFile(path.join(root, ".env"));

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET;
  if (!cloudName || !uploadPreset) {
    console.error("Missing CLOUDINARY_CLOUD_NAME or CLOUDINARY_UPLOAD_PRESET. Configure them in .env.local or your environment.");
    process.exitCode = 1;
    return;
  }

  const menu = JSON.parse(fs.readFileSync(path.join(root, "src/data/official-menu.json"), "utf8"));
  const mapPath = path.join(root, "src/data/generated-product-images.json");
  const imageMap = JSON.parse(fs.readFileSync(mapPath, "utf8"));

  const targetProducts = menu.products.filter((product) => TARGET_CATEGORIES.has(product.categoryId));
  const uploaded = [];
  let skipped = 0;

  for (const product of targetProducts) {
    const existing = imageMap[product.id];
    if (typeof existing === "string" && existing.startsWith("https://res.cloudinary.com/")) {
      skipped += 1;
      continue;
    }

    const assetPath = findLocalAsset(product);
    if (!assetPath) {
      console.warn(`Missing local image for ${product.id} (${product.categoryId}/${product.slug})`);
      continue;
    }

    const secureUrl = await uploadToCloudinary(
      cloudName,
      uploadPreset,
      assetPath,
      `${product.categoryId}-${product.slug}`,
    );
    imageMap[product.id] = secureUrl;
    uploaded.push({ id: product.id, categoryId: product.categoryId, slug: product.slug, imageUrl: secureUrl });
    console.log(`Uploaded ${product.id} -> ${secureUrl}`);
  }

  fs.writeFileSync(mapPath, `${JSON.stringify(imageMap, null, 2)}\n`, "utf8");
  const dbRows = await syncDatabase(uploaded);
  console.log(`Done: ${uploaded.length} uploaded to ${CLOUDINARY_FOLDER}, ${skipped} already on Cloudinary, ${dbRows} DB rows updated.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
