import cluster from "node:cluster";
import { availableParallelism } from "node:os";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { createServer } from "node:http";
import next from "next";

const port = Number(process.env.PORT || 3000);
const hostname = process.env.HOST || "0.0.0.0";
const workers = Math.max(1, Number(process.env.WEB_CONCURRENCY || Math.min(8, availableParallelism())));
const distDir = process.env.NEXT_DIST_DIR || ".next-prod";

if (cluster.isPrimary && !existsSync(join(process.cwd(), distDir, "BUILD_ID"))) {
  console.error(`No production build found in ${distDir}. Run npm run build before npm run start.`);
  process.exit(1);
}

if (cluster.isPrimary && workers > 1) {
  console.log(`Cake Roven production cluster: ${workers} workers on port ${port}`);
  for (let index = 0; index < workers; index += 1) cluster.fork();
  cluster.on("exit", (worker) => {
    console.error(`Worker ${worker.process.pid} exited; replacing it.`);
    cluster.fork();
  });
} else {
  const app = next({ dev: false, hostname, port });
  const handler = app.getRequestHandler();
  await app.prepare();
  createServer((request, response) => handler(request, response)).listen(port, hostname, () => {
    console.log(`Worker ${process.pid} ready at http://127.0.0.1:${port}`);
  });
}
