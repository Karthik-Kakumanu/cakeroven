/** Single source of truth for the customer-facing Cake Roven store location and delivery policy. */
export const STORE_CONFIG = {
  storeName: "Cake Roven",
  address: "3, Lakshmipuram Main Rd, Brindavan Gardens, Guntur, Andhra Pradesh 522006, India",
  city: "Guntur",
  state: "Andhra Pradesh",
  pinCode: "522006",
  latitude: 16.3135,
  longitude: 80.42086,
  googlePlaceId: "ChIJw9c7Brh1SjoRkTiJl1zbsqI",
  // The store owner supplied this exact Google Maps location.
  googlePlaceVerified: true,
  phone: "+919985895175",
  email: "cakeroven@gmail.com",
  deliveryRadiusKm: 7,
  deliveryHours: "10:00 AM – 10:00 PM",
  freeDeliveryThreshold: 500,
  standardDeliveryCharge: 100,
  // Pickup is not listed in verified business configuration; keep disabled until the owner confirms it.
  pickupEnabled: false,
  prepaidOnly: true,
  cashOnDelivery: false,
} as const;

/** GST is charged as CGST 2.5% + SGST 2.5% on the item subtotal. */
export const TAX_POLICY = {
  confirmed: true,
  rateBasisPoints: 500 as number | null,
  cgstRateBasisPoints: 250,
  sgstRateBasisPoints: 250,
  includedInMenuPrices: false,
} as const;

// Exact Google Maps location supplied by the store owner.
export const STORE_MAP_URL = "https://maps.app.goo.gl/e2YnocJDe18idenQA";
export const STORE_DIRECTIONS_URL = STORE_MAP_URL;
