import { useEffect, useState } from "react";
import type { CategoryId, MenuItem } from "@/types/cafe";

function mapItem(item: Record<string, unknown>): MenuItem {
  const groups = Array.isArray(item.customizationGroups) ? item.customizationGroups : [];
  const customizationGroups = groups.map((group) => { const source = group as Record<string, unknown>; const options = Array.isArray(source.options) ? source.options : []; const priceMode = source.priceMode as "absolute" | "add-on"; return { id: String(source.id), name: String(source.name), required: Boolean(source.required), minSelections: Number(source.minSelections || 0), maxSelections: source.maxSelections == null ? undefined : Number(source.maxSelections), priceMode, options: options.map((option) => { const value = option as Record<string, unknown>; return { id: String(value.id), name: String(value.name), price: Number(value.pricePaise || 0) / 100, priceIsAbsolute: priceMode === "absolute", dietary: (value.dietary as "veg" | "non-veg" | "egg" | null) || null }; }) }; });
  return { id: String(item.id), name: String(item.name), slug: String(item.slug), description: String(item.description || ""), price: Number(item.price_paise || 0) / 100, categoryId: String(item.category_id) as CategoryId, dietary: (item.dietary as MenuItem["dietary"]) || null, image: String(item.image_url || "/images/products/temporary-placeholder.svg"), rating: item.rating ? Number(item.rating) : undefined, reviewCount: Number(item.review_count || 0), prepTimeMinutes: item.prep_time_minutes ? Number(item.prep_time_minutes) : undefined, calories: item.calories ? Number(item.calories) : undefined, isBestseller: Boolean(item.is_bestseller), isRecommended: Boolean(item.is_recommended), isNew: Boolean(item.is_new), isSpicy: Boolean(item.is_spicy), isAvailable: item.is_available == null ? true : Boolean(item.is_available), customizationGroups };
}

export function useMenuCatalogState(): { items: MenuItem[]; loading: boolean; error: boolean } {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  useEffect(() => { const controller = new AbortController(); fetch("/api/menu", { signal: controller.signal, cache: "no-store" }).then(async (response) => { if (!response.ok) throw new Error("menu unavailable"); const data = await response.json() as { items?: Array<Record<string, unknown>> }; if (!controller.signal.aborted) setItems((data.items || []).map(mapItem)); }).catch((cause) => { if (!(cause instanceof DOMException && cause.name === "AbortError") && !controller.signal.aborted) setError(true); }).finally(() => { if (!controller.signal.aborted) setLoading(false); }); return () => controller.abort(); }, []);
  return { items, loading, error };
}

export function useMenuCatalog(): MenuItem[] {
  return useMenuCatalogState().items;
}
