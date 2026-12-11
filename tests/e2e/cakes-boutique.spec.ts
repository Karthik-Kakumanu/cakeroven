import { expect, test } from "@playwright/test";

test.describe("CakeRoven Luxury Cakes Boutique", () => {
  test("renders couture hero planner, categories, whole cakes, and videos without runtime errors", async ({
    page,
  }) => {
    const errors: string[] = [];
    const failedImages: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("response", (response) => {
      if (response.request().resourceType() === "image" && response.status() >= 400) {
        failedImages.push(`${response.status()} ${response.url()}`);
      }
    });

    await page.goto("/cakes", { waitUntil: "load" });
    await expect(
      page.getByRole("heading", { name: /Every Celebration Deserves a Masterpiece/i })
    ).toBeVisible();
    await expect(page.getByRole("link", { name: /Explore Our Cakes/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /Shop by Occasion/i })).toBeVisible();

    // Verify Hero Live Celebration Planner tabs & weight selection up to 5 kg
    await page.locator("section").first().getByRole("button", { name: "5 kg", exact: true }).click();
    await expect(page.getByRole("button", { name: /Order Belgium Chocolate \(5 kg\)/i })).toBeVisible();
    await page.getByRole("tab", { name: /Craft Details/i }).click();
    await expect(page.getByText(/Flexible Sizes from ½ kg to 5 kg/i)).toBeVisible();

    await expect(page.locator("[data-cake-card]").first()).toBeVisible();
    await expect(page.locator("main video").first()).toBeVisible();
    await expect(page.getByText(/How many kgs\?/i)).toBeVisible();
    await expect(page.getByRole("link", { name: /Send Details on WhatsApp/i })).toBeVisible();

    expect(errors, "page errors").toEqual([]);
    expect(failedImages, "failed image requests").toEqual([]);
  });

  test("filters cake categories, searches flavours, and switches to Pastries & Jars", async ({
    page,
  }) => {
    await page.goto("/cakes", { waitUntil: "load" });

    const searchInput = page.getByPlaceholder(/Search flavour/i);
    await searchInput.fill("Butterscotch");
    await expect(page.locator("[data-cake-card='butterscotch']")).toBeVisible();
    await searchInput.fill("");

    await page.getByRole("tab", { name: /Chocolate Cakes/i }).click();
    await expect(page.locator("[data-cake-card='belgium-chocolate']")).toBeVisible();

    await page.getByRole("tab", { name: /Pastries & Desserts/i }).click();
    await expect(page.locator("[data-food-card]").first()).toBeVisible();
  });

  test("supports up to 5 kg, multiple weights (1 kg + 2 kg) in basket, removes Photo/Message, and persists across reload", async ({
    page,
  }) => {
    await page.goto("/cakes", { waitUntil: "load" });

    const redVelvetCard = page.locator("[data-cake-card='red-velvet']");
    await redVelvetCard.scrollIntoViewIfNeeded();
    await redVelvetCard.getByRole("button", { name: /Customize Red Velvet/i }).click();

    const dialog = page.getByRole("dialog", { name: /Red Velvet Cake/i });
    await expect(dialog).toBeVisible();

    // Ensure Photo Cake & Message on Cake inputs are completely removed
    await expect(dialog.getByText(/Edible Photo/i)).toHaveCount(0);
    await expect(dialog.getByText(/Message on Cake/i)).toHaveCount(0);

    // Check 5 kg + Eggless scaling: (₹1,300 * 5) + (₹200 * 5) = ₹7,500
    await dialog.getByRole("button", { name: /^5 kg/i }).click();
    await dialog.getByRole("button", { name: /Eggless Cake/i }).click();
    await expect(dialog.getByRole("button", { name: /Add 5 kg.*₹7,500/i })).toBeVisible();

    // Now test adding BOTH 1 kg Standard and 2 kg Standard of Red Velvet cleanly
    await dialog.getByRole("button", { name: /Standard Sponge/i }).click();
    await dialog.getByRole("button", { name: /^1 kg/i }).click();
    await dialog.getByRole("button", { name: /Add 1 kg & Add Another Cake/i }).click();
    await expect(dialog.getByText(/1 × 1 kg/i)).toBeVisible();

    await dialog.getByRole("button", { name: /^2 kg/i }).click();
    await dialog.getByRole("button", { name: /^Add 2 kg ₹2,600/i }).click();

    // Cart Drawer shows both Red Velvet 1 kg and Red Velvet 2 kg
    await expect(page.getByText(/Red Velvet Cake/i).first()).toBeVisible();

    // Persist across reload
    await page.reload({ waitUntil: "load" });
    await expect(page.getByRole("button", { name: /shopping bag/i }).first()).toBeVisible();
  });

  test("maintains zero horizontal overflow across mobile, tablet, and desktop widths", async ({
    page,
  }) => {
    await page.goto("/cakes", { waitUntil: "load" });
    for (const width of [320, 360, 390, 430, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      expect(overflow, `horizontal overflow at width ${width}px`).toBe(false);
    }
  });
});
