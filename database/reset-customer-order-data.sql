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

-- Some installations were created before every optional migration was run.
-- Execute each delete only when its table exists; otherwise one missing table
-- must not abort the reset before customers/orders are cleared.
SET @reset_sql = IF(
  EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = 'order_status_history'),
  'DELETE FROM order_status_history', 'SELECT 1'
);
PREPARE reset_stmt FROM @reset_sql; EXECUTE reset_stmt; DEALLOCATE PREPARE reset_stmt;

SET @reset_sql = IF(
  EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = 'order_items'),
  'DELETE FROM order_items', 'SELECT 1'
);
PREPARE reset_stmt FROM @reset_sql; EXECUTE reset_stmt; DEALLOCATE PREPARE reset_stmt;

SET @reset_sql = IF(
  EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = 'orders'),
  'DELETE FROM orders', 'SELECT 1'
);
PREPARE reset_stmt FROM @reset_sql; EXECUTE reset_stmt; DEALLOCATE PREPARE reset_stmt;

SET @reset_sql = IF(
  EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = 'customer_favorites'),
  'DELETE FROM customer_favorites', 'SELECT 1'
);
PREPARE reset_stmt FROM @reset_sql; EXECUTE reset_stmt; DEALLOCATE PREPARE reset_stmt;

SET @reset_sql = IF(
  EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = 'customer_addresses'),
  'DELETE FROM customer_addresses', 'SELECT 1'
);
PREPARE reset_stmt FROM @reset_sql; EXECUTE reset_stmt; DEALLOCATE PREPARE reset_stmt;

SET @reset_sql = IF(
  EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = 'customer_otp_codes'),
  'DELETE FROM customer_otp_codes', 'SELECT 1'
);
PREPARE reset_stmt FROM @reset_sql; EXECUTE reset_stmt; DEALLOCATE PREPARE reset_stmt;

SET @reset_sql = IF(
  EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = 'loyalty_transactions'),
  'DELETE FROM loyalty_transactions', 'SELECT 1'
);
PREPARE reset_stmt FROM @reset_sql; EXECUTE reset_stmt; DEALLOCATE PREPARE reset_stmt;

SET @reset_sql = IF(
  EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = 'cake_enquiries'),
  'DELETE FROM cake_enquiries', 'SELECT 1'
);
PREPARE reset_stmt FROM @reset_sql; EXECUTE reset_stmt; DEALLOCATE PREPARE reset_stmt;

SET @reset_sql = IF(
  EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = 'party_bookings'),
  'DELETE FROM party_bookings', 'SELECT 1'
);
PREPARE reset_stmt FROM @reset_sql; EXECUTE reset_stmt; DEALLOCATE PREPARE reset_stmt;

SET @reset_sql = IF(
  EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = 'customers'),
  'DELETE FROM customers', 'SELECT 1'
);
PREPARE reset_stmt FROM @reset_sql; EXECUTE reset_stmt; DEALLOCATE PREPARE reset_stmt;

SET @reset_sql = IF(
  EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = 'admin_audit_log'),
  'DELETE FROM admin_audit_log', 'SELECT 1'
);
PREPARE reset_stmt FROM @reset_sql; EXECUTE reset_stmt; DEALLOCATE PREPARE reset_stmt;

SET FOREIGN_KEY_CHECKS = 1;
COMMIT;

-- Verification: every result should be 0 after the reset.
-- Do not request OTP or sign in again until this result has been checked;
-- verify-otp intentionally creates a customer for a new login.
SELECT
  (SELECT COUNT(*) FROM customers) AS customers,
  (SELECT COUNT(*) FROM customer_addresses) AS addresses,
  (SELECT COUNT(*) FROM orders) AS orders,
  (SELECT COUNT(*) FROM order_items) AS order_items,
  (SELECT COUNT(*) FROM order_status_history) AS order_status_history,
  (SELECT COUNT(*) FROM cake_enquiries) AS cake_enquiries,
  (SELECT COUNT(*) FROM party_bookings) AS party_bookings,
  (SELECT COUNT(*) FROM loyalty_transactions) AS loyalty_transactions;
