/* Build a complete, fast local image map for every official menu product. */
const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");

const root = path.resolve(__dirname, "..");
const menu = JSON.parse(fs.readFileSync(path.join(root, "src/data/official-menu.json"), "utf8"));
const sourceRoot = path.join(root, "public/images");
const outputRoot = path.join(sourceRoot, "menu-optimized");
const outputMap = {};

function publicToFile(publicPath) {
  return path.join(root, "public", publicPath.replace(/^\//, "").replaceAll("/", path.sep));
}

function candidates(product) {
  const original = product.imagePath;
  const originalFile = publicToFile(original);
  const ext = path.extname(original);
  const stem = path.basename(original, ext);
  const category = product.categoryId;
  return [
    originalFile,
    path.join(sourceRoot, "menu-products", category, `${stem}.jpg`),
    path.join(sourceRoot, "menu-products", category, `${stem}.png`),
    path.join(sourceRoot, "menu-products", category, `${stem}.webp`),
  ];
}

async function main() {
  fs.mkdirSync(outputRoot, { recursive: true });
  const mapPath = path.join(root, "src/data/generated-product-images.json");
  const existingMap = fs.existsSync(mapPath) ? JSON.parse(fs.readFileSync(mapPath, "utf8")) : {};
  let optimized = 0;
  let fallback = 0;
  let preservedCloudinary = 0;

  for (const product of menu.products) {
    const existingUrl = existingMap[product.id];
    if (typeof existingUrl === "string" && existingUrl.startsWith("https://res.cloudinary.com/")) {
      outputMap[product.id] = existingUrl;
      preservedCloudinary += 1;
      continue;
    }

    const source = candidates(product).find((file) => fs.existsSync(file));
    if (!source) {
      const categoryArtwork = `/images/menu-generated/${product.categoryId}.webp`;
      const categoryArtworkFile = publicToFile(categoryArtwork);
      if (fs.existsSync(categoryArtworkFile)) {
        outputMap[product.id] = categoryArtwork;
        fallback += 1;
      }
      continue;
    }

    const stem = path.basename(source, path.extname(source));
    const destination = path.join(outputRoot, product.categoryId, `${stem}.webp`);
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    await sharp(source)
      .resize({ width: 900, height: 900, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 78, effort: 4 })
      .toFile(destination);
    outputMap[product.id] = `/images/menu-optimized/${product.categoryId}/${stem}.webp`;
    optimized += 1;
  }

  fs.writeFileSync(
    path.join(root, "src/data/generated-product-images.json"),
    `${JSON.stringify(outputMap, null, 2)}\n`,
    "utf8",
  );
  console.log(`Optimized ${optimized} individual menu images; ${preservedCloudinary} Cloudinary URLs preserved; ${fallback} products use distinct category artwork.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
