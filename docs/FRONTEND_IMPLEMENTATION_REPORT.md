# Frontend implementation report

## Completed in this completion pass

- Added stable cart-line identity based on product, chosen variant, normalized options and notes. Price calculations use integer paise and reject invalid prices/quantities.
- Product option dialogs now require a deliberate choice when multiple variants or required customizations exist. Optional preparation notes are limited and clearly subject to feasibility.
- Configured items can be edited as individual cart lines; quantity controls expose accessible labels and touch-sized targets.
- Disabled unsupported pickup, prevented invalid order-status transitions, and made order progress explicitly browser-demo content. Delivery operations avoid exposing customer details and require backend authorization before production use.
- Checkout now avoids substituting the store's coordinates for a customer's missing pin. Browser verification and the demo code are clearly identified as simulation; production order placement is disabled until real services exist.
- Party Hall enquiry content avoids invented packages/capacity/booking confirmations and uses an explicit message handoff.
- Added a local offline page/status notice, production-only public-page service-worker caching, a supported install prompt, and metadata/noindex handling for account and operations routes.
- Improved profile saved-address defaulting and edit entry point; address data remains local to the browser.

## Preserved

- The existing 236-item official menu, existing homepage and approved Cake Atelier/miniature café experiences, original logo asset, coupons and routes.
- Existing customer-facing cart and rewards structures. No fake rewards balance, live review count, payment success, or staff/driver activity is introduced.

## Demo-only / incomplete

- Admin statistics, store availability, menu stock toggles, orders and delivery status are browser preview state and are not authoritative business data.
- Authentication, OTP, checkout submission, payments, refunds, delivery dispatch/tracking, booking confirmations and admin permissions require server integration.
- Google Places verification has not been performed; live delivery should not be enabled until the configured Place ID geometry is checked.
- Some menu item photos, ingredient descriptions, dietary classifications and approved option pricing need owner-supplied source data.

See `BACKEND_INTEGRATION_REQUIREMENTS.md` and `OWNER_CONFIRMATION_REQUIRED.md` before enabling production ordering.
