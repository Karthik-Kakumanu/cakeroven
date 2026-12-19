import { expect, test } from "@playwright/test";

test.use({ serviceWorkers: "block" });

const ORDER = {
  id: "mobile-order-1",
  order_number: "CR-MOBILE-123456",
  created_at: "2026-12-19T10:00:00.000Z",
  status: "out-for-delivery",
  order_type: "delivery",
  customer_name: "Mobile Test Customer",
  customer_phone: "+919999999999",
  customer_email: "test@example.com",
  delivery_address: JSON.stringify({
    flat: "Apartment 12B",
    street: "Long residential street name",
    city: "Guntur",
    latitude: 16.3,
    longitude: 80.4,
  }),
  items: JSON.stringify([
    {
      id: "item-1",
      menuItemId: "unknown-mobile-item",
      name: "A very long celebration cake name to check wrapping on narrow phones",
      unitPricePaise: 120000,
      quantity: 2,
      itemTotalPaise: 240000,
    },
  ]),
  subtotal_paise: 240000,
  delivery_fee_paise: 0,
  packaging_fee_paise: 0,
  tax_paise: 0,
  discount_paise: 0,
  delivery_tip_paise: 0,
  total_paise: 240000,
  special_instructions: "",
  payment_method: "cash_on_delivery",
  estimated_delivery_time: "",
  rejection_reason: "",
};

test("order tracking stays usable across mobile and desktop widths", async ({ page }) => {
  test.setTimeout(60_000);
  await page.route("**/api/auth/session", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        authenticated: true,
        customer: { name: ORDER.customer_name, phone: ORDER.customer_phone, email: ORDER.customer_email },
        card: null,
        addresses: [],
        favoriteItemIds: [],
      }),
    }),
  );
  await page.route("**/api/customer/orders", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ orders: [ORDER] }),
    }),
  );
  await page.route("**/api/orders?*", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ orders: [] }) }),
  );

  await page.goto("/orders", { waitUntil: "domcontentloaded" });
  await expect(page.getByText("Items ordered (1)")).toBeVisible();
  await expect(page.getByRole("button", { name: /Track order/ })).toBeVisible();

  for (const width of [320, 360, 390, 430, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    const metrics = await page.evaluate(() => {
      const controls = Array.from(document.querySelectorAll("main button, main a"))
        .filter((element) => {
          const rect = element.getBoundingClientRect();
          return rect.width > 0 && rect.height > 0;
        })
        .map((element) => element.getBoundingClientRect().height);
      return {
        viewportWidth: window.innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        smallestControlHeight: Math.min(...controls),
      };
    });

    expect(metrics.documentWidth, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(metrics.viewportWidth + 1);
    expect(metrics.smallestControlHeight, `small touch target at ${width}px`).toBeGreaterThanOrEqual(44);
  }
});
