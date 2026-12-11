"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { CATEGORIES } from "@/data/cake-roven-menu";
import { useMenuCatalog, useMenuOverrideStore } from "@/store/menu-override-store";
import { useCafeStore } from "@/store/cafe-store";
import { formatINR } from "@/lib/utils";
import { VegBadge } from "@/components/common/VegBadge";
import { PremiumIcon, PremiumIconName } from "@/components/common/PremiumIcon";
import { Search, Power, ChevronLeft, ChevronRight, X, Pencil, Plus } from "lucide-react";
import type { CategoryId, MenuItem } from "@/types/cafe";

export function MenuManagerView() {
  const { isItemInStock, toggleItemStock } = useCafeStore();
  const menuItems = useMenuCatalog();
  const saveEdit = useMenuOverrideStore((state) => state.saveEdit);
  const addProduct = useMenuOverrideStore((state) => state.addProduct);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCat, setSelectedCat] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [stockPrompt, setStockPrompt] = useState<{ id: string; name: string; inStock: boolean } | null>(null);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [draft, setDraft] = useState({ name: "", description: "", price: "", categoryId: CATEGORIES[0].id as CategoryId });
  const pageSize = 15;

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

  const openEdit = (item: MenuItem) => {
    setEditingItem(item);
    setDraft({ name: item.name, description: item.description, price: String(item.price), categoryId: item.categoryId });
  };
  const saveProductDraft = () => {
    const price = Number(draft.price);
    if (!draft.name.trim() || !Number.isFinite(price) || price <= 0) return;
    const slug = draft.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (editingItem) {
      saveEdit(editingItem.id, { name: draft.name.trim(), description: draft.description.trim(), price, categoryId: draft.categoryId, slug });
      setEditingItem(null);
    } else {
      const id = `demo-${Date.now()}`;
      addProduct({ id, name: draft.name.trim(), slug, description: draft.description.trim(), price, categoryId: draft.categoryId, dietary: null, image: "/images/products/temporary-placeholder.svg", imageIsPlaceholder: true, isAvailable: true, customizationGroups: [] });
      setShowAddProduct(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Bar with Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-4 bg-white rounded-2xl border border-[#E8DCB8] shadow-xs">
        <div>
          <h2 className="font-serif text-xl font-bold text-[#2B1D14]">
            Menu &amp; Availability Manager
          </h2>
          <p className="text-xs text-[#7A5E38]">
            {menuItems.length} menu products · demo edits appear in the customer menu in this browser.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
        {/* Search */}
        <div className="relative min-w-0 w-full sm:min-w-[240px]">
          <Search className="w-4 h-4 text-[#9A7B4F] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search items..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#E8DCB8] outline-none bg-[#FAF7F2] focus:border-[#DD6B20]"
          />
        </div>
        <button type="button" onClick={() => { setDraft({ name: "", description: "", price: "", categoryId: CATEGORIES[0].id }); setShowAddProduct(true); }} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#D54F62] px-4 text-[10px] font-bold text-white"><Plus className="h-3.5 w-3.5" />Add product</button>
        </div>
      </div>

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
            <PremiumIcon name={cat.icon as PremiumIconName} className="h-7 w-7" />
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
                <th className="py-3 px-4 text-right">Availability</th>
                <th className="py-3 px-4 text-right">Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5EFE6]">
              {pageItems.map((item) => {
                const inStock = isItemInStock(item.id);

                return (
                  <tr
                    key={item.id}
                    className="hover:bg-[#FAF7F2]/50 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-[#F5EFE6] shrink-0 border border-[#E8DCB8]">
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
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
                    <td className="py-3 px-4 text-right"><button type="button" onClick={() => openEdit(item)} aria-label={`Edit ${item.name}`} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#eadbdd] px-2.5 text-[10px] font-semibold text-[#783C2D]"><Pencil className="h-3 w-3" />Edit</button></td>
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
      {stockPrompt && <div className="fixed inset-0 z-[120] grid place-items-center bg-[#301c1c]/45 p-3" onMouseDown={(event) => { if (event.target === event.currentTarget) setStockPrompt(null); }}><section role="dialog" aria-modal="true" aria-labelledby="stock-confirm-title" className="w-full max-w-sm rounded-2xl border border-[#f0e1e2] bg-white p-5 shadow-2xl"><div className="flex justify-between gap-3"><div><p className="text-[9px] font-bold uppercase tracking-wider text-[#D54F62]">Local inventory preview</p><h3 id="stock-confirm-title" className="mt-1 font-serif text-xl">{stockPrompt.inStock ? "Mark sold out?" : "Return to stock?"}</h3></div><button type="button" onClick={() => setStockPrompt(null)} aria-label="Close stock confirmation" className="grid h-8 w-8 place-items-center rounded-full hover:bg-[#FFF3F5]"><X className="h-4 w-4" /></button></div><p className="mt-2 text-xs text-[#846b65]">{stockPrompt.name} · this change only affects the local browser preview.</p><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setStockPrompt(null)} className="min-h-9 rounded-full border border-[#eadbdd] px-4 text-[10px] font-semibold">Cancel</button><button type="button" onClick={() => { toggleItemStock(stockPrompt.id); setStockPrompt(null); }} className="min-h-9 rounded-full bg-[#D54F62] px-4 text-[10px] font-bold text-white">Confirm preview change</button></div></section></div>}
      {(editingItem || showAddProduct) && (
        <div className="fixed inset-0 z-[120] grid place-items-center bg-[#301c1c]/45 p-3" onMouseDown={(event) => { if (event.target === event.currentTarget) { setEditingItem(null); setShowAddProduct(false); } }}>
          <section role="dialog" aria-modal="true" aria-labelledby="menu-edit-title" className="w-full max-w-lg space-y-3 rounded-2xl border border-[#f0e1e2] bg-white p-5 shadow-2xl">
            <div className="flex items-start justify-between"><div><p className="text-[9px] font-bold uppercase tracking-wider text-[#D54F62]">Saved local demo edit</p><h3 id="menu-edit-title" className="mt-1 font-serif text-xl text-[#492a25]">{editingItem ? "Edit menu product" : "Add menu product"}</h3></div><button type="button" onClick={() => { setEditingItem(null); setShowAddProduct(false); }} aria-label="Close product editor" className="grid h-8 w-8 place-items-center rounded-full hover:bg-[#FFF3F5]"><X className="h-4 w-4" /></button></div>
            <label className="block text-[10px] font-semibold text-[#73564f]">Product name<input autoFocus value={draft.name} onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} className="mt-1.5 h-10 w-full rounded-lg border border-[#eadbdd] px-3 text-xs" /></label>
            <label className="block text-[10px] font-semibold text-[#73564f]">Description<textarea value={draft.description} onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))} rows={3} className="mt-1.5 w-full rounded-lg border border-[#eadbdd] px-3 py-2 text-xs" /></label>
            <div className="grid gap-3 sm:grid-cols-2"><label className="block text-[10px] font-semibold text-[#73564f]">Price (₹)<input type="number" min="0.01" step="0.01" value={draft.price} onChange={(event) => setDraft((current) => ({ ...current, price: event.target.value }))} className="mt-1.5 h-10 w-full rounded-lg border border-[#eadbdd] px-3 text-xs" /></label><label className="block text-[10px] font-semibold text-[#73564f]">Category<select value={draft.categoryId} onChange={(event) => setDraft((current) => ({ ...current, categoryId: event.target.value as CategoryId }))} className="mt-1.5 h-10 w-full rounded-lg border border-[#eadbdd] bg-white px-3 text-xs">{CATEGORIES.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label></div>
            {!editingItem && <p className="rounded-xl bg-amber-50 p-3 text-[10px] text-amber-900">New products use a placeholder image and no extras. Add an approved image and options before production use.</p>}
            <div className="flex justify-end gap-2 pt-2"><button type="button" onClick={() => { setEditingItem(null); setShowAddProduct(false); }} className="min-h-10 rounded-full border border-[#eadbdd] px-4 text-[10px] font-semibold">Cancel</button><button type="button" onClick={saveProductDraft} disabled={!draft.name.trim() || !(Number(draft.price) > 0)} className="min-h-10 rounded-full bg-[#D54F62] px-4 text-[10px] font-bold text-white disabled:opacity-40">Save demo changes</button></div>
          </section>
        </div>
      )}
    </div>
  );
}
