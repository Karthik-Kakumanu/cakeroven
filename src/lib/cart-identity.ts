import type { CustomizationOption, SelectedCustomization } from "@/types/cafe";

/** Stable internal key; quantity is intentionally stored separately from configuration identity. */
export function buildCartItemIdentity(
  menuItemId: string,
  selectedSize?: CustomizationOption,
  customizations: SelectedCustomization[] = [],
  specialInstructions = "",
): string {
  const groups = customizations
    .map((group) => [group.groupId, group.selectedOptions.map((option) => option.id).sort()])
    .sort(([groupA], [groupB]) => String(groupA).localeCompare(String(groupB)));
  return JSON.stringify([menuItemId, selectedSize?.id ?? null, groups, specialInstructions.trim()]);
}
