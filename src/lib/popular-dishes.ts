import type { Pool } from "mysql2/promise";
import { MENU_ITEMS } from "@/data/cake-roven-menu";
import { getDbPool } from "@/lib/db";
import { normalizeMenuImage } from "@/lib/menu-image-fallback";
import type { CategoryId, CustomizationGroup, MenuItem } from "@/types/cafe";

export const DEFAULT_POPULAR_DISH_SLUGS = [
  "crispy-fried-chicken",
  "cake-roven-special-pizza",
  "mixed-sauce-pasta",
  "chicken-fried-rice",
  "kasturi-chicken",
  "italian-veg",
  "apricot-delight",
  "coffee-tiramisu-jar",
  "brownie",
  "cheese-maggi",
] as const;

let tablesEnsured = false;

export async function ensurePopularDishesTables(pool: Pool): Promise<void> {
  if (tablesEnsured) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS home_popular_config (
      id TINYINT UNSIGNED PRIMARY KEY,
      is_configured BOOLEAN NOT NULL DEFAULT FALSE,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  await pool.query(`
    INSERT INTO home_popular_config (id, is_configured)
    VALUES (1, FALSE)
    ON DUPLICATE KEY UPDATE id = id
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS home_popular_dishes (
      menu_item_id VARCHAR(100) PRIMARY KEY,
      sort_order INT NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_home_popular_sort (sort_order, created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  tablesEnsured = true;
}

function getDefaultStaticPopularItems(): MenuItem[] {
  return DEFAULT_POPULAR_DISH_SLUGS
    .map((slug) => MENU_ITEMS.find((item) => item.slug === slug))
    .filter((item): item is MenuItem => Boolean(item));
}

function mapDbMenuItem(
  row: Record<string, unknown>,
  groupRows: Array<Record<string, unknown>>,
  optionRows: Array<Record<string, unknown>>,
): MenuItem {
  const normalized = normalizeMenuImage(row) as Record<string, unknown>;
  const itemId = String(normalized.id ?? row.id);
  const customizationGroups: CustomizationGroup[] = groupRows
    .filter((group) => String(group.menuItemId) === itemId)
    .map((group) => ({
      id: String(group.id),
      name: String(group.name),
      required: Boolean(group.required),
      minSelections: Number(group.minSelections || 0),
      maxSelections: group.maxSelections == null ? undefined : Number(group.maxSelections),
      priceMode: (group.priceMode === "absolute" ? "absolute" : "add-on") as "absolute" | "add-on",
      options: optionRows
        .filter((option) => String(option.groupId) === String(group.id))
        .map((option) => ({
          id: String(option.id),
          name: String(option.name),
          price: Number(option.pricePaise || 0) / 100,
          dietary: (option.dietary as MenuItem["dietary"]) || null,
        })),
    }));

  const fallbackStatic = MENU_ITEMS.find((m) => m.id === itemId || m.slug === String(normalized.slug ?? row.slug));

  return {
    id: itemId,
    name: String(normalized.name ?? row.name),
    slug: String(normalized.slug ?? row.slug),
    description: String(normalized.description ?? row.description ?? ""),
    price: Number(normalized.price_paise ?? row.price_paise ?? 0) / 100,
    categoryId: String(normalized.category_id ?? row.category_id) as CategoryId,
    dietary: ((normalized.dietary ?? row.dietary) as MenuItem["dietary"]) || null,
    image: String(normalized.image_url ?? row.image_url ?? "/images/products/temporary-placeholder.svg"),
    imageIsPlaceholder: Boolean(normalized.imageIsPlaceholder),
    rating: row.rating != null ? Number(row.rating) : fallbackStatic?.rating,
    reviewCount: Number(row.review_count || fallbackStatic?.reviewCount || 0),
    prepTimeMinutes: row.prep_time_minutes != null ? Number(row.prep_time_minutes) : fallbackStatic?.prepTimeMinutes,
    calories: row.calories != null ? Number(row.calories) : fallbackStatic?.calories,
    isBestseller: Boolean(row.is_bestseller),
    isRecommended: Boolean(row.is_recommended),
    isNew: Boolean(row.is_new),
    isSpicy: Boolean(row.is_spicy),
    isAvailable: row.is_available == null ? true : Boolean(row.is_available),
    customizationGroups: customizationGroups.length > 0 ? customizationGroups : (fallbackStatic?.customizationGroups ?? []),
  };
}

export async function getPopularDishesState(): Promise<{
  configured: boolean;
  selectedIds: string[];
  items: MenuItem[];
}> {
  const staticDefaults = getDefaultStaticPopularItems();
  const staticDefaultIds = staticDefaults.map((item) => item.id);

  try {
    const pool = getDbPool();
    await ensurePopularDishesTables(pool);

    const [configRows] = (await pool.query(
      "SELECT is_configured FROM home_popular_config WHERE id = 1 LIMIT 1",
    )) as [Array<{ is_configured?: number | boolean }>, unknown];
    const configured = Boolean(configRows[0]?.is_configured);

    let orderedIds: string[] = [];
    if (configured) {
      const [popularRows] = (await pool.query(
        "SELECT menu_item_id FROM home_popular_dishes ORDER BY sort_order ASC, created_at ASC",
      )) as [Array<{ menu_item_id: string }>, unknown];
      orderedIds = popularRows.map((r) => String(r.menu_item_id));
      if (orderedIds.length === 0) {
        return { configured: true, selectedIds: [], items: [] };
      }
    }

    const [dbCountRows] = (await pool.query("SELECT COUNT(*) AS cnt FROM menu_items")) as [Array<{ cnt: number }>, unknown];
    const hasDbMenu = Number(dbCountRows[0]?.cnt || 0) > 0;

    if (!hasDbMenu) {
      if (!configured) {
        return { configured: false, selectedIds: staticDefaultIds, items: staticDefaults };
      }
      const items = orderedIds
        .map((id) => MENU_ITEMS.find((item) => item.id === id || item.slug === id))
        .filter((item): item is MenuItem => Boolean(item));
      return { configured: true, selectedIds: orderedIds, items };
    }

    const [menuRows] = (await pool.query(
      configured
        ? `SELECT m.id, m.category_id, m.name, m.slug, m.description, m.price_paise, m.dietary, m.image_url,
                  m.rating, m.review_count, m.prep_time_minutes, m.calories, m.is_bestseller, m.is_recommended,
                  m.is_new, m.is_spicy, m.is_available
           FROM home_popular_dishes hp
           INNER JOIN menu_items m ON m.id = hp.menu_item_id
           WHERE m.is_available = TRUE
           ORDER BY hp.sort_order ASC, m.name ASC`
        : `SELECT id, category_id, name, slug, description, price_paise, dietary, image_url,
                  rating, review_count, prep_time_minutes, calories, is_bestseller, is_recommended,
                  is_new, is_spicy, is_available
           FROM menu_items
           WHERE is_available = TRUE AND slug IN (${DEFAULT_POPULAR_DISH_SLUGS.map(() => "?").join(",")})`,
      configured ? [] : [...DEFAULT_POPULAR_DISH_SLUGS],
    )) as [Array<Record<string, unknown>>, unknown];

    const itemIds = menuRows.map((row) => String(row.id));
    let groupRows: Array<Record<string, unknown>> = [];
    let optionRows: Array<Record<string, unknown>> = [];
    if (itemIds.length > 0) {
      const placeholders = itemIds.map(() => "?").join(",");
      const [gRows] = (await pool.query(
        `SELECT id, menu_item_id AS menuItemId, name, is_required AS required, min_selections AS minSelections,
                max_selections AS maxSelections, price_mode AS priceMode, sort_order AS sortOrder
         FROM menu_customization_groups
         WHERE menu_item_id IN (${placeholders})
         ORDER BY sort_order, name`,
        itemIds,
      )) as [Array<Record<string, unknown>>, unknown];
      groupRows = gRows;

      if (groupRows.length > 0) {
        const groupIds = groupRows.map((g) => String(g.id));
        const gPlaceholders = groupIds.map(() => "?").join(",");
        const [oRows] = (await pool.query(
          `SELECT id, group_id AS groupId, name, price_paise AS pricePaise, dietary, sort_order AS sortOrder,
                  is_available AS isAvailable
           FROM menu_customization_options
           WHERE is_available = TRUE AND group_id IN (${gPlaceholders})
           ORDER BY sort_order, name`,
          groupIds,
        )) as [Array<Record<string, unknown>>, unknown];
        optionRows = oRows;
      }
    }

    const mapped = menuRows.map((row) => mapDbMenuItem(row, groupRows, optionRows));
    if (!configured) {
      const bySlug = new Map(mapped.map((item) => [item.slug, item]));
      const orderedDefaults = DEFAULT_POPULAR_DISH_SLUGS
        .map((slug) => bySlug.get(slug) ?? MENU_ITEMS.find((m) => m.slug === slug))
        .filter((item): item is MenuItem => Boolean(item));
      return {
        configured: false,
        selectedIds: orderedDefaults.map((item) => item.id),
        items: orderedDefaults,
      };
    }

    return {
      configured: true,
      selectedIds: orderedIds,
      items: mapped,
    };
  } catch {
    return {
      configured: false,
      selectedIds: staticDefaultIds,
      items: staticDefaults,
    };
  }
}

export async function savePopularDishes(menuItemIds: string[]): Promise<string[]> {
  const deduped = Array.from(
    new Set(
      menuItemIds
        .map((id) => String(id || "").trim())
        .filter((id) => id.length > 0 && id.length <= 100),
    ),
  );

  const pool = getDbPool();
  await ensurePopularDishesTables(pool);
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await connection.query(
      `INSERT INTO home_popular_config (id, is_configured)
       VALUES (1, TRUE)
       ON DUPLICATE KEY UPDATE is_configured = TRUE`,
    );
    await connection.query("DELETE FROM home_popular_dishes");
    if (deduped.length > 0) {
      const placeholders = deduped.map(() => "(?, ?)").join(", ");
      const params = deduped.flatMap((id, index) => [id, index]);
      await connection.query(
        `INSERT INTO home_popular_dishes (menu_item_id, sort_order) VALUES ${placeholders}`,
        params,
      );
    }
    await connection.commit();
    return deduped;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function resetPopularDishesToDefaults(): Promise<string[]> {
  const pool = getDbPool();
  await ensurePopularDishesTables(pool);
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await connection.query("DELETE FROM home_popular_dishes");
    await connection.query(
      `INSERT INTO home_popular_config (id, is_configured)
       VALUES (1, FALSE)
       ON DUPLICATE KEY UPDATE is_configured = FALSE`,
    );
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  const state = await getPopularDishesState();
  return state.selectedIds;
}
