# Cake Roven — Premium Artisan Café Food Ordering PWA

A mobile-first Progressive Web Application (PWA) designed and built exclusively for **Cake Roven**, an artisan café & bakehouse located in Indiranagar, Bengaluru.

The platform provides a consumer ordering experience on par with Swiggy and Zomato, paired with a brand-forward aesthetic featuring warm ivory tones, espresso-brown typography, rich caramel/amber accents, and stone-baked bakery photography.

---

## ☕ Key Highlights

- **Mobile-First PWA**: Installable on iOS and Android devices, standalone app manifest, responsive from 320px phones through 1920px desktops.
- **Strictly Food Ordering**: Built purely for online takeaway and doorstep delivery (no table reservations, no QR code table ordering, and no restaurant marketplace).
- **Zustand Reactive State**: Cart persistence with item customization hashing (sizes, milk types, sweetness, signature add-ons, chef instructions) and instant bill calculation with GST and coupons.
- **Interactive Kitchen Tracker**: 5-stage live status workflow (`Order Placed` ➔ `Order Accepted` ➔ `Preparing in Kitchen` ➔ `Ready / Out for Delivery` ➔ `Delivered / Completed`) with integrated simulation fast-forwarding.
- **Dedicated Staff Dashboard (`/admin`)**: Kitchen dispatch controls to accept, mark preparing, and complete orders; real-time menu item stock availability toggles (`In Stock` / `Sold Out`); sales analytics; and operating settings.
- **Explicit Demo Order Simulation**: Transparent client demonstration mode with simulated UPI, Card, and COD payment options.

---

## 🎨 Design System & Palette

- **Warm Ivory Backgrounds**: `#FAF7F2`, `#FFFDF9`, `#F5EFE6`
- **Espresso Brown Typography**: `#2B1D14`, `#3D2A17`, `#1A1009`
- **Rich Caramel & Amber Accents**: `#DD6B20`, `#C05621`, `#D69E2E`, `#B89B6C`
- **Typography**: Playfair Display (Serif Headings) & Outfit (Modern Sans Body)

---

## 📱 Navigation & Routes

- `/` — Branded Homepage (hero carousel, promo codes, category pills, bestsellers, combos, recommended dishes)
- `/menu` — Dedicated Food Menu (category navigation, live search, veg/non-veg filter, price sorting)
- `/cart` — Full Order Basket & Itemized Bill with coupon engine
- `/orders` — Live Kitchen Tracker & past order history with 1-click reorder
- `/admin` — Café Staff Portal (Live Orders, Order Audit History, Menu Stock Manager, Sales Analytics, Café Settings)

---

## 🚀 Running the Project

```bash
# Development mode
npm run dev

# Optimized production build
npm run build

# Start production server
npm run start
```

## Location configuration

Delivery-location and live-rider maps use MapLibre GL JS with OpenFreeMap's Liberty style and do not require a Google Maps API key. OpenFreeMap displays map tiles; the existing server-side Nominatim integration provides address search and reverse geocoding. Guntur locality suggestions work immediately while explicit address searches run, and address fields remain available when geocoding is slow. Saved pins and the selected address persist for reuse at checkout. Keep map attribution visible and use address search deliberately rather than as autocomplete. Nominatim requests are cached and spaced at least one second apart per server process; deployments with multiple instances need a shared rate limiter or an approved/self-hosted geocoder.
