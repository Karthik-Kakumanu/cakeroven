  -- Permanent deletion requested for customer phone 7901311317.
-- Run this in the u286904385_cakeroven_main database only.
START TRANSACTION;

SET @target_customer_id := (
  SELECT id FROM customers WHERE phone = '7901311317' LIMIT 1
);

-- Remove records that are not covered by cascading foreign keys.
DELETE FROM order_reviews
WHERE order_id IN (SELECT id FROM orders WHERE customer_id = @target_customer_id);

DELETE FROM order_items
WHERE order_id IN (SELECT id FROM orders WHERE customer_id = @target_customer_id);

DELETE FROM order_status_history
WHERE order_id IN (SELECT id FROM orders WHERE customer_id = @target_customer_id);

DELETE FROM orders
WHERE customer_id = @target_customer_id;

DELETE FROM cake_enquiries WHERE customer_id = @target_customer_id;
DELETE FROM party_bookings WHERE customer_id = @target_customer_id;
DELETE FROM customer_addresses WHERE customer_id = @target_customer_id;
DELETE FROM customer_favorites WHERE customer_id = @target_customer_id;
DELETE FROM loyalty_transactions WHERE customer_id = @target_customer_id;
DELETE FROM customer_otp_codes WHERE phone = '7901311317';
DELETE FROM customers WHERE id = @target_customer_id;

COMMIT;
