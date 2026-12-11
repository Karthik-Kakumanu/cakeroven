# Backend integration requirements

The current frontend is not a production ordering or business-operations system. Before enabling real customer orders, connect these services:

1. **Identity and access** — server-side customer/admin/delivery authentication, role checks on every protected API, session rotation and account recovery. Hiding a route in React is not authorization.
2. **Catalog and stock** — canonical product/variant/customization IDs, prices, taxes, availability and audit history from a server. Validate all client totals server-side.
3. **Orders** — atomic order creation, idempotency keys, coupon validation, confirmed delivery fee/tax rules, immutable price snapshots and status history.
4. **Phone verification** — an OTP provider with rate limits, expiry, abuse controls and server validation. Never expose a locally generated OTP in production.
5. **Payments** — approved payment gateway, server-side order/payment verification and webhook signature validation. Never store card/UPI credentials or mark a payment paid from a browser callback alone.
6. **Delivery coverage** — verify the configured Google Place ID and returned coordinates with Google Places; then implement server-side coverage checks using the verified store geometry and customer geocoding. Document straight-line vs road-distance policy.
7. **Dispatch and tracking** — authenticated staff/partner APIs, privacy-filtered order assignment, signed status updates, customer-safe tracking and issue handling.
8. **Bookings, reviews and rewards** — persistent enquiry workflow and consent, verified-purchase reviews/moderation, and integration with the existing Sweet Club source of truth. Do not create balances from frontend demo state.
9. **Content and admin audit** — persistent CMS, role/permission matrix, input validation, audit logs and backups. Admin actions must be authorized and recorded server-side.
10. **Operations** — secrets management, monitoring, error reporting, retention/consent policies, rate limiting, backups, incident response and staging/production separation.

Until these are connected and reviewed, demo pages must remain clearly labeled and real ordering must remain disabled.
