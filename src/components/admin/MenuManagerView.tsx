"use client";

/* eslint-disable @next/next/no-img-element */
import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { CATEGORIES, MENU_CATEGORY_REPRESENTATIVE_IMAGES, MENU_ITEMS } from "@/data/cake-roven-menu";
import { formatINR } from "@/lib/utils";
import { VegBadge } from "@/components/common/VegBadge";
import { sortMenuItemsByCategory } from "@/lib/menu-order";
import { Search, Power, ChevronLeft, ChevronRight, X, Pencil, Plus, Upload, ImagePlus, Download, FileUp, Star, ArrowUp, ArrowDown, RotateCcw, Sparkles } from "lucide-react";
import type { CategoryId, MenuItem } from "@/types/cafe";

const ADMIN_FALLBACK_IMAGE = "/images/products/temporary-placeholder.svg";

function AdminMenuImage({ src, alt, sizes, className }: { src: string; alt: string; sizes: string; className: string }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [src]);
  return (
    <Image
      src={failed ? ADMIN_FALLBACK_IMAGE : src || ADMIN_FALLBACK_IMAGE}
      alt={alt}
      fill
      sizes={sizes}
      onError={() => setFailed(true)}
      className={failed ? "object-contain p-1.5" : className}
    />
  );
}

export function MenuManagerView() {
  const [serverItems, setServerItems] = useState<MenuItem[]>([]);
  const [serverLoaded, setServerLoaded] = useState(false);
  const [saveError, setSaveError] = useState("");
  const menuItems = useMemo(() => sortMenuItemsByCategory(serverItems), [serverItems]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCat, setSelectedCat] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [stockPrompt, setStockPrompt] = useState<{ id: string; name: string; inStock: boolean } | null>(null);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [seedingCatalog, setSeedingCatalog] = useState(false);
  const [draft, setDraft] = useState({ name: "", description: "", price: "", image: "", categoryId: CATEGORIES[0].id as CategoryId, dietary: null as MenuItem["dietary"], prepTimeMinutes: "", sizeOptions: [] as Array<{ id?: string; name: string; pricePaise: number; isAvailable?: boolean }> });
  const [importingMenu, setImportingMenu] = useState(false);
  const [popularIds, setPopularIds] = useState<string[]>([]);
  const [popularConfigured, setPopularConfigured] = useState(false);
  const [popularLoaded, setPopularLoaded] = useState(false);
  const [popularSaving, setPopularSaving] = useState(false);
  const [popularStatus, setPopularStatus] = useState("");
  const [popularError, setPopularError] = useState("");
  const [popularSearch, setPopularSearch] = useState("");
  const pageSize = 15;

  useEffect(() => {
    if (!editingItem && !showAddProduct) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [editingItem, showAddProduct]);

  const filteredItems = menuItems.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCat === "all" || item.categoryId === selectedCat;
    return matchesSearch && matchesCat;
  });
  const pageCount = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const pageItems = filteredItems.slice((page - 1) * pageSize, page * pageSize);
  useEffect(() => setPage(1), [searchQuery, selectedCat]);

  useEffect(() => {
    const token = window.localStorage.getItem("cr_adminToken");
    if (!token) { setSaveError("Admin session expired. Please sign in again."); return; }
    fetch("/api/admin/menu", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Unable to load the main website catalog.");
        const data = (await response.json()) as { items?: Array<Record<string, unknown>> };
        const items = (data.items || []).map((item) => ({
          id: String(item.id), name: String(item.name), slug: String(item.slug), description: String(item.description || ""), price: Number(item.price_paise || 0) / 100,
          categoryId: String(item.category_id) as CategoryId, dietary: (item.dietary as MenuItem["dietary"]) || null, image: String(item.image_url || "/images/products/temporary-placeholder.svg"),
          rating: item.rating ? Number(item.rating) : undefined, reviewCount: Number(item.review_count || 0), prepTimeMinutes: item.prep_time_minutes ? Number(item.prep_time_minutes) : undefined, calories: item.calories ? Number(item.calories) : undefined,
          isBestseller: Boolean(item.is_bestseller), isRecommended: Boolean(item.is_recommended), isNew: Boolean(item.is_new), isSpicy: Boolean(item.is_spicy), isAvailable: item.is_available == null ? true : Boolean(item.is_available), customizationGroups: Array.isArray(item.customizationGroups) ? (item.customizationGroups as Array<Record<string, unknown>>).map((group) => ({ id: String(group.id), name: String(group.name), required: Boolean(group.required), minSelections: Number(group.minSelections || 0), maxSelections: group.maxSelections == null ? undefined : Number(group.maxSelections), priceMode: group.priceMode as "absolute" | "add-on", options: (Array.isArray(group.options) ? group.options : []).map((option) => { const value = option as Record<string, unknown>; return { id: String(value.id), name: String(value.name), price: Number(value.pricePaise || 0) / 100, dietary: (value.dietary as MenuItem["dietary"]) || null }; }) })) : [],
        }));
        setServerItems(items); setServerLoaded(true);
      })
      .catch((error) => setSaveError(error instanceof Error ? error.message : "Unable to load the main website catalog."));

    fetch("/api/admin/popular-dishes", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) return;
        const data = (await response.json()) as { configured?: boolean; selectedIds?: string[] };
        setPopularConfigured(Boolean(data.configured));
        setPopularIds(Array.isArray(data.selectedIds) ? data.selectedIds : []);
        setPopularLoaded(true);
      })
      .catch(() => undefined);
  }, []);

  const catalogForPopular = useMemo(
    () => (menuItems.length > 0 ? menuItems : MENU_ITEMS),
    [menuItems],
  );

  const popularDishesList = useMemo(
    () =>
      popularIds
        .map((id) => catalogForPopular.find((item) => item.id === id || item.slug === id))
        .filter((item): item is MenuItem => Boolean(item)),
    [catalogForPopular, popularIds],
  );

  const popularQuickMatches = useMemo(() => {
    const q = popularSearch.trim().toLowerCase();
    if (!q) return [];
    const selectedSet = new Set(popularIds);
    return catalogForPopular
      .filter((item) => !selectedSet.has(item.id) && (item.name.toLowerCase().includes(q) || item.categoryId.toLowerCase().includes(q)))
      .slice(0, 8);
  }, [catalogForPopular, popularIds, popularSearch]);

  const persistPopularIds = async (nextIds: string[]) => {
    const token = window.localStorage.getItem("cr_adminToken");
    if (!token) { setPopularError("Admin session expired. Please sign in again."); return; }
    const previousIds = popularIds;
    const previousConfigured = popularConfigured;
    setPopularIds(nextIds);
    setPopularConfigured(true);
    setPopularSaving(true);
    setPopularError("");
    setPopularStatus("");
    try {
      const response = await fetch("/api/admin/popular-dishes", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ itemIds: nextIds }),
      });
      const data = (await response.json().catch(() => ({}))) as { selectedIds?: string[]; count?: number; message?: string };
      if (!response.ok) throw new Error(data.message || "Unable to save popular dishes.");
      const savedIds = Array.isArray(data.selectedIds) ? data.selectedIds : nextIds;
      setPopularIds(savedIds);
      setPopularStatus(`Saved ${savedIds.length} popular ${savedIds.length === 1 ? "dish" : "dishes"} live on homepage.`);
    } catch (error) {
      setPopularIds(previousIds);
      setPopularConfigured(previousConfigured);
      setPopularError(error instanceof Error ? error.message : "Unable to save popular dishes.");
    } finally {
      setPopularSaving(false);
    }
  };

  const resetPopularDefaults = async () => {
    const token = window.localStorage.getItem("cr_adminToken");
    if (!token) { setPopularError("Admin session expired. Please sign in again."); return; }
    setPopularSaving(true);
    setPopularError("");
    setPopularStatus("");
    try {
      const response = await fetch("/api/admin/popular-dishes", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ reset: true }),
      });
      const data = (await response.json().catch(() => ({}))) as { selectedIds?: string[]; message?: string };
      if (!response.ok) throw new Error(data.message || "Unable to reset popular dishes.");
      const defaults = Array.isArray(data.selectedIds) ? data.selectedIds : [];
      setPopularIds(defaults);
      setPopularConfigured(false);
      setPopularStatus(`Reset to ${defaults.length} default popular dishes on homepage.`);
    } catch (error) {
      setPopularError(error instanceof Error ? error.message : "Unable to reset popular dishes.");
    } finally {
      setPopularSaving(false);
    }
  };

  const togglePopularItem = (itemId: string) => {
    const exists = popularIds.includes(itemId);
    const nextIds = exists ? popularIds.filter((id) => id !== itemId) : [...popularIds, itemId];
    void persistPopularIds(nextIds);
  };

  const movePopularItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= popularIds.length) return;
    const next = [...popularIds];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    void persistPopularIds(next);
  };

  const importApprovedCatalog = async () => {
    const token = window.localStorage.getItem("cr_adminToken");
    if (!token) { setSaveError("Admin session expired. Please sign in again."); return; }
    setSeedingCatalog(true);
    setSaveError("");
    try {
      const response = await fetch("/api/admin/menu/seed", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = (await response.json().catch(() => ({}))) as { products?: number; message?: string };
      if (!response.ok) throw new Error(data.message || "Unable to import the catalog.");
      setSaveError(`Imported ${data.products ?? "the"} products. Refreshing the menu…`);
      window.location.reload();
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Unable to import the catalog.");
    } finally {
      setSeedingCatalog(false);
    }
  };

  const openEdit = (item: MenuItem) => {
    setEditingItem(item);
    const sizeGroup = item.customizationGroups?.find((group) => /size|weight/i.test(group.name));
    setDraft({ name: item.name, description: item.description, price: String(item.price), image: item.image, categoryId: item.categoryId, dietary: item.dietary, prepTimeMinutes: String(item.prepTimeMinutes || ""), sizeOptions: sizeGroup?.options.map((option) => ({ id: option.id, name: option.name, pricePaise: Math.round(option.price * 100) })) || [] });
  };
  const saveProductDraft = async () => {
    const price = Number(draft.price);
    if (!draft.name.trim() || !Number.isFinite(price) || price <= 0) return;
    const slug = draft.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    setSaveError("");
    if (serverLoaded) {
      const token = window.localStorage.getItem("cr_adminToken");
      const endpoint = editingItem ? `/api/admin/menu/${encodeURIComponent(editingItem.id)}` : "/api/admin/menu";
      const response = await fetch(endpoint, { method: editingItem ? "PATCH" : "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token || ""}` }, body: JSON.stringify({ id: editingItem?.id, name: draft.name.trim(), description: draft.description.trim(), pricePaise: Math.round(price * 100), categoryId: draft.categoryId, dietary: draft.dietary, prepTimeMinutes: draft.prepTimeMinutes ? Number(draft.prepTimeMinutes) : null, imageUrl: draft.image.trim() || "/images/products/temporary-placeholder.svg", isAvailable: editingItem?.isAvailable ?? true }) });
      const data = await response.json().catch(() => ({})) as { id?: string; message?: string };
      if (!response.ok) { setSaveError(data.message || "Unable to save the menu item."); return; }
      const savedId = editingItem?.id || data.id;
      if (draft.categoryId === "cakes" && savedId && draft.sizeOptions.length) {
        const existing = editingItem?.customizationGroups?.find((group) => /size|weight/i.test(group.name));
        const customizationResponse = await fetch("/api/admin/customizations", { method: existing ? "PUT" : "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token || ""}` }, body: JSON.stringify({ ...(existing ? { id: existing.id } : {}), menuItemId: savedId, name: "Cake size / weight", required: true, minSelections: 1, maxSelections: 1, priceMode: "absolute", options: draft.sizeOptions.map((option) => ({ ...option, pricePaise: Number(option.pricePaise) })) }) });
        if (!customizationResponse.ok) { const customizationError = await customizationResponse.json().catch(() => ({})) as { message?: string }; setSaveError(customizationError.message || "Cake saved, but size options could not be saved."); return; }
      }
      const updated = editingItem ? { ...editingItem, name: draft.name.trim(), description: draft.description.trim(), price, categoryId: draft.categoryId, dietary: draft.dietary, prepTimeMinutes: draft.prepTimeMinutes ? Number(draft.prepTimeMinutes) : undefined, slug, image: draft.image.trim() || "/images/products/temporary-placeholder.svg" } : { id: data.id || `menu-${Date.now()}`, name: draft.name.trim(), description: draft.description.trim(), price, categoryId: draft.categoryId, slug, dietary: draft.dietary, prepTimeMinutes: draft.prepTimeMinutes ? Number(draft.prepTimeMinutes) : undefined, image: draft.image.trim() || "/images/products/temporary-placeholder.svg", isAvailable: true, customizationGroups: [] };
      setServerItems((items) => editingItem ? items.map((item) => item.id === editingItem.id ? updated : item) : [updated, ...items]);
      setEditingItem(null);
      setShowAddProduct(false);
      return;
    }
    setSaveError("The production catalog is still loading. Please try again.");
  };

  const exportMenu = () => {
    const header = ["id", "name", "slug", "description", "pricePaise", "categoryId", "dietary", "prepTimeMinutes", "imageUrl", "isAvailable"];
    const quote = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const csv = [header.join(","), ...serverItems.map((item) => [item.id, item.name, item.slug, item.description, Math.round(item.price * 100), item.categoryId, item.dietary || "", item.prepTimeMinutes || "", item.image, item.isAvailable !== false].map(quote).join(","))].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a"); link.href = url; link.download = "cake-roven-menu.csv"; link.click(); URL.revokeObjectURL(url);
  };

  const deleteProduct = async (item: MenuItem) => {
    if (!window.confirm(`Delete ${item.name} from the production catalog?`)) return;
    const token = window.localStorage.getItem("cr_adminToken");
    const response = await fetch(`/api/admin/menu/${encodeURIComponent(item.id)}`, { method: "DELETE", headers: { Authorization: `Bearer ${token || ""}` } });
    const data = await response.json().catch(() => ({})) as { message?: string };
    if (!response.ok) { setSaveError(data.message || "Unable to delete the product."); return; }
    setServerItems((items) => items.filter((current) => current.id !== item.id));
  };

  const importMenu = async (file: File) => {
    const token = window.localStorage.getItem("cr_adminToken");
    if (!token) { setSaveError("Admin session expired. Please sign in again."); return; }
    setImportingMenu(true); setSaveError("");
    try {
      const lines = (await file.text()).split(/\r?\n/).filter(Boolean);
      const parse = (line: string) => { const result: string[] = []; let value = ""; let quoted = false; for (let i = 0; i < line.length; i += 1) { const char = line[i]; if (char === '"' && line[i + 1] === '"') { value += '"'; i += 1; } else if (char === '"') quoted = !quoted; else if (char === "," && !quoted) { result.push(value); value = ""; } else value += char; } result.push(value); return result; };
      const keys = parse(lines.shift() || "").map((key) => key.trim());
      const items = lines.map((line) => Object.fromEntries(parse(line).map((value, index) => [keys[index], value]))).map((item) => ({ ...item, pricePaise: Math.round(Number(item.pricePaise || Number(item.price || 0) * 100)), prepTimeMinutes: item.prepTimeMinutes ? Number(item.prepTimeMinutes) : null, isAvailable: item.isAvailable !== "false" }));
      const response = await fetch("/api/admin/menu/import", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ items }) });
      const data = await response.json().catch(() => ({})) as { imported?: number; message?: string };
      if (!response.ok) throw new Error(data.message || "Unable to import menu items.");
      setSaveError(`Imported ${data.imported || 0} menu items into the production catalog. Refreshing…`); window.location.reload();
    } catch (error) { setSaveError(error instanceof Error ? error.message : "Unable to import menu items."); } finally { setImportingMenu(false); }
  };

  const uploadProductImage = async (file: File) => {
    const token = window.localStorage.getItem("cr_adminToken");
    if (!token) { setSaveError("Admin session expired. Please sign in again."); return; }
    setUploadingImage(true); setSaveError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/admin/menu/upload", { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: formData });
      const data = (await response.json().catch(() => ({}))) as { imageUrl?: string; message?: string };
      if (!response.ok || !data.imageUrl) throw new Error(data.message || "Unable to upload this image.");
      setDraft((current) => ({ ...current, image: data.imageUrl! }));
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Unable to upload this image.");
    } finally { setUploadingImage(false); }
  };

  return (
    <div className="space-y-6">
      {/* Top Bar with Filters */}
      <div className="flex flex-col items-stretch justify-between gap-4 rounded-2xl border border-[#E8DCB8] bg-white p-4 shadow-xs lg:flex-row lg:items-center">
        <div className="min-w-0 shrink-0">
          <h2 className="font-serif text-xl font-bold text-[#2B1D14]">
            Menu &amp; Availability Manager
          </h2>
          <p className="text-xs text-[#7A5E38]">
            {menuItems.length} menu products · changes save to the production catalog.
          </p>
        </div>

        <div className="flex w-full min-w-0 flex-col gap-2 sm:flex-row sm:items-center lg:w-auto lg:flex-nowrap">
        {/* Search */}
        <div className="relative min-w-0 w-full sm:min-w-[240px] lg:w-[260px]">
          <Search className="w-4 h-4 text-[#9A7B4F] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search items..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#E8DCB8] outline-none bg-[#FAF7F2] focus:border-[#DD6B20]"
          />
        </div>
        <div className="flex flex-nowrap gap-2 overflow-x-auto">
          <button type="button" onClick={exportMenu} disabled={!serverItems.length} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[#eadbdd] px-3 text-[10px] font-bold text-[#783C2D] disabled:opacity-40"><Download className="h-3.5 w-3.5" />Export CSV</button>
          <label className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#eadbdd] px-3 text-[10px] font-bold text-[#783C2D]"><FileUp className="h-3.5 w-3.5" />{importingMenu ? "Importing…" : "Import CSV"}<input type="file" accept=".csv,text/csv" className="sr-only" disabled={importingMenu} onChange={(event) => { const file = event.target.files?.[0]; if (file) void importMenu(file); event.currentTarget.value = ""; }} /></label>
          <button type="button" onClick={() => { setDraft({ name: "", description: "", price: "", image: "", categoryId: CATEGORIES[0].id, dietary: null, prepTimeMinutes: "", sizeOptions: [] }); setShowAddProduct(true); }} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#D54F62] px-4 text-[10px] font-bold text-white"><Plus className="h-3.5 w-3.5" />Add product</button>
        </div>
        </div>
      </div>

      {serverLoaded && serverItems.length === 0 && <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-4 text-sm text-amber-950 sm:flex-row sm:items-center sm:justify-between">
        <div><strong>No products are in MySQL yet.</strong><p className="mt-1 text-xs text-amber-800">Import the approved Cake Roven catalog to make the menu live.</p></div>
        <button type="button" onClick={() => void importApprovedCatalog()} disabled={seedingCatalog} className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-xl bg-[#783C2D] px-4 text-xs font-bold text-white disabled:opacity-60">{seedingCatalog ? "Importing…" : "Import 236 products"}</button>
      </div>}

      {/* Homepage Popular Dishes Manager */}
      <section aria-labelledby="admin-popular-manager-title" className="rounded-2xl border border-[#E8DCB8] bg-white p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#D54F62]">
              <Sparkles className="h-3.5 w-3.5" /> Homepage Popular Dishes
            </p>
            <h3 id="admin-popular-manager-title" className="mt-1 font-serif text-lg font-bold text-[#2B1D14]">
              Curate Popular Dishes ({popularLoaded ? popularDishesList.length : "…"} shown on Home)
            </h3>
            <p className="mt-0.5 text-xs text-[#7A5E38]">
              Keep as many or as few dishes as you want — the exact items and count kept here appear in <strong>Popular Dishes</strong> on the homepage.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {popularConfigured && (
              <button
                type="button"
                disabled={popularSaving}
                onClick={() => void resetPopularDefaults()}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-[#eadbdd] px-3 text-[11px] font-semibold text-[#783C2D] hover:bg-[#FFF3F5] disabled:opacity-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset defaults
              </button>
            )}
            {popularIds.length > 0 && (
              <button
                type="button"
                disabled={popularSaving}
                onClick={() => void persistPopularIds([])}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 text-[11px] font-semibold text-rose-800 hover:bg-rose-100 disabled:opacity-50"
              >
                Clear all
              </button>
            )}
          </div>
        </div>

        {/* Quick Search & Add Dish */}
        <div className="relative">
          <div className="relative">
            <Search className="w-4 h-4 text-[#9A7B4F] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={popularSearch}
              onChange={(e) => setPopularSearch(e.target.value)}
              placeholder="Search any dish or category to add to Popular Dishes (or click Popular button in table below)..."
              className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-[#E8DCB8] outline-none bg-[#FAF7F2] focus:border-[#D54F62]"
            />
          </div>
          {popularQuickMatches.length > 0 && (
            <div className="mt-2 grid gap-1.5 rounded-xl border border-[#E8DCB8] bg-[#fffdf9] p-2 sm:grid-cols-2 lg:grid-cols-4">
              {popularQuickMatches.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={popularSaving}
                  onClick={() => {
                    void persistPopularIds([...popularIds, item.id]);
                    setPopularSearch("");
                  }}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[#EFE1D9] bg-white px-2.5 py-2 text-left text-xs hover:border-[#D54F62] hover:bg-[#FFF3F5]"
                >
                  <span className="min-w-0 truncate font-semibold text-[#2B1D14]">{item.name}</span>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#D54F62] px-2 py-0.5 text-[10px] font-bold text-white">
                    <Plus className="h-3 w-3" /> Add
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Selected Popular Dishes List */}
        {popularDishesList.length > 0 ? (
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {popularDishesList.map((item, idx) => (
              <div
                key={item.id}
                className="flex items-center gap-2.5 rounded-xl border border-[#EFE1D9] bg-[#FAF7F2] px-3 py-2"
              >
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#2B1D14] text-[10px] font-bold text-[#F5D6A0]">
                  {idx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-[#2B1D14]">{item.name}</p>
                  <p className="text-[10px] text-[#7A5E38]">{formatINR(item.price)} · {item.categoryId}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={popularSaving || idx === 0}
                    onClick={() => movePopularItem(idx, -1)}
                    aria-label={`Move ${item.name} earlier`}
                    className="grid h-7 w-7 place-items-center rounded-lg border border-[#E8DCB8] bg-white text-[#5C4326] hover:bg-[#FFF3F5] disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={popularSaving || idx === popularDishesList.length - 1}
                    onClick={() => movePopularItem(idx, 1)}
                    aria-label={`Move ${item.name} later`}
                    className="grid h-7 w-7 place-items-center rounded-lg border border-[#E8DCB8] bg-white text-[#5C4326] hover:bg-[#FFF3F5] disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={popularSaving}
                    onClick={() => togglePopularItem(item.id)}
                    aria-label={`Remove ${item.name} from popular dishes`}
                    className="grid h-7 w-7 place-items-center rounded-lg border border-rose-200 bg-white text-rose-700 hover:bg-rose-50 disabled:opacity-40"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-[#E8DCB8] bg-[#FAF7F2] px-4 py-4 text-center text-xs text-[#7A5E38]">
            {popularLoaded
              ? "No popular dishes selected right now (0 items will show on Homepage). Add any dishes using search above or the Star toggle in the menu table."
              : "Loading popular dishes configuration…"}
          </p>
        )}

        {(popularStatus || popularError || popularSaving) && (
          <p
            role={popularError ? "alert" : "status"}
            className={`text-xs font-semibold ${popularError ? "text-rose-700" : "text-emerald-700"}`}
          >
            {popularSaving ? "Updating homepage Popular Dishes…" : popularError || popularStatus}
          </p>
        )}
      </section>

      {/* Category Pills */}
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-2">
        <button
          onClick={() => setSelectedCat("all")}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 border ${
            selectedCat === "all"
              ? "bg-[#2B1D14] text-white border-[#2B1D14]"
              : "bg-white text-[#5C4326] border-[#E8DCB8]"
          }`}
        >
          All ({menuItems.length})
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCat(cat.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 border flex items-center gap-1.5 ${
              selectedCat === cat.id
                ? "bg-[#2B1D14] text-white border-[#2B1D14]"
                : "bg-white text-[#5C4326] border-[#E8DCB8]"
            }`}
          >
            <Image src={MENU_CATEGORY_REPRESENTATIVE_IMAGES[cat.id] ?? ADMIN_FALLBACK_IMAGE} alt="" width={28} height={28} className="h-7 w-7 rounded-md object-cover" />
            <span>{cat.name}</span>
          </button>
        ))}
      </div>

      {/* Item Stock Table */}
      <div className="bg-white rounded-2xl border border-[#E8DCB8] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF7F2] border-b border-[#E8DCB8] text-[#5C4326] font-bold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Dish</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">Prep Time</th>
                <th className="py-3 px-4 text-center">Homepage Popular</th>
                <th className="py-3 px-4 text-right">Availability</th>
                <th className="py-3 px-4 text-right">Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5EFE6]">
              {pageItems.map((item) => {
                const inStock = item.isAvailable !== false;
                const popularIndex = popularIds.indexOf(item.id);
                const isPopular = popularIndex !== -1;

                return (
                  <tr
                    key={item.id}
                    className="hover:bg-[#FAF7F2]/50 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-[#F5EFE6] shrink-0 border border-[#E8DCB8]">
                          <AdminMenuImage
                            src={item.image}
                            alt={item.name}
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <VegBadge type={item.dietary} isSpicy={item.isSpicy} />
                            <strong className="text-[#2B1D14] text-sm">
                              {item.name}
                            </strong>
                          </div>
                          <span className="text-[11px] text-[#7A5E38] line-clamp-1">
                            {item.description || "No description supplied in official menu data."}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4 font-semibold text-[#5C4326] capitalize">
                      {item.categoryId}
                    </td>

                    <td className="py-3 px-4 font-extrabold text-[#2B1D14]">
                      {formatINR(item.price)}
                    </td>

                    <td className="py-3 px-4 text-[#7A5E38]">
                      {item.prepTimeMinutes ? `~${item.prepTimeMinutes} mins` : "Not specified"}
                    </td>

                    <td className="py-3 px-4 text-center">
                      <button
                        type="button"
                        disabled={popularSaving}
                        onClick={() => togglePopularItem(item.id)}
                        aria-pressed={isPopular}
                        aria-label={`${isPopular ? "Remove" : "Add"} ${item.name} ${isPopular ? "from" : "to"} homepage popular dishes`}
                        className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition-all disabled:opacity-50 ${
                          isPopular
                            ? "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
                            : "border-[#E8DCB8] bg-white text-[#7A5E38] hover:border-[#D54F62] hover:text-[#D54F62]"
                        }`}
                      >
                        <Star className={`h-3.5 w-3.5 ${isPopular ? "fill-amber-500 text-amber-600" : ""}`} />
                        <span>{isPopular ? `Popular #${popularIndex + 1}` : "Add Popular"}</span>
                      </button>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setStockPrompt({ id: item.id, name: item.name, inStock })}
                        aria-label={`${inStock ? "Mark" : "Return"} ${item.name} ${inStock ? "out of stock" : "in stock"}`}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-xs transition-all ${
                          inStock
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100"
                            : "bg-rose-50 text-rose-800 border border-rose-300 hover:bg-rose-100"
                        }`}
                      >
                        <Power className="w-3.5 h-3.5" />
                        <span>{inStock ? "In Stock" : "Sold Out"}</span>
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right"><div className="flex justify-end gap-1.5"><button type="button" onClick={() => openEdit(item)} aria-label={`Edit ${item.name}`} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#eadbdd] px-2.5 text-[10px] font-semibold text-[#783C2D]"><Pencil className="h-3 w-3" />Edit</button><button type="button" onClick={() => void deleteProduct(item)} aria-label={`Delete ${item.name}`} className="inline-flex min-h-9 items-center rounded-lg border border-rose-200 px-2.5 text-[10px] font-semibold text-rose-700">Delete</button></div></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#f0e1e2] bg-white px-4 py-3 text-[10px] text-[#846b65]">
        <span>Showing {filteredItems.length ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, filteredItems.length)} of {filteredItems.length} matching products</span>
        <div className="flex items-center gap-2"><button type="button" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={page <= 1} aria-label="Previous menu page" className="grid h-8 w-8 place-items-center rounded-lg border border-[#eadbdd] disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button><span aria-live="polite">Page {page} of {pageCount}</span><button type="button" onClick={() => setPage((value) => Math.min(pageCount, value + 1))} disabled={page >= pageCount} aria-label="Next menu page" className="grid h-8 w-8 place-items-center rounded-lg border border-[#eadbdd] disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button></div>
      </div>
      {stockPrompt && <div className="fixed inset-0 z-[120] grid place-items-center bg-[#301c1c]/45 p-3" onMouseDown={(event) => { if (event.target === event.currentTarget) setStockPrompt(null); }}><section role="dialog" aria-modal="true" aria-labelledby="stock-confirm-title" className="w-full max-w-sm rounded-2xl border border-[#f0e1e2] bg-white p-5 shadow-2xl"><div className="flex justify-between gap-3"><div><p className="text-[9px] font-bold uppercase tracking-wider text-[#D54F62]">Production availability</p><h3 id="stock-confirm-title" className="mt-1 font-serif text-xl">{stockPrompt.inStock ? "Mark sold out?" : "Return to stock?"}</h3></div><button type="button" onClick={() => setStockPrompt(null)} aria-label="Close stock confirmation" className="grid h-8 w-8 place-items-center rounded-full hover:bg-[#FFF3F5]"><X className="h-4 w-4" /></button></div><p className="mt-2 text-xs text-[#846b65]">{stockPrompt.name} · this availability change will be saved to the production catalog.</p><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setStockPrompt(null)} className="min-h-9 rounded-full border border-[#eadbdd] px-4 text-[10px] font-semibold">Cancel</button><button type="button" onClick={async () => { const token = window.localStorage.getItem("cr_adminToken"); const nextInStock = !stockPrompt.inStock; try { const response = await fetch(`/api/admin/menu/${encodeURIComponent(stockPrompt.id)}`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token || ""}` }, body: JSON.stringify({ isAvailable: nextInStock }) }); const data = await response.json().catch(() => ({})) as { message?: string }; if (!response.ok) throw new Error(data.message || "Unable to save availability."); setServerItems((items) => items.map((item) => item.id === stockPrompt.id ? { ...item, isAvailable: nextInStock } : item)); setStockPrompt(null); } catch (error) { setSaveError(error instanceof Error ? error.message : "Unable to save availability."); } }} className="min-h-9 rounded-full bg-[#D54F62] px-4 text-[10px] font-bold text-white">Save change</button></div></section></div>}
      {saveError && <p role="alert" className="rounded-xl border border-[#f1c5cb] bg-[#fff3f5] px-4 py-3 text-xs font-semibold text-[#a33f4d]">{saveError}</p>}
      {(editingItem || showAddProduct) && (
        <div className="fixed inset-0 z-[120] grid place-items-center bg-[#301c1c]/45 p-3" onMouseDown={(event) => { if (event.target === event.currentTarget) { setEditingItem(null); setShowAddProduct(false); } }}>
          <section role="dialog" aria-modal="true" aria-labelledby="menu-edit-title" className="max-h-[calc(100dvh-1.5rem)] w-full max-w-lg space-y-3 overflow-y-auto overscroll-contain rounded-2xl border border-[#f0e1e2] bg-white p-5 shadow-2xl">
            <div className="flex items-start justify-between"><div><p className="text-[9px] font-bold uppercase tracking-wider text-[#D54F62]">Production menu edit</p><h3 id="menu-edit-title" className="mt-1 font-serif text-xl text-[#492a25]">{editingItem ? "Edit menu product" : "Add menu product"}</h3></div><button type="button" onClick={() => { setEditingItem(null); setShowAddProduct(false); }} aria-label="Close product editor" className="grid h-8 w-8 place-items-center rounded-full hover:bg-[#FFF3F5]"><X className="h-4 w-4" /></button></div>
            <label className="block text-[10px] font-semibold text-[#73564f]">Product name<input autoFocus value={draft.name} onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} className="mt-1.5 h-10 w-full rounded-lg border border-[#eadbdd] px-3 text-xs" /></label>
            <label className="block text-[10px] font-semibold text-[#73564f]">Description<textarea value={draft.description} onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))} rows={3} className="mt-1.5 w-full rounded-lg border border-[#eadbdd] px-3 py-2 text-xs" /></label>
            <div className="rounded-xl border border-dashed border-[#e5cdd1] bg-[#fffafb] p-3"><div className="flex items-center gap-3"><div className="relative grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-lg bg-[#f3e7e3]">{draft.image ? <Image src={draft.image} alt="Product preview" fill sizes="64px" className="object-cover" /> : <ImagePlus className="h-5 w-5 text-[#c28b8a]" />}</div><div className="min-w-0 flex-1"><p className="text-[10px] font-semibold text-[#73564f]">Product image</p><p className="mt-1 truncate text-[9px] text-[#9a817a]">{draft.image || "Choose an image from your device"}</p><label className="mt-2 inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[#783C2D] px-3 text-[10px] font-bold text-white hover:bg-[#603126]"><Upload className="h-3.5 w-3.5" />{uploadingImage ? "Uploading…" : "Upload image"}<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" disabled={uploadingImage} onChange={(event) => { const file = event.target.files?.[0]; if (file) void uploadProductImage(file); event.currentTarget.value = ""; }} /></label></div>{draft.image && <button type="button" onClick={() => setDraft((current) => ({ ...current, image: "" }))} className="self-start text-[10px] font-semibold text-[#a24d59]">Remove</button>}</div><label className="mt-3 block text-[9px] font-semibold text-[#8a6c65]">Or paste image URL<input value={draft.image} onChange={(event) => setDraft((current) => ({ ...current, image: event.target.value }))} placeholder="https://... or /images/products/..." className="mt-1.5 h-9 w-full rounded-lg border border-[#eadbdd] bg-white px-3 text-[10px]" /></label><p className="mt-2 text-[9px] text-[#9a817a]">JPG, PNG, WEBP or AVIF · maximum 5 MB</p></div>
            <div className="grid gap-3 sm:grid-cols-2"><label className="block text-[10px] font-semibold text-[#73564f]">Price (₹)<input type="number" min="0.01" step="0.01" value={draft.price} onChange={(event) => setDraft((current) => ({ ...current, price: event.target.value }))} className="mt-1.5 h-10 w-full rounded-lg border border-[#eadbdd] px-3 text-xs" /></label><label className="block text-[10px] font-semibold text-[#73564f]">Category<select value={draft.categoryId} onChange={(event) => setDraft((current) => ({ ...current, categoryId: event.target.value as CategoryId }))} className="mt-1.5 h-10 w-full rounded-lg border border-[#eadbdd] bg-white px-3 text-xs">{CATEGORIES.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label><label className="block text-[10px] font-semibold text-[#73564f]">Food type / soup option<select value={draft.dietary || ""} onChange={(event) => setDraft((current) => ({ ...current, dietary: (event.target.value || null) as MenuItem["dietary"] }))} className="mt-1.5 h-10 w-full rounded-lg border border-[#eadbdd] bg-white px-3 text-xs"><option value="">Not specified</option><option value="veg">Vegetarian</option><option value="non-veg">Non-vegetarian</option><option value="egg">Egg</option></select></label><label className="block text-[10px] font-semibold text-[#73564f]">Prep time (minutes)<input type="number" min="1" step="1" value={draft.prepTimeMinutes} onChange={(event) => setDraft((current) => ({ ...current, prepTimeMinutes: event.target.value }))} placeholder="e.g. 25" className="mt-1.5 h-10 w-full rounded-lg border border-[#eadbdd] px-3 text-xs" /></label></div>
            {draft.categoryId === "cakes" && <div className="rounded-xl border border-[#eadbdd] bg-[#fffafb] p-3"><div className="flex items-center justify-between"><div><p className="text-[10px] font-bold text-[#73564f]">Cake size / weight options</p><p className="mt-0.5 text-[9px] text-[#9a817a]">These exact options and prices appear on the cake storefront.</p></div><button type="button" onClick={() => setDraft((current) => ({ ...current, sizeOptions: [...current.sizeOptions, { name: "", pricePaise: 0 }] }))} className="text-[10px] font-bold text-[#a24d59]">+ Add size</button></div><div className="mt-2 space-y-2">{draft.sizeOptions.map((option, index) => <div key={index} className="grid grid-cols-[1fr_90px_28px] gap-2"><input required value={option.name} placeholder="½ kg" onChange={(event) => setDraft((current) => ({ ...current, sizeOptions: current.sizeOptions.map((value, optionIndex) => optionIndex === index ? { ...value, name: event.target.value } : value) }))} className="h-10 rounded-lg border border-[#eadbdd] px-3 text-base sm:text-xs" /><input required type="number" min="0.01" step="0.01" value={option.pricePaise / 100 || ""} placeholder="₹ price" onChange={(event) => setDraft((current) => ({ ...current, sizeOptions: current.sizeOptions.map((value, optionIndex) => optionIndex === index ? { ...value, pricePaise: Math.round(Number(event.target.value || 0) * 100) } : value) }))} className="h-10 rounded-lg border border-[#eadbdd] px-2 text-base sm:text-xs" /><button type="button" onClick={() => setDraft((current) => ({ ...current, sizeOptions: current.sizeOptions.filter((_, optionIndex) => optionIndex !== index) }))} className="rounded-lg border border-[#eadbdd] text-rose-700" aria-label="Remove size">×</button></div>)}</div>{!draft.sizeOptions.length && <p className="mt-2 text-[10px] text-amber-800">Add at least one size option before saving a cake.</p>}</div>}
            {!editingItem && <p className="rounded-xl bg-amber-50 p-3 text-[10px] text-amber-900">Upload a product image above before saving. The image will be used on the main website menu.</p>}
            <div className="flex justify-end gap-2 pt-2"><button type="button" onClick={() => { setEditingItem(null); setShowAddProduct(false); }} className="min-h-10 rounded-full border border-[#eadbdd] px-4 text-[10px] font-semibold">Cancel</button><button type="button" onClick={saveProductDraft} disabled={!draft.name.trim() || !draft.description.trim() || !(Number(draft.price) > 0)} className="min-h-10 rounded-full bg-[#D54F62] px-4 text-[10px] font-bold text-white disabled:opacity-40">{serverLoaded ? "Save to production database" : "Save product"}</button></div>
          </section>
        </div>
      )}
    </div>
  );
}
