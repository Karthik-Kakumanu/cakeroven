const autocannon = require("autocannon");

const url = process.env.LOAD_URL || "http://127.0.0.1:3000/menu";
const duration = Number(process.env.LOAD_DURATION || 10);
const levels = (process.env.LOAD_LEVELS || "50,100,250,500").split(",").map(Number);

async function run(connections) {
  return new Promise((resolve, reject) => {
    const instance = autocannon({ url, connections, duration, pipelining: 1, headers: { accept: "text/html" } });
    instance.on("done", (result) => resolve({ connections, requests: result.requests.total, throughput: result.throughput.average, errors: result.errors, timeouts: result.timeouts, p50: result.latency.p50, p99: result.latency.p99 }));
    instance.on("error", reject);
  });
}

(async () => {
  console.log(JSON.stringify({ url, duration, levels }));
  for (const level of levels) console.log(JSON.stringify(await run(level)));
})().catch((error) => { console.error(error); process.exitCode = 1; });
