import { expect, test } from "@playwright/test";

test.use({ serviceWorkers: "block" });

test("account order history shows order IDs, items, and bill totals", async ({ page }) => {
  await page.route("**/api/auth/session", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        authenticated: true,
        customer: { name: "Test Customer", phone: "+919999999999", email: "test@example.com" },
        card: null,
        addresses: [],
        favoriteItemIds: [],
      }),
    }),
  );
  await page.route("**/api/loyalty/login", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        card: { name: "Test Customer", phone: "+919999999999", memberCode: "TEST-1", currentStamps: 0, totalRewards: 0 },
      }),
    }),
  );
  await page.route("**/api/customer/orders", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        orders: [{
          id: "account-order-id-1234",
          order_number: "CR-ACCOUNT-1234",
          created_at: "2026-12-19T10:00:00.000Z",
          status: "delivered",
          order_type: "delivery",
          payment_method: "cash_on_delivery",
          subtotal_paise: 100000,
          delivery_fee_paise: 5000,
          packaging_fee_paise: 1000,
          tax_paise: 5000,
          discount_paise: 10000,
          delivery_tip_paise: 0,
          total_paise: 101000,
          items: [{
            id: "account-item-1",
            name: "Dark Chocolate Cake",
            quantity: 2,
            itemTotalPaise: 100000,
            selectedSize: { name: "1 kg" },
            selectedCustomizations: [{ selectedOptions: [{ name: "Strawberries" }] }],
            specialInstructions: "Happy Birthday",
          }],
        }],
      }),
    }),
  );
  await page.addInitScript(() => {
    window.localStorage.setItem("cakeroven-user-storage", JSON.stringify({
      state: {
        isAuthenticated: true,
        profile: {
          name: "Test Customer",
          phone: "+919999999999",
          email: "test@example.com",
          dob: "",
          avatar: "",
          isVipMember: false,
          vipExpiryDate: "",
          walletBalance: 0,
        },
        savedAddresses: [],
        selectedAddressId: "",
        favoriteItemIds: [],
        isPureVegOnly: false,
      },
      version: 7,
    }));
  });

  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/profile", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
  const orderHistoryTab = page.getByRole("button", { name: /Order History/ });
  await orderHistoryTab.click();
  await expect(orderHistoryTab).toHaveAttribute("aria-pressed", "true");

  await expect(page.getByText("Order ID: account-order-id-1234")).toBeVisible();
  await expect(page.getByText("2 × Dark Chocolate Cake")).toBeVisible();
  await expect(page.getByText("1 kg · Strawberries")).toBeVisible();
  await expect(page.getByText("Happy Birthday")).toBeVisible();
  await expect(page.getByText("Total paid")).toBeVisible();
  await expect(page.getByText("CR-ACCOUNT-1234")).toBeVisible();

  const metrics = await page.evaluate(() => ({
    viewportWidth: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth,
  }));
  expect(metrics.documentWidth).toBeLessThanOrEqual(metrics.viewportWidth + 1);
});
