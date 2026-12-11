/* Normalize cake photo orientation so mobile and desktop do not depend on EXIF. */
const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");

const root = path.resolve(__dirname, "..");
const dataPath = path.join(root, "src/data/cake-atelier-media.json");
const media = JSON.parse(fs.readFileSync(dataPath, "utf8"));

function localFile(publicPath) {
  return path.join(root, "public", publicPath.replace(/^\//, "").replaceAll("/", path.sep));
}

async function normalize(item, field, outputFolder, quality) {
  if (!item[field]) return;
  const source = localFile(item[field]);
  if (!fs.existsSync(source)) return;
  const filename = path.basename(item[field]);
  const output = path.join(root, "public/images/cake-atelier", outputFolder, filename);
  fs.mkdirSync(path.dirname(output), { recursive: true });
  const metadata = await sharp(source).rotate().webp({ quality }).toFile(output);
  item[field] = `/images/cake-atelier/${outputFolder}/${filename}`;
  return metadata;
}

async function main() {
  let count = 0;
  for (const item of media.items) {
    if (item.mediaType !== "photo") continue;
    const metadata = await normalize(item, "optimizedPath", "normalized", 84);
    await normalize(item, "thumbnailPath", "normalized-thumbnails", 76);
    if (metadata?.width && metadata?.height) {
      item.width = metadata.width;
      item.height = metadata.height;
    }
    if (metadata) count += 1;
  }
  fs.writeFileSync(dataPath, `${JSON.stringify(media, null, 2)}\n`, "utf8");
  console.log(`Normalized ${count} cake photos.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
