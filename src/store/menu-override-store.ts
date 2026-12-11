import { useMemo } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { MENU_ITEMS } from "@/data/cake-roven-menu";
import type { MenuItem } from "@/types/cafe";

type MenuEdits = Record<string, Partial<MenuItem>>;
interface MenuOverrideState {
  edits: MenuEdits;
  additions: MenuItem[];
  saveEdit: (id: string, edit: Partial<MenuItem>) => void;
  addProduct: (product: MenuItem) => void;
  resetEdit: (id: string) => void;
}

export const useMenuOverrideStore = create<MenuOverrideState>()(
  persist(
    (set) => ({
      edits: {},
      additions: [],
      saveEdit: (id, edit) =>
        set((state) => ({ edits: { ...state.edits, [id]: { ...state.edits[id], ...edit } } })),
      addProduct: (product) => set((state) => ({ additions: [product, ...state.additions] })),
      resetEdit: (id) =>
        set((state) => {
          const edits = { ...state.edits };
          delete edits[id];
          return { edits };
        }),
    }),
    { name: "cakeroven-menu-demo-edits", version: 1 },
  ),
);

export function useMenuCatalog(): MenuItem[] {
  const edits = useMenuOverrideStore((state) => state.edits);
  const additions = useMenuOverrideStore((state) => state.additions);
  return useMemo(() => {
    const hasEdits = Object.keys(edits).length > 0;
    if (!hasEdits && additions.length === 0) return MENU_ITEMS;
    const base = hasEdits
      ? MENU_ITEMS.map((item) => (edits[item.id] ? { ...item, ...edits[item.id] } : item))
      : MENU_ITEMS;
    return additions.length > 0 ? base.concat(additions) : base;
  }, [edits, additions]);
}
