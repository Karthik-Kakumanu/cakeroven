import type { Pool } from "mysql2/promise";
import type { CustomerReview, ReviewFilter } from "@/data/reviews";

let reviewsTableEnsured = false;

export async function ensureOrderReviewsTable(pool: Pool) {
  if (reviewsTableEnsured) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS order_reviews (
      id CHAR(36) PRIMARY KEY,
      order_id CHAR(36) NOT NULL UNIQUE,
      order_number VARCHAR(32) NOT NULL,
      customer_id CHAR(36) NULL,
      customer_name VARCHAR(160) NOT NULL,
      customer_phone VARCHAR(32) NOT NULL,
      rating TINYINT UNSIGNED NOT NULL,
      tags JSON NULL,
      comment TEXT NULL,
      items_summary VARCHAR(500) NULL,
      is_published BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      CONSTRAINT fk_order_reviews_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      INDEX idx_order_reviews_published_created (is_published, created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  reviewsTableEnsured = true;
}

export function parseReviewTags(rawTags: unknown): string[] {
  if (Array.isArray(rawTags)) return rawTags.map((tag) => String(tag).trim()).filter(Boolean);
  if (typeof rawTags === "string") {
    try {
      const parsed = JSON.parse(rawTags);
      if (Array.isArray(parsed)) return parsed.map((tag) => String(tag).trim()).filter(Boolean);
    } catch {
      return [];
    }
  }
  return [];
}

function inferCategories(tags: string[], itemsSummary: string): ReviewFilter[] {
  const categories = new Set<ReviewFilter>(["Food & Beverages"]);
  const text = `${tags.join(" ")} ${itemsSummary}`.toLowerCase();
  if (text.includes("cake") || text.includes("pastry")) categories.add("Custom Cakes");
  if (text.includes("brownie") || text.includes("dessert") || text.includes("jar") || text.includes("tres leches") || text.includes("lava") || text.includes("donut")) {
    categories.add("Desserts");
  }
  if (text.includes("delivery") || text.includes("packaging") || text.includes("fast")) {
    categories.add("Delivery");
  }
  return Array.from(categories);
}

function formatReviewDateLabel(createdAt: unknown) {
  const date = new Date(String(createdAt || ""));
  if (Number.isNaN(date.getTime())) return "Verified order";
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function mapDbReviewToCustomerReview(row: Record<string, unknown>): CustomerReview {
  const tags = parseReviewTags(row.tags);
  const itemsSummary = String(row.items_summary || "").trim();
  const comment = String(row.comment || "").trim();
  const fallbackText = tags.length
    ? `Rated ${Number(row.rating || 5)}★ · ${tags.join(" · ")}`
    : `Rated ${Number(row.rating || 5)}★ for order #${String(row.order_number || "")}`;
  const categories = inferCategories(tags, itemsSummary);
  const createdDate = new Date(String(row.created_at || ""));
  const capturedAt = Number.isNaN(createdDate.getTime())
    ? new Date().toISOString().slice(0, 7)
    : createdDate.toISOString().slice(0, 7);

  return {
    id: `order-review-${String(row.id)}`,
    reviewerName: String(row.customer_name || "Cake Roven Guest"),
    reviewText: comment || fallbackText,
    isExcerpt: false,
    rating: Number(row.rating || 5),
    originalDateLabel: formatReviewDateLabel(row.updated_at || row.created_at),
    capturedAt,
    category: categories[0],
    categories,
    source: "Verified Order",
    directReviewUrl: null,
    photos: [],
    featured: Number(row.rating || 0) >= 4,
    mixedFeedback: Number(row.rating || 5) <= 3,
    orderNumber: String(row.order_number || ""),
    itemsSummary: itemsSummary || undefined,
    tags: tags.length ? tags : undefined,
  };
}
