# Cake Roven production operations

## Deployment order

1. Deploy the application to a separate Hostinger staging site first, using a separate staging database and staging secrets.
2. Run the database migrations in staging and verify `GET /api/health/db` returns `{"ok":true,"database":"connected"}`.
3. Run the checkout and order-status flow in staging: customer order → admin acceptance → rider assignment → rider delivery → customer update.
4. Promote the same commit to the production deployment. Never point staging at the production database.
5. Recheck `/api/health/db`, `/api/admin/orders`, `/api/store-settings`, `/api/admin/menu`, and `/api/delivery/orders` after the production restart.

## Hostinger database settings

The application server uses the Hostinger database host shown in the database panel, normally the `DB_HOST` value (for this site it has been `srv677.hstgr.io`), port `3306`, database name, username, and password. The application does not need Hostinger's **External connections → Allow IP** for an application hosted on the same Hostinger account. Enable an external IP only for a trusted backup/administration machine, and remove it afterward.

## Backups

Enable Hostinger's scheduled website/database backups in the Hostinger panel. This is the primary production backup because Hostinger can reach its internal database without exposing MySQL publicly.

For an additional encrypted/off-host backup, run `scripts/backup-database.ps1` from a trusted machine with the five `DB_*` environment variables set and a temporary allowlisted IP. Store the resulting SQL outside the repository, then remove the allowlisted IP. Do not commit `.env` files or SQL backups.

## Data ownership

Customer profiles, saved addresses, order records, order status, delivery assignments, and GPS updates are server-authoritative MySQL data. The order Zustand store is memory-only and is not persisted to browser storage. The cart may remain device-local until checkout because it is a temporary pre-order draft; checkout writes the final order to MySQL.

## Release gate

Run `npm.cmd run lint`, `npm.cmd run build`, `npm.cmd run test:pricing`, and `npm.cmd run test:cart` before every production deployment. A green local build does not prove Hostinger runtime health; always check the production health endpoint and runtime logs after deployment.
