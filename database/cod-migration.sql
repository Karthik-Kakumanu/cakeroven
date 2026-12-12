-- Run once in Hostinger phpMyAdmin after the main schema.
ALTER TABLE orders MODIFY payment_method ENUM('upi', 'card', 'wallet', 'cod') NOT NULL;
