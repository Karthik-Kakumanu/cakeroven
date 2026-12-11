const assert = require("node:assert/strict");
const fs = require("node:fs");
const Module = require("node:module");
const path = require("node:path");
const ts = require("typescript");

const sourcePath = path.resolve(__dirname, "../src/lib/order-pricing.ts");
const source = fs.readFileSync(sourcePath, "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const pricingModule = new Module(sourcePath, module);
pricingModule._compile(compiled, sourcePath);
const { subtotalToPaise, couponDiscountPaise, deliveryChargePaise, totalBeforeUnconfirmedTaxPaise } = pricingModule.exports;
const coveragePath = path.resolve(__dirname, "../src/lib/delivery-coverage.ts");
const coverageSource = fs.readFileSync(coveragePath, "utf8");
const coverageCompiled = ts.transpileModule(coverageSource, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const coverageModule = new Module(coveragePath, module);
coverageModule._compile(coverageCompiled, coveragePath);
const { isWithinDeliveryRadius } = coverageModule.exports;

const roven50 = { code: "ROVEN50", discountType: "flat", discountValue: 50, minOrderValue: 399, maxOrderValue: 999 };
const roven125 = { code: "ROVEN125", discountType: "flat", discountValue: 125, minOrderValue: 999.01 };
const cases = [
  [398, null, 0, 100, 498], [399, roven50, 50, 100, 449], [499, roven50, 50, 100, 549],
  [500, roven50, 50, 0, 450], [799, roven50, 50, 0, 749], [999, roven50, 50, 0, 949],
  [999.01, roven125, 125, 0, 874.01], [1000, roven125, 125, 0, 875], [1500, roven125, 125, 0, 1375],
];

for (const [subtotal, coupon, discount, delivery, total] of cases) {
  const subtotalPaise = subtotalToPaise(subtotal);
  const discountPaise = coupon ? couponDiscountPaise(subtotalPaise, coupon) : 0;
  const deliveryPaise = deliveryChargePaise(subtotalPaise, "delivery");
  assert.equal(discountPaise, subtotalToPaise(discount), `${subtotal}: discount`);
  assert.equal(deliveryPaise, subtotalToPaise(delivery), `${subtotal}: delivery`);
  assert.equal(totalBeforeUnconfirmedTaxPaise(subtotalPaise, deliveryPaise, discountPaise), subtotalToPaise(total), `${subtotal}: total`);
}
assert.equal(couponDiscountPaise(subtotalToPaise(999), roven125), 0, "ROVEN125 excludes exactly ₹999");
assert.equal(couponDiscountPaise(subtotalToPaise(10000), roven125), 12500, "ROVEN125 has no upper subtotal cap");
assert.equal(deliveryChargePaise(0, "delivery"), 0, "empty cart has no delivery fee");
assert.equal(deliveryChargePaise(subtotalToPaise(500), "pickup"), 0, "pickup has no delivery fee");
assert.equal(isWithinDeliveryRadius(7, 7), true, "exactly 7 km is eligible");
assert.equal(isWithinDeliveryRadius(7.0001, 7), false, "greater than 7 km is ineligible");
console.log(`Pricing and delivery boundary checks passed (${cases.length * 3 + 6} assertions).`);
