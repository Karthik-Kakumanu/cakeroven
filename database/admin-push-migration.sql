-- Admin Web Push subscriptions for logged-in Cake Roven admin devices.
-- Run after database/admin-migration.sql (also auto-created if missing by the API).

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
