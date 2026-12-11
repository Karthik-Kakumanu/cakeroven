import { NextResponse } from "next/server";
import { CATEGORIES, MENU_ITEMS } from "@/data/cake-roven-menu";
import { getDbPool } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-server";

export const dynamic = "force-dynamic";

/** Import the approved website catalog into the production MySQL database. */
export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;

  try {
    const pool = getDbPool();
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      for (let sortOrder = 0; sortOrder < CATEGORIES.length; sortOrder += 1) {
        const category = CATEGORIES[sortOrder];
        await connection.query(
          `INSERT INTO categories (id, name, description, icon, sort_order, is_active)
           VALUES (?, ?, ?, ?, ?, TRUE)
           ON DUPLICATE KEY UPDATE name = VALUES(name), icon = VALUES(icon), sort_order = VALUES(sort_order), is_active = TRUE`,
          [category.id, category.name, category.description || "", category.icon, sortOrder],
        );
      }

      for (const item of MENU_ITEMS) {
        await connection.query(
          `INSERT INTO menu_items
            (id, category_id, name, slug, description, price_paise, original_price_paise, dietary, image_url,
             rating, review_count, prep_time_minutes, calories, is_bestseller, is_recommended, is_new, is_spicy, is_available)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, TRUE)
           ON DUPLICATE KEY UPDATE
             category_id = VALUES(category_id), name = VALUES(name), slug = VALUES(slug), description = VALUES(description),
             price_paise = VALUES(price_paise), original_price_paise = VALUES(original_price_paise), dietary = VALUES(dietary),
             image_url = VALUES(image_url), rating = VALUES(rating), review_count = VALUES(review_count),
             prep_time_minutes = VALUES(prep_time_minutes), calories = VALUES(calories), is_available = TRUE`,
          [
            item.id,
            item.categoryId,
            item.name,
            item.slug,
            item.description || "",
            Math.round(item.price * 100),
            item.originalPrice == null ? null : Math.round(item.originalPrice * 100),
            item.dietary,
            item.image,
            item.rating ?? null,
            item.reviewCount ?? 0,
            item.prepTimeMinutes ?? null,
            item.calories ?? null,
            item.isBestseller === true,
            item.isRecommended === true,
            item.isNew === true,
            item.isSpicy === true,
          ],
        );
      }

      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }

    return NextResponse.json({ categories: CATEGORIES.length, products: MENU_ITEMS.length });
  } catch (error) {
    console.error("Admin menu seed failed", error);
    return NextResponse.json({ message: "Unable to import the catalog into MySQL." }, { status: 500 });
  }
}
