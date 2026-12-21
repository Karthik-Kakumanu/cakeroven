-- Adds optional customer profile avatar storage.
-- Safe to import more than once in Hostinger phpMyAdmin.
SET @has_avatar := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'customers' AND COLUMN_NAME = 'avatar'
);
SET @sql := IF(@has_avatar = 0, 'ALTER TABLE customers ADD COLUMN avatar VARCHAR(32) NULL AFTER dob', 'SELECT 1');
PREPARE customer_avatar_stmt FROM @sql;
EXECUTE customer_avatar_stmt;
DEALLOCATE PREPARE customer_avatar_stmt;
