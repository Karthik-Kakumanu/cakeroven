const baseUrl = process.env.VERIFY_URL || "http://127.0.0.1:3000";
const route = process.env.VERIFY_ROUTE || "/";
const pageResponse = await fetch(new URL(route, baseUrl));
if (!pageResponse.ok) throw new Error(`Page ${route} returned ${pageResponse.status}`);
const html = await pageResponse.text();
const resources = [...html.matchAll(/<(?:script|link)\b[^>]+(?:src|href)=["']([^"']+)["'][^>]*>/gi)]
  .map((match) => match[1])
  .filter((value) => value.startsWith("/_next/") || value.startsWith("/fonts/") || value.endsWith(".css"));
const failures = [];
for (const resource of [...new Set(resources)]) {
  const resourceUrl = new URL(resource, baseUrl);
  const response = await fetch(resourceUrl);
  const body = await response.text();
  const contentType = response.headers.get("content-type") || "";
  const expectedCss = resourceUrl.pathname.endsWith(".css");
  const validType = expectedCss ? contentType.includes("text/css") : contentType.includes("javascript") || contentType.includes("application/octet-stream");
  if (!response.ok || !validType || body.trimStart().startsWith("<!DOCTYPE html>")) {
    failures.push(`${response.status} ${resource} (${contentType || "no content-type"})`);
  }
}
if (failures.length) {
  console.error("Static asset verification failed:");
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}
console.log(`Static asset verification passed: ${resources.length} generated resources checked from ${route}.`);
