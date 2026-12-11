import { existsSync, openSync, closeSync, unlinkSync } from "node:fs";
import { spawn } from "node:child_process";
import { join } from "node:path";

const mode = process.argv[2];
const root = process.cwd();
const isWindows = process.platform === "win32";
const nextBin = join(root, "node_modules", ".bin", isWindows ? "next.cmd" : "next");
const config = {
  dev: { distDir: ".next-dev", args: ["dev"] },
  // Keep production output in Next's conventional `.next` directory so managed
  // hosts such as Hostinger can discover the standalone server automatically.
  // Development remains isolated in `.next-dev` so it can run alongside builds.
  build: { distDir: ".next", args: ["build"] },
  start: { distDir: ".next", args: ["start"] },
}[mode];

if (!config) {
  console.error("Usage: node scripts/lifecycle.mjs <dev|build|start>");
  process.exit(2);
}

const lockPath = join(root, ".cakeroven-build.lock");
let lockFd;
if (mode === "build") {
  try {
    lockFd = openSync(lockPath, "wx");
  } catch {
    console.error(`A Cake Roven build is already running or the lock is stale: ${lockPath}`);
    console.error("Inspect the process first; do not delete active build artifacts.");
    process.exit(1);
  }
}

const cleanup = () => {
  if (lockFd !== undefined) {
    closeSync(lockFd);
    lockFd = undefined;
    try { unlinkSync(lockPath); } catch { /* process may already have removed it */ }
  }
};
let child;
try {
  child = spawn(nextBin, config.args, {
    cwd: root,
    env: { ...process.env, NEXT_DIST_DIR: config.distDir },
    stdio: "inherit",
    shell: isWindows,
  });
} catch (error) {
  cleanup();
  throw error;
}
process.on("exit", cleanup);
process.on("SIGINT", () => { child.kill("SIGINT"); });
process.on("SIGTERM", () => { child.kill("SIGTERM"); });
child.on("exit", (code, signal) => {
  cleanup();
  process.exit(code ?? (signal ? 1 : 0));
});
