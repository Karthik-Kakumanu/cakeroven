-- Run once after crm-hostinger-migration.sql in the same Hostinger database.
-- This supports member-code generation and the separate Render CRM login.

CREATE TABLE IF NOT EXISTS crm_member_sequence (
  id TINYINT UNSIGNED NOT NULL PRIMARY KEY,
  next_number INT UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO crm_member_sequence (id, next_number)
VALUES (1, 138)
ON DUPLICATE KEY UPDATE next_number = GREATEST(next_number, 138);

CREATE TABLE IF NOT EXISTS crm_admin_users (
  id INT NOT NULL PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL,
  branch_code VARCHAR(50) NULL,
  created_at DATETIME NULL,
  delete_password_hash VARCHAR(255) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO crm_admin_users (id, username, password_hash, role, branch_code, created_at, delete_password_hash)
VALUES (1, 'cakeroven-owner', '$2b$10$SDz3N8Y2jf7NAiODH90Mm.mBNrphoMNouXL2ezm9JS3LUhX8OX/hu', 'owner', NULL, '2025-12-07 12:42:40', '$2b$10$7AcyP.dGYeR1KtVo6JrW5.8n/la1ITHfE/svvjtcOthjQxktQnD4y')
ON DUPLICATE KEY UPDATE username = VALUES(username), password_hash = VALUES(password_hash), role = VALUES(role), delete_password_hash = VALUES(delete_password_hash);
