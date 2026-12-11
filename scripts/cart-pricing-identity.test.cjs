const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

function loadTypeScriptModule(relativePath) {
  const source = fs.readFileSync(path.join(__dirname, "..", relativePath), "utf8");
  const javascript = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const loaded = { exports: {} };
  new Function("module", "exports", javascript)(loaded, loaded.exports);
  return loaded.exports;
}

const { getMenuUnitPricePaise, getCartLineTotalPaise } = loadTypeScriptModule("src/lib/menu-pricing.ts");
const { buildCartItemIdentity } = loadTypeScriptModule("src/lib/cart-identity.ts");
const mediumAbsolute = { id: "medium", name: "Medium", price: 299, priceIsAbsolute: true };
const mediumSurcharge = { id: "medium", name: "Medium", price: 100 };
const cheese = { id: "cheese", name: "Cheese", price: 25 };
const paneer = { id: "paneer", name: "Paneer", price: 40 };

assert.equal(getMenuUnitPricePaise(199, mediumAbsolute), 29900, "absolute variant prices replace the base price");
assert.equal(getMenuUnitPricePaise(199, mediumSurcharge), 29900, "surcharge variants add to the base price");
assert.equal(getMenuUnitPricePaise(199, undefined, [cheese, paneer]), 26400, "selected extras add exactly once");
assert.equal(getCartLineTotalPaise(14900, 3), 44700, "line totals use integer paise");
assert.throws(() => getMenuUnitPricePaise(-1), RangeError, "negative menu prices are rejected");
assert.throws(() => getMenuUnitPricePaise(Number.NaN), RangeError, "non-finite menu prices are rejected");
assert.throws(() => getCartLineTotalPaise(100, 0), RangeError, "invalid cart quantities are rejected");

const standard = buildCartItemIdentity("pizza", mediumAbsolute, [{ groupId: "toppings", groupName: "Toppings", selectedOptions: [cheese, paneer] }], "  less spicy  ");
const sameSelectionDifferentOrder = buildCartItemIdentity("pizza", mediumAbsolute, [{ groupId: "toppings", groupName: "Toppings", selectedOptions: [paneer, cheese] }], "less spicy");
assert.equal(standard, sameSelectionDifferentOrder, "unordered selections and outer note whitespace normalize consistently");
assert.notEqual(standard, buildCartItemIdentity("pizza", { ...mediumAbsolute, id: "large" }, [{ groupId: "toppings", groupName: "Toppings", selectedOptions: [cheese, paneer] }], "less spicy"), "different variants remain separate cart configurations");
assert.notEqual(standard, buildCartItemIdentity("pizza", mediumAbsolute, [{ groupId: "toppings", groupName: "Toppings", selectedOptions: [cheese] }], "less spicy"), "different extras remain separate cart configurations");
assert.notEqual(standard, buildCartItemIdentity("pizza", mediumAbsolute, [{ groupId: "toppings", groupName: "Toppings", selectedOptions: [cheese, paneer] }], "extra spicy"), "different instructions remain separate configurations");
assert.notEqual(standard, buildCartItemIdentity("burger", mediumAbsolute, [{ groupId: "toppings", groupName: "Toppings", selectedOptions: [cheese, paneer] }], "less spicy"), "different products remain separate cart configurations");

console.log("Cart pricing and configuration identity checks passed (12 assertions).");
