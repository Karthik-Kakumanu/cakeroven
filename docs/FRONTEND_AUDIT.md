# Cake Roven frontend audit

## Scope and existing structure

This is an existing Next.js 14 App Router application with Zustand browser persistence, a customer-facing bakery/café website, and a local admin preview. The working catalog remains in `src/data/official-menu.json`; frontend availability and admin controls are browser state, not a connected order or inventory service.

Routes currently present: `/`, `/menu`, `/cakes`, `/cart`, `/orders`, `/profile`, `/login`, `/search`, `/reviews`, `/rewards`, `/our-story`, `/party-hall`, `/explore-cafe`, `/delivery`, `/admin`, and `/offline`, plus generated `/robots.txt` and `/sitemap.xml`.

## Catalog integrity snapshot

- 236 source menu products across 18 source categories.
- No missing base prices or duplicate product IDs in the source catalog at the time of the audit.
- 24 products have size/variant pricing.
- 106 generated product-image mappings were present; five additional soup image files were awaiting approval. The existing mapping assets were unique at audit time.
- Product descriptions, dietary facts, ratings, preparation times and customization prices are incomplete in source data. The UI must not infer these as verified facts.

Counts describe the checked-in source data, not live inventory. They should be refreshed if the catalog changes.

## Existing behavior and limits

- Cart, saved addresses, favorites and demo order history are stored in this browser. They do not synchronize across devices.
- The admin and delivery views are local previews. Client-side controls do not provide authorization or staff dispatch.
- No production order API, customer authentication/OTP provider, payment gateway, inventory service, delivery partner API, review submission service or rewards-balance API is configured.
- The configured Google Place ID and coordinates have not been verified with Google Places. Live delivery eligibility therefore remains disabled; browser radius calculations are demo-only.
- Party Hall uses an enquiry handoff and illustrative image; it does not confirm a booking.
- Café interior scenes marked illustrative are temporary demo images, not documentation of the actual building.
- ESLint is not configured in this project; `npm run lint` opens Next.js's interactive setup and cannot run unattended without an ESLint config/dependencies.
