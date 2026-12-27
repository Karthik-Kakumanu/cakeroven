import { expect, test } from "@playwright/test";

const VIEWPORTS = [
  { name: "mobile-320", width: 320, height: 720 },
  { name: "mobile-360", width: 360, height: 800 },
  { name: "mobile-390", width: 390, height: 844 },
  { name: "mobile-430", width: 430, height: 932 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "laptop-1024", width: 1024, height: 768 },
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "desktop-1920", width: 1920, height: 1080 },
] as const;

const PUBLIC_ROUTES = [
  "/",
  "/menu",
  "/cakes",
  "/cart",
  "/checkout",
  "/rewards",
  "/our-story",
  "/party-hall",
  "/reviews",
  "/contact",
  "/login",
  "/profile",
  "/orders",
  "/search",
  "/explore-cafe",
];

test.describe("Cake Roven mobile-first responsive protection", () => {
  test("homepage renders hero headline, CTA, and hero image immediately across viewports", async ({ page }, testInfo) => {
    test.setTimeout(90_000);
    const activeViewports = testInfo.project.name === "mobile"
      ? VIEWPORTS.filter((viewport) => viewport.width >= 360 && viewport.width <= 430)
      : VIEWPORTS.filter((viewport) => viewport.width >= 768);

    for (const vp of activeViewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/", { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("heading", { level: 1, name: /Good Food/i })).toBeVisible();
      await expect(page.getByRole("link", { name: /Explore Our Menu/i }).first()).toBeVisible();
      await expect.poll(
        () =>
          page.evaluate(() => {
            const heroImg = document.querySelector("section img");
            return heroImg instanceof HTMLImageElement && heroImg.complete && heroImg.naturalWidth > 0;
          }),
        { message: `${vp.name} hero image loaded`, timeout: 8_000 },
      ).toBe(true);
    }
  });

  test("all public routes maintain zero horizontal overflow and safe mobile input sizing", async ({ page }, testInfo) => {
    test.setTimeout(300_000);
    const activeViewports = testInfo.project.name === "mobile"
      ? VIEWPORTS.filter((v) => v.width <= 430)
      : VIEWPORTS.filter((v) => v.width >= 768);

    for (const vp of activeViewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const route of PUBLIC_ROUTES) {
        await page.goto(route, { waitUntil: "domcontentloaded" });
        const check = await page.evaluate(() => {
          const overflow = document.documentElement.scrollWidth - window.innerWidth;
          const zoomedInputs = window.innerWidth < 768
            ? Array.from(document.querySelectorAll('input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), select, textarea'))
                .filter((el) => {
                  const r = el.getBoundingClientRect();
                  return r.height > 0 && parseFloat(getComputedStyle(el).fontSize) < 15.5;
                }).length
            : 0;
          return { overflow, zoomedInputs };
        });
        expect(check.overflow, `${vp.name} ${route} overflow`).toBeLessThanOrEqual(1);
        expect(check.zoomedInputs, `${vp.name} ${route} small mobile inputs`).toBe(0);
      }
    }
  });
});
