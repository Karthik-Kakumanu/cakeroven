import { existsSync, rmSync } from "node:fs";
import { join } from "node:path";

const target = process.argv[2] === "--dev" ? ".next-dev" : null;
if (!target) {
  console.log("No files were removed. Use `npm.cmd run clean -- --dev` after confirming no dev server is running.");
  process.exit(0);
}
if (existsSync(join(process.cwd(), ".cakeroven-build.lock"))) {
  console.error("Refusing cleanup while a build lock exists.");
  process.exit(1);
}
rmSync(join(process.cwd(), target), { recursive: true, force: true });
console.log(`Removed only ${target}.`);
