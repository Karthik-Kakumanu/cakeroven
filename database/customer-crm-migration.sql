-- Persistent CRM identity and loyalty snapshot for Cake Roven customers.
SET @db := DATABASE();
SET @sql := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=@db AND TABLE_NAME='customers' AND COLUMN_NAME='crm_customer_id')=0, 'ALTER TABLE customers ADD COLUMN crm_customer_id VARCHAR(120) NULL AFTER phone', 'SELECT 1'); PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;
SET @sql := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=@db AND TABLE_NAME='customers' AND COLUMN_NAME='crm_member_code')=0, 'ALTER TABLE customers ADD COLUMN crm_member_code VARCHAR(120) NULL AFTER crm_customer_id', 'SELECT 1'); PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;
SET @sql := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=@db AND TABLE_NAME='customers' AND COLUMN_NAME='loyalty_stamps')=0, 'ALTER TABLE customers ADD COLUMN loyalty_stamps INT UNSIGNED NOT NULL DEFAULT 0', 'SELECT 1'); PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;
SET @sql := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=@db AND TABLE_NAME='customers' AND COLUMN_NAME='loyalty_rewards')=0, 'ALTER TABLE customers ADD COLUMN loyalty_rewards INT UNSIGNED NOT NULL DEFAULT 0', 'SELECT 1'); PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;
SET @sql := IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=@db AND TABLE_NAME='customers' AND COLUMN_NAME='loyalty_last_synced_at')=0, 'ALTER TABLE customers ADD COLUMN loyalty_last_synced_at DATETIME NULL', 'SELECT 1'); PREPARE s FROM @sql; EXECUTE s; DEALLOCATE PREPARE s;
CREATE TABLE IF NOT EXISTS loyalty_transactions (
  id CHAR(36) PRIMARY KEY,
  customer_id CHAR(36) NOT NULL,
  external_transaction_id VARCHAR(160) NULL,
  transaction_type VARCHAR(40) NOT NULL,
  stamp_delta INT NOT NULL DEFAULT 0,
  reward_delta INT NOT NULL DEFAULT 0,
  metadata JSON NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_loyalty_external_transaction (external_transaction_id),
  INDEX idx_loyalty_customer_created (customer_id, created_at),
  CONSTRAINT fk_loyalty_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
);
