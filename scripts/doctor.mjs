import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const packageJson = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const checks = [
  ["package-lock.json", existsSync(join(root, "package-lock.json"))],
  ["node_modules", existsSync(join(root, "node_modules"))],
  ["production BUILD_ID", existsSync(join(root, ".next-prod", "BUILD_ID"))],
  ["development build directory is isolated", process.env.NEXT_DIST_DIR !== ".next"],
  ["build lock is clear", !existsSync(join(root, ".cakeroven-build.lock"))],
];
console.log(`Cake Roven doctor · Next ${packageJson.dependencies.next} · Node ${process.version}`);
let failed = false;
for (const [label, passed] of checks) {
  console.log(`${passed ? "PASS" : "FAIL"}  ${label}`);
  if (!passed) failed = true;
}
if (failed) process.exitCode = 1;
