      -- Cake Roven main website database schema.
-- Run this against the empty Hostinger MySQL/MariaDB database.

CREATE TABLE IF NOT EXISTS categories (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  description TEXT NOT NULL,
  icon VARCHAR(120) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS menu_items (
  id VARCHAR(100) PRIMARY KEY,
  category_id VARCHAR(64) NOT NULL,
  name VARCHAR(180) NOT NULL,
  slug VARCHAR(220) NOT NULL UNIQUE,
  description TEXT NOT NULL,
  price_paise INT UNSIGNED NOT NULL,
  original_price_paise INT UNSIGNED NULL,
  dietary ENUM('veg', 'non-veg', 'egg') NULL,
  image_url VARCHAR(1000) NOT NULL,
  rating DECIMAL(3,2) NULL,
  review_count INT UNSIGNED NOT NULL DEFAULT 0,
  prep_time_minutes SMALLINT UNSIGNED NULL,
  calories SMALLINT UNSIGNED NULL,
  is_bestseller BOOLEAN NOT NULL DEFAULT FALSE,
  is_recommended BOOLEAN NOT NULL DEFAULT FALSE,
  is_new BOOLEAN NOT NULL DEFAULT FALSE,
  is_spicy BOOLEAN NOT NULL DEFAULT FALSE,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_menu_items_category FOREIGN KEY (category_id) REFERENCES categories(id),
  INDEX idx_menu_items_category_active (category_id, is_available)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS customers (
  id CHAR(36) PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  phone VARCHAR(32) NOT NULL UNIQUE,
  email VARCHAR(254) NULL,
  dob DATE NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS customer_addresses (
  id CHAR(36) PRIMARY KEY,
  customer_id CHAR(36) NOT NULL,
  tag ENUM('Home', 'Work', 'Friends', 'Other') NOT NULL DEFAULT 'Home',
  flat VARCHAR(180) NOT NULL,
  street VARCHAR(255) NOT NULL,
  landmark VARCHAR(255) NULL,
  city VARCHAR(120) NOT NULL,
  pincode VARCHAR(12) NOT NULL,
  latitude DECIMAL(10,7) NULL,
  longitude DECIMAL(10,7) NULL,
  accuracy_meters DECIMAL(10,2) NULL,
  location_source ENUM('gps', 'area', 'map', 'search') NULL,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_addresses_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
  INDEX idx_addresses_customer (customer_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS customer_favorites (
  customer_id CHAR(36) NOT NULL,
  menu_item_id VARCHAR(100) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (customer_id, menu_item_id),
  CONSTRAINT fk_favorites_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
  INDEX idx_favorites_customer (customer_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS coupons (
  code VARCHAR(40) PRIMARY KEY,
  title VARCHAR(160) NOT NULL,
  description VARCHAR(255) NOT NULL,
  discount_type ENUM('percentage', 'flat') NOT NULL,
  discount_value INT UNSIGNED NOT NULL,
  min_order_paise INT UNSIGNED NOT NULL DEFAULT 0,
  max_order_paise INT UNSIGNED NULL,
  max_discount_paise INT UNSIGNED NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  starts_at DATETIME NULL,
  ends_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS orders (
  id CHAR(36) PRIMARY KEY,
  order_number VARCHAR(32) NOT NULL UNIQUE,
  customer_id CHAR(36) NULL,
  status ENUM('placed', 'accepted', 'preparing', 'ready', 'assigned', 'picked-up', 'out-for-delivery', 'delivery-issue', 'delivered', 'completed', 'rejected', 'cancelled') NOT NULL DEFAULT 'placed',
  order_type ENUM('delivery', 'pickup') NOT NULL,
  customer_name VARCHAR(160) NOT NULL,
  customer_phone VARCHAR(32) NOT NULL,
  customer_email VARCHAR(254) NULL,
  delivery_address JSON NULL,
  subtotal_paise INT UNSIGNED NOT NULL,
  delivery_fee_paise INT UNSIGNED NOT NULL DEFAULT 0,
  packaging_fee_paise INT UNSIGNED NOT NULL DEFAULT 0,
  tax_paise INT UNSIGNED NOT NULL DEFAULT 0,
  discount_paise INT UNSIGNED NOT NULL DEFAULT 0,
  delivery_tip_paise INT UNSIGNED NOT NULL DEFAULT 0,
  coupon_code VARCHAR(40) NULL,
  total_paise INT UNSIGNED NOT NULL,
  special_instructions TEXT NULL,
  payment_method ENUM('upi', 'card', 'wallet', 'cod') NOT NULL,
  payment_status ENUM('pending', 'authorized', 'paid', 'failed', 'refunded') NOT NULL DEFAULT 'pending',
  estimated_delivery_time VARCHAR(120) NULL,
  rejection_reason VARCHAR(500) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL,
  INDEX idx_orders_phone_created (customer_phone, created_at),
  INDEX idx_orders_status_created (status, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_items (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id CHAR(36) NOT NULL,
  menu_item_id VARCHAR(100) NOT NULL,
  item_name VARCHAR(180) NOT NULL,
  unit_price_paise INT UNSIGNED NOT NULL,
  quantity SMALLINT UNSIGNED NOT NULL,
  selected_size JSON NULL,
  selected_customizations JSON NULL,
  special_instructions VARCHAR(500) NULL,
  item_total_paise INT UNSIGNED NOT NULL,
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  INDEX idx_order_items_order (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_status_history (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id CHAR(36) NOT NULL,
  status VARCHAR(32) NOT NULL,
  note VARCHAR(500) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_order_status_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  INDEX idx_order_status_order_created (order_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO coupons (code, title, description, discount_type, discount_value, min_order_paise, max_order_paise)
VALUES
  ('ROVEN50', '₹50 off', '₹50 off orders from ₹399 to ₹999', 'flat', 5000, 39900, 99900),
  ('ROVEN125', '₹125 off', '₹125 off orders above ₹999', 'flat', 12500, 99901, NULL)
ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  description = VALUES(description),
  discount_type = VALUES(discount_type),
  discount_value = VALUES(discount_value),
  min_order_paise = VALUES(min_order_paise),
  max_order_paise = VALUES(max_order_paise),
  is_active = TRUE;
