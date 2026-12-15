-- Adds optional DOB storage for the protected admin customer directory.
-- Safe to run more than once in Hostinger phpMyAdmin.
SET @has_dob := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'customers' AND COLUMN_NAME = 'dob'
);
SET @sql := IF(@has_dob = 0, 'ALTER TABLE customers ADD COLUMN dob DATE NULL AFTER email', 'SELECT 1');
PREPARE customer_profile_stmt FROM @sql;
EXECUTE customer_profile_stmt;
DEALLOCATE PREPARE customer_profile_stmt;
