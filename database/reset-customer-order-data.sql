-- Cake Roven: safe fresh-start reset
--
-- IMPORTANT: This permanently deletes customer profiles, saved addresses,
-- favorites, OTPs, orders, order items/history, loyalty transactions,
-- enquiries, bookings, delivery locations/assignments, and audit records.
-- It intentionally preserves categories, menu items, customizations, coupons,
-- store settings, media assets, and delivery-partner credentials.
--
-- Before running in Hostinger phpMyAdmin:
--   1. Export a full database backup.
--   2. Confirm you are connected to the Cake Roven production database.
--   3. Run this file once, then verify the row counts below.
--
-- This file is not executed by the application and has no public API route.

START TRANSACTION;
SET FOREIGN_KEY_CHECKS = 0;

DELETE FROM order_status_history;
DELETE FROM order_items;
DELETE FROM orders;
DELETE FROM customer_favorites;
DELETE FROM customer_addresses;
DELETE FROM customer_otp_codes;
DELETE FROM loyalty_transactions;
DELETE FROM cake_enquiries;
DELETE FROM party_bookings;
DELETE FROM customers;
DELETE FROM admin_audit_log;

SET FOREIGN_KEY_CHECKS = 1;
COMMIT;

-- Verification: every result should be 0 after the reset.
SELECT
  (SELECT COUNT(*) FROM customers) AS customers,
  (SELECT COUNT(*) FROM customer_addresses) AS addresses,
  (SELECT COUNT(*) FROM orders) AS orders,
  (SELECT COUNT(*) FROM order_items) AS order_items,
  (SELECT COUNT(*) FROM order_status_history) AS order_status_history,
  (SELECT COUNT(*) FROM cake_enquiries) AS cake_enquiries,
  (SELECT COUNT(*) FROM party_bookings) AS party_bookings,
  (SELECT COUNT(*) FROM loyalty_transactions) AS loyalty_transactions;
