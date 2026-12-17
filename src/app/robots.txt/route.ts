export function GET() {
  return new Response("User-agent: *\nAllow: /\nContent-Signal: search=yes, ai-train=no\nSitemap: https://www.cakeroven.com/sitemap.xml\nHost: https://www.cakeroven.com\n", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
