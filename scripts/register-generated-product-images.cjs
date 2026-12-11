const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const [manifestBase64] = process.argv.slice(2);
if (!manifestBase64) throw new Error("Pass a base64 JSON manifest as the first argument.");
const decodedArgument = manifestBase64.startsWith("[") || manifestBase64.startsWith("{")
  ? manifestBase64
  : Buffer.from(manifestBase64, "base64").toString("utf8");
const parsedManifest = JSON.parse(decodedArgument);
const manifest = Array.isArray(parsedManifest) ? parsedManifest : [parsedManifest];
const mapPath = path.join(root, "src/data/generated-product-images.json");
const officialData = JSON.parse(fs.readFileSync(path.join(root, "src/data/official-menu.json"), "utf8"));
const officialProducts = officialData.products ?? officialData;
const officialIds = new Set(officialProducts.map((product) => product.id));
const imageMap = JSON.parse(fs.readFileSync(mapPath, "utf8"));
const occupiedPaths = new Set(Object.values(imageMap));

for (const item of manifest) {
  if (!officialIds.has(item.id)) throw new Error(`Unknown menu product id: ${item.id}`);
  if (!/^[a-z0-9-]+$/.test(item.category) || !/^[a-z0-9-]+$/.test(item.slug)) throw new Error(`Unsafe asset path for ${item.id}`);
  const publicPath = `/images/menu-products/${item.category}/${item.slug}.jpg`;
  const diskPath = path.join(root, "public", publicPath.slice(1));
  if (!fs.existsSync(diskPath)) throw new Error(`Missing generated asset: ${diskPath}`);
  if (imageMap[item.id] && imageMap[item.id] !== publicPath) throw new Error(`Product already has another registered image: ${item.id}`);
  if (occupiedPaths.has(publicPath) && imageMap[item.id] !== publicPath) throw new Error(`Duplicate image path: ${publicPath}`);
  imageMap[item.id] = publicPath;
  occupiedPaths.add(publicPath);
}

fs.writeFileSync(mapPath, `${JSON.stringify(imageMap, null, 2)}\n`, "utf8");
console.log(`Registered ${manifest.length} unique product image${manifest.length === 1 ? "" : "s"}.`);
