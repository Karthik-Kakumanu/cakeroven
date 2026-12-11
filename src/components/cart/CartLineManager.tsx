"use client";

import { CartItem, MenuItem } from "@/types/cafe";
import { formatINR } from "@/lib/utils";
import { Minus, Plus, X } from "lucide-react";

interface CartLineManagerProps {
  product: MenuItem;
  lines: CartItem[];
  currentUnitPrice: (line: CartItem) => number;
  isAvailable: boolean;
  onQuantity: (cartItemId: string, delta: number) => void;
  onEdit: (item: MenuItem, line: CartItem) => void;
  onNewConfiguration: (item: MenuItem) => void;
  onClose: () => void;
}

export function CartLineManager({ product, lines, currentUnitPrice, isAvailable, onQuantity, onEdit, onNewConfiguration, onClose }: CartLineManagerProps) {
  return <div className="fixed inset-0 z-[90] flex items-end justify-center bg-[#301d22]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section role="dialog" aria-modal="true" aria-labelledby="manage-selections-title" className="w-full max-w-lg rounded-t-[1.5rem] border border-[#f0e1e2] bg-white p-4 shadow-2xl sm:rounded-[1.5rem] sm:p-5">
      <header className="flex items-start justify-between gap-3"><div><p className="text-[9px] font-bold uppercase tracking-[.16em] text-[#D54F62]">Cart selections</p><h2 id="manage-selections-title" className="mt-1 font-serif text-xl text-[#783C2D]">Manage Your Selections</h2><p className="mt-1 text-xs text-[#846b65]">Each row is a separate configured item. Quantity changes apply to that row.</p></div><button type="button" onClick={onClose} aria-label="Close selections" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#f0e1e2] text-[#783C2D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]"><X className="h-4 w-4" /></button></header>
      <div className="mt-4 max-h-[55dvh] space-y-3 overflow-y-auto">
        {lines.map((line) => {
          const currentPrice = currentUnitPrice(line);
          const storedPrice = line.itemTotal / line.quantity;
          const priceChanged = Math.round(currentPrice * 100) !== Math.round(storedPrice * 100);
          const choices = [line.selectedSize?.name, ...line.selectedCustomizations.flatMap((group) => group.selectedOptions.map((option) => option.name)), line.specialInstructions?.trim() ? "Special instructions" : ""].filter(Boolean);
          return <article key={line.cartItemId} className="rounded-2xl border border-[#f0e5e3] bg-[#fffdfc] p-3">
            <div className="flex items-start justify-between gap-3"><div className="min-w-0"><h3 className="text-sm font-semibold text-[#563a35]">{line.menuItem.name}</h3><p className="mt-1 text-[10px] leading-4 text-[#846b65]">{choices.length ? choices.join(" · ") : "Standard selection"}</p><p className="mt-1 text-[10px] text-[#846b65]">{formatINR(storedPrice)} each · Line total {formatINR(line.itemTotal)}</p></div><div className="flex h-10 shrink-0 items-center rounded-xl border border-[#eadfda] bg-white p-0.5"><button type="button" onClick={() => onQuantity(line.cartItemId, -1)} aria-label={`Decrease ${line.menuItem.name} quantity`} className="grid h-9 w-9 place-items-center rounded-lg text-[#783C2D] hover:bg-[#FFF3F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]"><Minus className="h-4 w-4" /></button><span className="min-w-6 text-center text-xs font-bold text-[#783C2D]" aria-live="polite">{line.quantity}</span><button type="button" onClick={() => onQuantity(line.cartItemId, 1)} disabled={!isAvailable || priceChanged} aria-label={`Repeat ${line.menuItem.name} configuration`} className="grid h-9 w-9 place-items-center rounded-lg text-[#783C2D] hover:bg-[#FFF3F5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] disabled:cursor-not-allowed disabled:opacity-40"><Plus className="h-4 w-4" /></button></div></div>
            {priceChanged && <p role="status" className="mt-2 rounded-lg bg-amber-50 px-2.5 py-2 text-[10px] leading-4 text-amber-900">Current menu price is {formatINR(currentPrice)} each; this cart line uses {formatINR(storedPrice)}. Review the price before repeating or saving changes.</p>}
            <button type="button" onClick={() => onEdit(product, line)} className="mt-2 min-h-10 rounded-lg border border-[#ead3d6] px-3 text-[10px] font-semibold text-[#9c4350] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]">{priceChanged ? "Review price and edit" : "Edit this selection"}</button>
          </article>;
        })}
      </div>
      <div className="mt-4 flex flex-wrap justify-between gap-2 border-t border-[#f0e5e3] pt-3"><button type="button" onClick={() => onNewConfiguration(product)} className="min-h-11 rounded-xl bg-[#D54F62] px-4 text-xs font-bold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62] focus-visible:ring-offset-2">Customize a New Item</button><button type="button" onClick={onClose} className="min-h-11 rounded-xl border border-[#ead3d6] px-4 text-xs font-semibold text-[#783C2D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D54F62]">Done</button></div>
    </section>
  </div>;
}
