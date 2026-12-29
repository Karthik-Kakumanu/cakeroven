export type CategoryId =
  | "cakes"
  | "soups"
  | "eggitarians"
  | "starters"
  | "veg-starters"
  | "nonveg-starters"
  | "seafood"
  | "sandwiches"
  | "garlic-bread"
  | "burgers"
  | "fried-chicken"
  | "pasta"
  | "wraps"
  | "maggi"
  | "pizza"
  | "noodles"
  | "fried-rice"
  | "shakes"
  | "beverages"
  | "desserts"
  | "pastries"
  | "biryani"
  | "coffee"
  | "tea"
  | "fries";

export interface Category {
  id: CategoryId;
  name: string;
  icon: string;
  description: string;
  itemCount: number;
}

export type DietaryType = "veg" | "non-veg" | "egg";

export interface CustomizationOption {
  id: string;
  name: string;
  price: number;
  dietary?: DietaryType | null;
  priceIsAbsolute?: boolean;
}

export interface CustomizationGroup {
  id: string;
  name: string;
  required: boolean;
  minSelections?: number;
  maxSelections?: number;
  priceMode?: "absolute" | "add-on";
  options: CustomizationOption[];
}

export interface MenuItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  originalPrice?: number;
  categoryId: CategoryId;
  dietary: DietaryType | null;
  image: string;
  imageIsPlaceholder?: boolean;
  variantImages?: Record<string, string>;
  plannedImagePath?: string;
  imageStatus?: string;
  sourceGroup?: string;
  sourcePage?: number;
  ingredientsAsPrinted?: string;
  rating?: number;
  reviewCount?: number;
  prepTimeMinutes?: number;
  calories?: number;
  isBestseller?: boolean;
  isRecommended?: boolean;
  isNew?: boolean;
  isSpicy?: boolean;
  isAvailable?: boolean;
  customizationGroups?: CustomizationGroup[];
}

export interface SelectedCustomization {
  groupId: string;
  groupName: string;
  selectedOptions: {
    id: string;
    name: string;
    price: number;
  }[];
}

export interface CartItem {
  cartItemId: string; // unique hash including customizations
  menuItem: MenuItem;
  quantity: number;
  selectedSize?: CustomizationOption;
  selectedCustomizations: SelectedCustomization[];
  specialInstructions?: string;
  itemTotal: number;
}

export type OrderStatus =
  | "placed"
  | "accepted"
  | "preparing"
  | "ready"
  | "assigned"
  | "picked-up"
  | "out-for-delivery"
  | "delivery-issue"
  | "delivered"
  | "completed"
  | "rejected"
  | "cancelled";

export type OrderType = "delivery" | "pickup";

export type PaymentMethod = "upi" | "card" | "wallet" | "cod";

export interface SavedAddress {
  id: string;
  tag: "Home" | "Work" | "Friends" | "Other";
  flat: string;
  street: string;
  landmark?: string;
  city: string;
  pincode: string;
  latitude?: number;
  longitude?: number;
  accuracyMeters?: number;
  locationSource?: "gps" | "area" | "map" | "search";
  isDefault?: boolean;
}

export interface CustomerInfo {
  name: string;
  phone: string;
  email?: string;
  deliveryAddress?: {
    street: string;
    flat: string;
    landmark?: string;
    city: string;
    pincode: string;
    latitude?: number;
    longitude?: number;
  };
}

export interface DeliveryPartner {
  name: string;
  phone: string;
  rating: number;
  deliveriesCount: number;
  vehicle: string;
  vehicleNumber: string;
  avatar: string;
  distanceKm: number;
  currentLat: number;
  currentLng: number;
}

export interface OrderReview {
  rating: number;
  tags: string[];
  comment?: string;
  createdAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  createdAt: string;
  status: OrderStatus;
  orderType: OrderType;
  customer: CustomerInfo;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  packagingFee: number;
  tax: number;
  discount: number;
  deliveryTip?: number;
  couponCode?: string;
  total: number;
  specialInstructions?: string;
  paymentMethod: PaymentMethod;
  estimatedDeliveryTime: string;
  rejectionReason?: string;
  deliveryPartner?: DeliveryPartner;
  deliveryPartnerLocation?: { latitude: number; longitude: number; accuracy?: number; updatedAt?: string };
  review?: OrderReview;
}

export interface Coupon {
  code: string;
  title: string;
  description: string;
  discountType: "percentage" | "flat";
  discountValue: number;
  minOrderValue: number;
  maxOrderValue?: number;
  maxDiscount?: number;
}

export interface SupportMessage {
  id: string;
  sender: "user" | "support";
  text: string;
  timestamp: string;
}
