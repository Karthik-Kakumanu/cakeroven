const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const menu = require("../src/data/official-menu.json");
const legacyIds = require("../src/data/legacy-menu-id-map.json");

const ids = menu.products.map((item) => legacyIds[item.id] || item.id);
const categories = [...menu.categories.map((category) => category.id), "biryani"];
const configurationCount = menu.products.reduce(
  (count, item) => count + (item.variants?.length || 1), 0,
);
const noDuplicates = (values) => new Set(values).size === values.length;

assert.equal(menu.products.length, 236);
assert.equal(configurationCount, 281);
assert.equal(categories.length, 19);
assert.equal(noDuplicates(menu.products.map((item) => item.id)), true);
assert.equal(noDuplicates(ids), true);
assert.equal(menu.products.every((item) => categories.includes(item.categoryId)), true);
assert.equal(menu.categories.every((category) => menu.products.filter((item) => item.categoryId === category.id).length === category.itemCount), true);
assert.equal(menu.products.every((item) => item.imagePath.startsWith("/images/products/")), true);
assert.equal(fs.existsSync(path.join(__dirname, "../public/images/products/temporary-placeholder.svg")), true);
const soupImageNames = [
  "tomato-soup.webp", "sweet-corn-soup.webp", "sweet-corn-soup-non-veg.webp",
  "manchow-soup.webp", "manchow-soup-non-veg.webp", "broccoli-soup.webp",
  "broccoli-soup-non-veg.webp", "hot-sour-soup.webp", "hot-sour-soup-non-veg.webp",
];
for (const name of soupImageNames) {
  const file = path.join(__dirname, "../public/images/products/soups", name);
  assert.equal(fs.existsSync(file), true, `Missing soup image: ${name}`);
  const header = fs.readFileSync(file).subarray(0, 12);
  assert.equal(header.toString("ascii", 0, 4), "RIFF", `Invalid WebP RIFF header: ${name}`);
  assert.equal(header.toString("ascii", 8, 12), "WEBP", `Invalid WebP signature: ${name}`);
}
for (const slug of ["tomato-soup", "sweet-corn-soup", "manchow-soup", "broccoli-soup", "hot-sour-soup"]) {
  const soup = menu.products.find((item) => item.slug === slug);
  assert.equal(soup.imageStatus, "ai_generated_pending_client_approval");
  assert.equal(fs.existsSync(path.join(__dirname, "..", "public", soup.imagePath.slice(1))), true);
  for (const variant of soup.variants || []) {
    assert.equal(fs.existsSync(path.join(__dirname, "..", "public", variant.imagePath.slice(1))), true);
  }
}

const pizza = menu.products.filter((item) => item.categoryId === "pizza");
assert.equal(pizza.length, 19);
assert.equal(pizza.every((item) => item.variants?.map((variant) => variant.label).join(",") === "Small,Medium,Large"), true);
const chicken = menu.products.find((item) => item.categoryId === "fried-chicken");
assert.deepEqual(chicken.variants.map((variant) => variant.price), [209, 429, 649, 899]);
const soupVariants = menu.products.filter((item) => item.categoryId === "soups" && item.variants);
assert.equal(soupVariants.length, 4);
assert.equal(soupVariants.every((item) => item.variants.some((variant) => variant.dietary === "veg") && item.variants.some((variant) => variant.dietary === "non-veg")), true);
assert.equal(menu.enquiryOnly.find((item) => item.id === "biryani").minimumGuests, 30);
assert.equal(menu.enquiryOnly.find((item) => item.id === "custom-cakes").price, null);

const tsSource = fs.readFileSync(path.join(__dirname, "../src/lib/menu-pricing.ts"), "utf8");
const jsSource = ts.transpileModule(tsSource, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const pricingModule = { exports: {} };
new Function("module", "exports", jsSource)(pricingModule, pricingModule.exports);
const price = pricingModule.exports.getMenuUnitPrice;
for (const product of menu.products) {
  for (const variant of product.variants || []) {
    assert.equal(price(product.price, { price: variant.price, priceIsAbsolute: true }), variant.price);
  }
}
assert.equal(price(249, { price: 379, priceIsAbsolute: true }), 379);
assert.equal(price(169, { price: 199, priceIsAbsolute: true }, [{ price: 49 }]), 248);
assert.equal(price(250, { price: 0 }, [{ price: 35 }]), 285);

const tiers = menu.offers.tiers;
const bestDiscount = (subtotal) => tiers.filter((tier) => subtotal >= tier.minimumSubtotal).sort((a, b) => b.discount - a.discount)[0]?.discount || 0;
assert.deepEqual([bestDiscount(398), bestDiscount(399), bestDiscount(999), bestDiscount(1000)], [0, 50, 50, 125]);
const deliveryFee = (subtotal) => subtotal === 0 ? 0 : subtotal >= menu.offers.freeDeliveryMinimumSubtotal ? 0 : menu.offers.deliveryBelowThreshold;
assert.deepEqual([deliveryFee(0), deliveryFee(499), deliveryFee(500)], [0, 100, 0]);
const search = (query) => menu.products.filter((item) => item.name.toLowerCase().includes(query.toLowerCase()));
assert.equal(search("tomato soup").some((item) => item.name === "Tomato Soup"), true);
assert.equal(search("chicken noodles").some((item) => item.categoryId === "noodles"), true);

console.log(`PASS: ${menu.products.length} products, ${configurationCount} configurations, ${categories.length} category destinations; variants, price math, offers, search, enquiry routing and image placeholder verified.`);
