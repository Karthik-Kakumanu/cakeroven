-- Account-owned favourites. Import once in Hostinger phpMyAdmin.
CREATE TABLE IF NOT EXISTS customer_favorites (
  customer_id CHAR(36) NOT NULL,
  menu_item_id VARCHAR(100) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (customer_id, menu_item_id),
  CONSTRAINT fk_customer_favorites_customer FOREIGN KEY (customer_id)
    REFERENCES customers(id) ON DELETE CASCADE,
  INDEX idx_customer_favorites_customer (customer_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
