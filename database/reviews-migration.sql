-- Customer order reviews persisted from delivered/completed orders.
-- Run after database/schema.sql (also auto-created if missing by the API).

CREATE TABLE IF NOT EXISTS order_reviews (
  id CHAR(36) PRIMARY KEY,
  order_id CHAR(36) NOT NULL UNIQUE,
  order_number VARCHAR(32) NOT NULL,
  customer_id CHAR(36) NULL,
  customer_name VARCHAR(160) NOT NULL,
  customer_phone VARCHAR(32) NOT NULL,
  rating TINYINT UNSIGNED NOT NULL,
  tags JSON NULL,
  comment TEXT NULL,
  items_summary VARCHAR(500) NULL,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_order_reviews_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  INDEX idx_order_reviews_published_created (is_published, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
