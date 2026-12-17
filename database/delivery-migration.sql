  -- Production delivery foundation. Run once after schema.sql.

CREATE TABLE IF NOT EXISTS delivery_partners (
  id CHAR(36) PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  phone VARCHAR(32) NOT NULL UNIQUE,
  username VARCHAR(80) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  vehicle_type VARCHAR(80) NULL,
  vehicle_number VARCHAR(40) NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_latitude DECIMAL(10,7) NULL,
  last_longitude DECIMAL(10,7) NULL,
  last_accuracy_meters DECIMAL(10,2) NULL,
  last_location_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_delivery_partners_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE orders ADD COLUMN delivery_partner_id CHAR(36) NULL AFTER customer_id;
ALTER TABLE orders ADD COLUMN delivery_eta_minutes SMALLINT UNSIGNED NULL AFTER estimated_delivery_time;
ALTER TABLE orders ADD CONSTRAINT fk_orders_delivery_partner FOREIGN KEY (delivery_partner_id) REFERENCES delivery_partners(id) ON DELETE SET NULL;
ALTER TABLE orders ADD INDEX idx_orders_delivery_partner_status (delivery_partner_id, status);
