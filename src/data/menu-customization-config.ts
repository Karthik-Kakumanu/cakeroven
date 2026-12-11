import { CategoryId, DietaryType, MenuItem } from "@/types/cafe";

export interface ConfiguredAddOnOption {
  id: string;
  name: string;
  price: number | null;
  dietary?: DietaryType;
  availability: "pending-confirmation";
}

export interface ConfiguredAddOnGroup {
  id: string;
  name: string;
  maxSelections?: number;
  options: ConfiguredAddOnOption[];
}

const pendingOption = (
  id: string,
  name: string,
  dietary?: DietaryType,
): ConfiguredAddOnOption => ({
  id,
  name,
  price: null,
  ...(dietary ? { dietary } : {}),
  availability: "pending-confirmation",
});

/**
 * Proposed additions are intentionally unavailable until Cake Roven confirms
 * both price and availability. Category defaults only apply where relevant.
 */
const CATEGORY_ADD_ON_DEFAULTS: Partial<Record<CategoryId, ConfiguredAddOnGroup[]>> = {
  pizza: [{
    id: "pizza-toppings-pending",
    name: "Additional toppings",
    maxSelections: 4,
    options: [
      pendingOption("extra-cheese", "Extra cheese", "veg"),
      pendingOption("paneer", "Paneer", "veg"),
      pendingOption("chicken", "Chicken", "non-veg"),
      pendingOption("sauces", "Sauce selection"),
    ],
  }],
  pasta: [{
    id: "pasta-extras-pending",
    name: "Additional ingredients",
    maxSelections: 5,
    options: [
      pendingOption("extra-cheese", "Extra cheese", "veg"),
      pendingOption("cream", "Cream", "veg"),
      pendingOption("paneer", "Paneer", "veg"),
      pendingOption("chicken", "Chicken", "non-veg"),
      pendingOption("sauces", "Sauce selection"),
    ],
  }],
  burgers: [{
    id: "burger-extras-pending",
    name: "Additional ingredients",
    maxSelections: 4,
    options: [
      pendingOption("extra-cheese", "Extra cheese", "veg"),
      pendingOption("paneer", "Paneer", "veg"),
      pendingOption("chicken", "Chicken", "non-veg"),
      pendingOption("sauces", "Sauce selection"),
    ],
  }],
  "veg-starters": [{
    id: "veg-starter-extras-pending",
    name: "Additional ingredients",
    maxSelections: 3,
    options: [
      pendingOption("extra-cheese", "Extra cheese", "veg"),
      pendingOption("paneer", "Paneer", "veg"),
      pendingOption("sauces", "Sauce selection"),
    ],
  }],
  "nonveg-starters": [{
    id: "nonveg-starter-extras-pending",
    name: "Additional ingredients",
    maxSelections: 3,
    options: [
      pendingOption("chicken", "Chicken", "non-veg"),
      pendingOption("sauces", "Sauce selection"),
      pendingOption("toppings", "Toppings"),
    ],
  }],
  "fried-chicken": [{
    id: "fried-chicken-sauces-pending",
    name: "Sauces & toppings",
    maxSelections: 3,
    options: [
      pendingOption("sauces", "Sauce selection"),
      pendingOption("toppings", "Toppings"),
    ],
  }],
  shakes: [{
    id: "shake-extras-pending",
    name: "Additional ingredients",
    maxSelections: 2,
    options: [pendingOption("cream", "Cream", "veg")],
  }],
  desserts: [{
    id: "dessert-extras-pending",
    name: "Additional ingredients",
    maxSelections: 3,
    options: [
      pendingOption("cream", "Cream", "veg"),
      pendingOption("extra-cheese", "Extra cheese", "veg"),
    ],
  }],
};

/** Product-ID overrides take precedence over category defaults. */
const PRODUCT_ADD_ON_OVERRIDES: Record<string, ConfiguredAddOnGroup[]> = {};

export function getPendingAddOnGroups(item: MenuItem): ConfiguredAddOnGroup[] {
  const groups = PRODUCT_ADD_ON_OVERRIDES[item.id] ?? CATEGORY_ADD_ON_DEFAULTS[item.categoryId] ?? [];
  return groups.map((group) => ({
    ...group,
    options: group.options.filter((option) =>
      !option.dietary || !item.dietary || item.dietary === option.dietary
    ),
  }));
}
