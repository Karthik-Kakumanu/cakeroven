-- Cake Roven admin production extension.
-- Run after database/schema.sql in the Hostinger MySQL database.

INSERT INTO categories (id, name, description, icon, sort_order, is_active)
VALUES ('cakes', 'Cakes', 'Celebration cakes and customisable weights', '🍰', -1, TRUE)
ON DUPLICATE KEY UPDATE name = VALUES(name), description = VALUES(description), icon = VALUES(icon), is_active = TRUE;

CREATE TABLE IF NOT EXISTS cake_enquiries (
  id CHAR(36) PRIMARY KEY,
  customer_id CHAR(36) NULL,
  customer_name VARCHAR(160) NOT NULL,
  customer_phone VARCHAR(32) NOT NULL,
  customer_email VARCHAR(254) NULL,
  occasion VARCHAR(120) NULL,
  event_date DATE NULL,
  servings SMALLINT UNSIGNED NULL,
  budget_paise INT UNSIGNED NULL,
  design_notes TEXT NULL,
  reference_image_url VARCHAR(1000) NULL,
  status ENUM('new', 'contacted', 'quoted', 'approved', 'in-production', 'completed', 'cancelled') NOT NULL DEFAULT 'new',
  quote_paise INT UNSIGNED NULL,
  admin_notes TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_cake_enquiries_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL,
  INDEX idx_cake_enquiries_status_created (status, created_at),
  INDEX idx_cake_enquiries_phone (customer_phone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS party_bookings (
  id CHAR(36) PRIMARY KEY,
  customer_id CHAR(36) NULL,
  customer_name VARCHAR(160) NOT NULL,
  customer_phone VARCHAR(32) NOT NULL,
  customer_email VARCHAR(254) NULL,
  booking_date DATE NOT NULL,
  start_time TIME NULL,
  end_time TIME NULL,
  guest_count SMALLINT UNSIGNED NOT NULL,
  occasion VARCHAR(120) NULL,
  notes TEXT NULL,
  status ENUM('new', 'contacted', 'confirmed', 'in-progress', 'completed', 'cancelled') NOT NULL DEFAULT 'new',
  admin_notes TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_party_bookings_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL,
  INDEX idx_party_bookings_date_status (booking_date, status),
  INDEX idx_party_bookings_phone (customer_phone)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS menu_customization_groups (
  id VARCHAR(100) PRIMARY KEY,
  menu_item_id VARCHAR(100) NOT NULL,
  name VARCHAR(160) NOT NULL,
  is_required BOOLEAN NOT NULL DEFAULT FALSE,
  min_selections SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  max_selections SMALLINT UNSIGNED NULL,
  price_mode ENUM('absolute', 'add-on') NOT NULL DEFAULT 'add-on',
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_customization_groups_item FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE CASCADE,
  INDEX idx_customization_groups_item (menu_item_id, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS menu_customization_options (
  id VARCHAR(100) PRIMARY KEY,
  group_id VARCHAR(100) NOT NULL,
  name VARCHAR(160) NOT NULL,
  price_paise INT UNSIGNED NOT NULL DEFAULT 0,
  dietary ENUM('veg', 'non-veg', 'egg') NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_customization_options_group FOREIGN KEY (group_id) REFERENCES menu_customization_groups(id) ON DELETE CASCADE,
  INDEX idx_customization_options_group (group_id, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS store_settings (
  id TINYINT UNSIGNED PRIMARY KEY,
  opening_time TIME NOT NULL DEFAULT '10:00:00',
  closing_time TIME NOT NULL DEFAULT '23:00:00',
  manual_override ENUM('automatic', 'open', 'closed') NOT NULL DEFAULT 'automatic',
  closed_message VARCHAR(255) NOT NULL DEFAULT 'We are currently closed. Please visit again during store hours.',
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO store_settings (id, opening_time, closing_time, manual_override)
VALUES (1, '10:00:00', '23:00:00', 'automatic')
ON DUPLICATE KEY UPDATE id = id;

CREATE TABLE IF NOT EXISTS media_assets (
  id CHAR(36) PRIMARY KEY,
  asset_type ENUM('cake', 'menu', 'cafe', 'banner', 'video') NOT NULL,
  title VARCHAR(180) NOT NULL,
  file_url VARCHAR(1000) NOT NULL,
  alt_text VARCHAR(255) NULL,
  is_visible BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_media_assets_type_visible (asset_type, is_visible, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS admin_audit_log (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  actor VARCHAR(160) NOT NULL,
  action VARCHAR(80) NOT NULL,
  entity_type VARCHAR(80) NOT NULL,
  entity_id VARCHAR(100) NULL,
  metadata JSON NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_admin_audit_created (created_at),
  INDEX idx_admin_audit_entity (entity_type, entity_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS admin_push_subscriptions (
  id CHAR(36) PRIMARY KEY,
  admin_username VARCHAR(160) NOT NULL,
  endpoint VARCHAR(1000) NOT NULL UNIQUE,
  p256dh VARCHAR(255) NOT NULL,
  auth VARCHAR(255) NOT NULL,
  user_agent VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_admin_push_username (admin_username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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

CREATE TABLE IF NOT EXISTS home_popular_config (
  id TINYINT UNSIGNED PRIMARY KEY,
  is_configured BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO home_popular_config (id, is_configured)
VALUES (1, FALSE)
ON DUPLICATE KEY UPDATE id = id;

CREATE TABLE IF NOT EXISTS home_popular_dishes (
  menu_item_id VARCHAR(100) PRIMARY KEY,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_home_popular_sort (sort_order, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
