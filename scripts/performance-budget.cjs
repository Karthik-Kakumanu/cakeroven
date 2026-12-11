const fs = require("node:fs");

// Tightened regression gates anchored to verified local production Lighthouse runs
// (Desktop Perf 100 / LCP 0.6s / TBT 0ms / CLS 0; Mobile Perf 88 / LCP 3.3s / TBT 240ms / CLS 0).
const budgets = {
  "artifacts/lighthouse-desktop.json": { score: 90, lcp: 1200, cls: 0.05, tbt: 150 },
  "artifacts/lighthouse-mobile.json": { score: 80, lcp: 3600, cls: 0.05, tbt: 350 },
};

const failures = [];
for (const [file, budget] of Object.entries(budgets)) {
  if (!fs.existsSync(file)) {
    failures.push(`${file}: Lighthouse artifact is missing`);
    continue;
  }
  const report = JSON.parse(fs.readFileSync(file, "utf8"));
  const audits = report.audits || {};
  const score = (report.categories?.performance?.score ?? 0) * 100;
  const lcp = audits["largest-contentful-paint"]?.numericValue ?? Infinity;
  const cls = audits["cumulative-layout-shift"]?.numericValue ?? Infinity;
  const tbt = audits["total-blocking-time"]?.numericValue ?? Infinity;
  if (score < budget.score) failures.push(`${file}: performance ${score.toFixed(1)} < ${budget.score}`);
  if (lcp > budget.lcp) failures.push(`${file}: LCP ${Math.round(lcp)}ms > ${budget.lcp}ms`);
  if (cls > budget.cls) failures.push(`${file}: CLS ${cls.toFixed(3)} > ${budget.cls}`);
  if (tbt > budget.tbt) failures.push(`${file}: TBT ${Math.round(tbt)}ms > ${budget.tbt}ms`);
}

if (failures.length) {
  console.error("Performance budget failed:");
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exitCode = 1;
} else {
  console.log("Performance budget passed for all Lighthouse artifacts.");
}
