-- phpMyAdmin SQL Dump
-- version 5.2.2
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1:3306
-- Generation Time: Dec 21, 2026 at 06:55 AM
-- Server version: 12.3.4-MariaDB-log
-- PHP Version: 7.2.34

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `u286904385_cakeroven_main`
--

-- --------------------------------------------------------

--
-- Table structure for table `admin_audit_log`
--

CREATE TABLE `admin_audit_log` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `actor` varchar(160) NOT NULL,
  `action` varchar(80) NOT NULL,
  `entity_type` varchar(80) NOT NULL,
  `entity_id` varchar(100) DEFAULT NULL,
  `metadata` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`metadata`)),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `admin_push_subscriptions`
--

CREATE TABLE `admin_push_subscriptions` (
  `id` char(36) NOT NULL,
  `admin_username` varchar(160) NOT NULL,
  `endpoint` varchar(1000) NOT NULL,
  `p256dh` varchar(255) NOT NULL,
  `auth` varchar(255) NOT NULL,
  `user_agent` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `admin_push_subscriptions`
--

INSERT INTO `admin_push_subscriptions` (`id`, `admin_username`, `endpoint`, `p256dh`, `auth`, `user_agent`, `created_at`, `updated_at`) VALUES
('8f976946-b64b-4251-b44b-915ebc8e8d63', 'admin@cakeroven.com', 'https://fcm.googleapis.com/fcm/send/cAbcqMgfH5M:APA91bHqoM-KMHLEXoaahXVy1iXDUPCsMhyk60lDLn-1kExjbFTYZo81tJDPXKrjMzbdWBjpb-jiaV1OBuHbNRgYMqG3uGbjLTtiihBPTswGnYXmw_Gv-fq2pMloh7FzqmUBIFIeYWSO', 'BA0MVvRAA11eKFxEf1yljqfO7EZjiJPPyvaHAqLJA4dj_fUlOBYnI70nBeyYHKHbmK2bt68VaIATRv0gzgdzBrM', 'LblOWiYXpIuPfG_twgYoGA', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', '2026-12-19 08:00:53', '2026-12-19 10:52:15');

-- --------------------------------------------------------

--
-- Table structure for table `cake_enquiries`
--

CREATE TABLE `cake_enquiries` (
  `id` char(36) NOT NULL,
  `customer_id` char(36) DEFAULT NULL,
  `customer_name` varchar(160) NOT NULL,
  `customer_phone` varchar(32) NOT NULL,
  `customer_email` varchar(254) DEFAULT NULL,
  `occasion` varchar(120) DEFAULT NULL,
  `event_date` date DEFAULT NULL,
  `servings` smallint(5) UNSIGNED DEFAULT NULL,
  `budget_paise` int(10) UNSIGNED DEFAULT NULL,
  `design_notes` text DEFAULT NULL,
  `reference_image_url` varchar(1000) DEFAULT NULL,
  `status` enum('new','contacted','quoted','approved','in-production','completed','cancelled') NOT NULL DEFAULT 'new',
  `quote_paise` int(10) UNSIGNED DEFAULT NULL,
  `admin_notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `categories`
--

CREATE TABLE `categories` (
  `id` varchar(64) NOT NULL,
  `name` varchar(120) NOT NULL,
  `description` text NOT NULL,
  `icon` varchar(120) NOT NULL,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `categories`
--

INSERT INTO `categories` (`id`, `name`, `description`, `icon`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES
('beverages', 'Lemonades', '', 'food', 15, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('burgers', 'Burgers', '', 'food', 6, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('desserts', 'Desserts', '', 'food', 16, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('eggitarians', 'Eggitarians', '', 'food', 1, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('fried-chicken', 'Crispy Fried Chicken', '', 'food', 7, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('fried-rice', 'Fried Rice', '', 'food', 13, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('maggi', 'Maggi Specials', '', 'food', 9, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('nonveg-starters', 'Non-Veg Starters', '', 'food', 3, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('noodles', 'Indo-Chinese Noodles', '', 'food', 12, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('pasta', 'Pasta', '', 'food', 8, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('pastries', 'Pastries', '', 'food', 17, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('pizza', 'Pizzas', '', 'food', 11, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('sandwiches', 'Sandwiches & Garlic Bread', '', 'food', 5, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('seafood', 'Seafood', '', 'food', 4, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('shakes', 'Mojitos', '', 'food', 14, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('soups', 'Soups', '', 'food', 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('veg-starters', 'Veg Starters & Snacks', '', 'food', 2, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('wraps', 'Wraps & Rolls', '', 'food', 10, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14');

-- --------------------------------------------------------

--
-- Table structure for table `coupons`
--

CREATE TABLE `coupons` (
  `code` varchar(40) NOT NULL,
  `title` varchar(160) NOT NULL,
  `description` varchar(255) NOT NULL,
  `discount_type` enum('percentage','flat') NOT NULL,
  `discount_value` int(10) UNSIGNED NOT NULL,
  `min_order_paise` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `max_order_paise` int(10) UNSIGNED DEFAULT NULL,
  `max_discount_paise` int(10) UNSIGNED DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `starts_at` datetime DEFAULT NULL,
  `ends_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `coupons`
--

INSERT INTO `coupons` (`code`, `title`, `description`, `discount_type`, `discount_value`, `min_order_paise`, `max_order_paise`, `max_discount_paise`, `is_active`, `starts_at`, `ends_at`, `created_at`, `updated_at`) VALUES
('ROVEN125', '₹125 off', '₹125 off orders above ₹999', 'flat', 12500, 99901, NULL, NULL, 1, NULL, NULL, '2026-12-11 07:51:40', '2026-12-11 07:51:40'),
('ROVEN50', '₹50 off', '₹50 off orders from ₹399 to ₹999', 'flat', 5000, 39900, 99900, NULL, 1, NULL, NULL, '2026-12-11 07:51:40', '2026-12-11 07:51:40');

-- --------------------------------------------------------

--
-- Table structure for table `customers`
--

CREATE TABLE `customers` (
  `id` char(36) NOT NULL,
  `name` varchar(160) NOT NULL,
  `phone` varchar(32) NOT NULL,
  `crm_customer_id` varchar(120) DEFAULT NULL,
  `crm_member_code` varchar(120) DEFAULT NULL,
  `email` varchar(254) DEFAULT NULL,
  `dob` date DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `loyalty_stamps` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `loyalty_rewards` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `loyalty_last_synced_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `customers`
--

INSERT INTO `customers` (`id`, `name`, `phone`, `crm_customer_id`, `crm_member_code`, `email`, `dob`, `created_at`, `updated_at`, `loyalty_stamps`, `loyalty_rewards`, `loyalty_last_synced_at`) VALUES
('2e607f20-7526-4dfd-9f13-f11a50ee03cd', 'Karthik Kakumanu', '7901311317', NULL, NULL, NULL, '2026-12-13', '2026-12-17 11:49:58', '2026-12-17 11:49:58', 0, 0, '2026-12-17 11:49:58'),
('85458f2e-5b27-4a1f-9930-c41fc9c11180', 'Karthik Kakumanu', '8897925715', NULL, NULL, NULL, NULL, '2026-12-15 11:46:57', '2026-12-15 11:46:57', 0, 0, NULL),
('96e4fd09-06a5-426b-ab4d-0da3ee811095', 'Punnu', '9391162929', NULL, 'CR0006', NULL, '2005-06-17', '2026-12-15 12:43:17', '2026-12-15 12:44:09', 1, 0, '2026-12-15 12:44:09');

-- --------------------------------------------------------

--
-- Table structure for table `customer_addresses`
--

CREATE TABLE `customer_addresses` (
  `id` char(36) NOT NULL,
  `customer_id` char(36) NOT NULL,
  `tag` enum('Home','Work','Friends','Other') NOT NULL DEFAULT 'Home',
  `flat` varchar(180) NOT NULL,
  `street` varchar(255) NOT NULL,
  `landmark` varchar(255) DEFAULT NULL,
  `city` varchar(120) NOT NULL,
  `pincode` varchar(12) NOT NULL,
  `latitude` decimal(10,7) DEFAULT NULL,
  `longitude` decimal(10,7) DEFAULT NULL,
  `accuracy_meters` decimal(10,2) DEFAULT NULL,
  `location_source` enum('gps','area','map','search') DEFAULT NULL,
  `is_default` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `customer_addresses`
--

INSERT INTO `customer_addresses` (`id`, `customer_id`, `tag`, `flat`, `street`, `landmark`, `city`, `pincode`, `latitude`, `longitude`, `accuracy_meters`, `location_source`, `is_default`, `created_at`, `updated_at`) VALUES
('82d1f2e8-c1cf-44c3-941b-92145f5f08fc', '2e607f20-7526-4dfd-9f13-f11a50ee03cd', 'Home', 'Goda Nilayam', 'Guntur, Andhra Pradesh', 'Near Guntur', 'Guntur', '522001', 16.3067000, 80.4365000, NULL, NULL, 1, '2026-12-19 08:17:11', '2026-12-19 10:26:09');

-- --------------------------------------------------------

--
-- Table structure for table `customer_favorites`
--

CREATE TABLE `customer_favorites` (
  `customer_id` char(36) NOT NULL,
  `menu_item_id` varchar(100) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `customer_otp_codes`
--

CREATE TABLE `customer_otp_codes` (
  `phone` varchar(10) NOT NULL,
  `code_hash` char(64) NOT NULL,
  `name` varchar(160) DEFAULT NULL,
  `expires_at` datetime NOT NULL,
  `attempts` tinyint(3) UNSIGNED NOT NULL DEFAULT 0,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `customer_otp_codes`
--

INSERT INTO `customer_otp_codes` (`phone`, `code_hash`, `name`, `expires_at`, `attempts`, `updated_at`) VALUES
('8897925715', 'f4d02340a80c6a5603fe1af2c7dc818c1c3bfc090c86a44cd4bac921ff070d93', 'Karthik Kakumanu', '2026-12-17 11:58:22', 0, '2026-12-17 11:48:22');

-- --------------------------------------------------------

--
-- Table structure for table `delivery_partners`
--

CREATE TABLE `delivery_partners` (
  `id` char(36) NOT NULL,
  `name` varchar(160) NOT NULL,
  `phone` varchar(32) NOT NULL,
  `username` varchar(80) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `vehicle_type` varchar(80) DEFAULT NULL,
  `vehicle_number` varchar(40) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `last_latitude` decimal(10,7) DEFAULT NULL,
  `last_longitude` decimal(10,7) DEFAULT NULL,
  `last_accuracy_meters` decimal(10,2) DEFAULT NULL,
  `last_location_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `delivery_partners`
--

INSERT INTO `delivery_partners` (`id`, `name`, `phone`, `username`, `password_hash`, `vehicle_type`, `vehicle_number`, `is_active`, `last_latitude`, `last_longitude`, `last_accuracy_meters`, `last_location_at`, `created_at`, `updated_at`) VALUES
('c8e107dd-8d7b-4369-9655-6731bb76d18b', 'karthik', '8897925715', 'karthikcr', '602cbb70e23f9c80a3df6460d1eb1567:602695e3aa24c7398aee00ec9c9c32be5343f30d149822ff11e8fdb3e4f9927a977cd190c955c824068ef166460c084b95b0ca06a148f8632289e2aceb562dd3', 'Bike', '8901', 1, NULL, NULL, NULL, NULL, '2026-12-13 06:13:27', '2026-12-17 12:07:18'),
('c9ad2a03-6206-4779-b612-7166bc212d6c', 'pavan', '9177338227', 'krishna', 'c63c8a08177e181791e2e766beaf670c:c68dc01f5ced829b05b2b1fd5785260a07709ce627935c3a1775f0b8af6deb562365b7e9a64531ffb7bd0d8e656ebef77006241d6cd89f76fe569ff8970bb6b9', 'Bike', '8143', 1, NULL, NULL, NULL, NULL, '2026-12-13 06:35:14', '2026-12-13 06:35:14');

-- --------------------------------------------------------

--
-- Table structure for table `loyalty_transactions`
--

CREATE TABLE `loyalty_transactions` (
  `id` char(36) NOT NULL,
  `customer_id` char(36) NOT NULL,
  `external_transaction_id` varchar(160) DEFAULT NULL,
  `transaction_type` varchar(40) NOT NULL,
  `stamp_delta` int(11) NOT NULL DEFAULT 0,
  `reward_delta` int(11) NOT NULL DEFAULT 0,
  `metadata` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`metadata`)),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `media_assets`
--

CREATE TABLE `media_assets` (
  `id` char(36) NOT NULL,
  `asset_type` enum('cake','menu','cafe','banner','video') NOT NULL,
  `title` varchar(180) NOT NULL,
  `file_url` varchar(1000) NOT NULL,
  `alt_text` varchar(255) DEFAULT NULL,
  `is_visible` tinyint(1) NOT NULL DEFAULT 1,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `media_assets`
--

INSERT INTO `media_assets` (`id`, `asset_type`, `title`, `file_url`, `alt_text`, `is_visible`, `sort_order`, `created_at`, `updated_at`) VALUES
('00000000-0000-4000-8000-000000000002', 'cake', 'Cake design', '/images/cake-atelier/normalized/cr-cake-0003.webp', 'Colourful vehicle-themed cake with a road design', 1, 2, '2026-12-15 11:52:45', '2026-12-15 11:52:45'),
('00000000-0000-4000-8000-000000000003', 'cake', 'Cake design', '/images/cake-atelier/normalized/cr-cake-0006.webp', 'Multi-tier celebration cake with playful character decorations', 1, 3, '2026-12-15 11:52:45', '2026-12-15 11:52:45'),
('00000000-0000-4000-8000-000000000004', 'cake', 'Cake design', '/images/cake-atelier/normalized/cr-cake-0007.webp', 'Watch-inspired cake with a dark face and gold detailing', 1, 4, '2026-12-15 11:52:45', '2026-12-15 11:52:45'),
('00000000-0000-4000-8000-000000000005', 'cake', 'Cake design', '/images/cake-atelier/normalized/cr-cake-0009.webp', 'Blue cake with delicate white floral piping', 0, 5, '2026-12-15 11:52:45', '2026-12-15 11:52:49'),
('00000000-0000-4000-8000-000000000006', 'cake', 'Cake design', '/images/cake-atelier/normalized/cr-cake-0010.webp', 'White celebration cake topped with a sculpted teddy bear', 1, 6, '2026-12-15 11:52:45', '2026-12-15 11:52:45'),
('00000000-0000-4000-8000-000000000007', 'cake', 'Cake design', '/images/cake-atelier/normalized/cr-cake-0014.webp', 'Blue ice-princess themed celebration cake', 1, 7, '2026-12-15 11:52:45', '2026-12-15 11:52:45'),
('00000000-0000-4000-8000-000000000008', 'cake', 'Cake design', '/images/cake-atelier/normalized/cr-cake-0015.webp', 'Achievement cake with a celebratory topper', 1, 8, '2026-12-15 11:52:45', '2026-12-15 11:52:45'),
('00000000-0000-4000-8000-000000000009', 'cake', 'Cake design', '/images/cake-atelier/normalized/cr-cake-0017.webp', 'Pastel multi-tier cake with a character topper', 1, 9, '2026-12-15 11:52:45', '2026-12-15 11:52:45'),
('00000000-0000-4000-8000-000000000010', 'cake', 'Cake design', '/images/cake-atelier/normalized/cr-cake-0019.webp', 'Tiered white cake with a bride and groom decoration', 1, 10, '2026-12-15 11:52:45', '2026-12-15 11:52:45'),
('00000000-0000-4000-8000-000000000011', 'cake', 'Cake design', '/images/cake-atelier/normalized/cr-cake-0023.webp', 'Bright orange lion-face celebration cake', 1, 11, '2026-12-15 11:52:45', '2026-12-15 11:52:45'),
('00000000-0000-4000-8000-000000000012', 'cake', 'Cake design', '/images/cake-atelier/normalized/cr-cake-0027.webp', 'First-birthday cake with a teddy bear topper', 1, 12, '2026-12-15 11:52:45', '2026-12-15 11:52:45'),
('00000000-0000-4000-8000-000000000013', 'cake', 'Cake design', '/images/cake-atelier/normalized/cr-cake-0028.webp', 'Multi-tier number-four themed cake', 1, 13, '2026-12-15 11:52:45', '2026-12-15 11:52:45'),
('00000000-0000-4000-8000-000000000014', 'cake', 'Cake design', '/images/cake-atelier/normalized/cr-cake-0029.webp', 'Blue princess-themed celebration cake', 1, 14, '2026-12-15 11:52:45', '2026-12-15 11:52:45'),
('00000000-0000-4000-8000-000000000015', 'cake', 'Cake design', '/images/cake-atelier/normalized/cr-cake-0031.webp', 'Pink ombré tiered cake decorated with roses', 1, 15, '2026-12-15 11:52:45', '2026-12-15 11:52:45'),
('00000000-0000-4000-8000-000000000016', 'cake', 'Cake design', '/images/cake-atelier/normalized/cr-cake-0034.webp', 'Doll-themed celebration cake with a pink skirt design', 1, 16, '2026-12-15 11:52:45', '2026-12-15 11:52:45'),
('00000000-0000-4000-8000-000000000017', 'cake', 'Cake design', '/images/cake-atelier/normalized/cr-cake-0035.webp', 'Black and white designer cake with a dramatic silhouette', 1, 17, '2026-12-15 11:52:45', '2026-12-15 11:52:45'),
('00000000-0000-4000-8000-000000000018', 'cake', 'Cake design', '/images/cake-atelier/normalized/cr-cake-0036.webp', 'Superhero-themed cake with a character topper', 1, 18, '2026-12-15 11:52:45', '2026-12-15 11:52:45'),
('00000000-0000-4000-8000-000000000019', 'cake', 'Cake design', '/images/cake-atelier/normalized/cr-cake-0037.webp', 'Red web-pattern superhero cake', 1, 19, '2026-12-15 11:52:45', '2026-12-15 11:52:45'),
('00000000-0000-4000-8000-000000000020', 'cake', 'Cake design', '/images/cake-atelier/normalized/cr-cake-0042.webp', 'Pastel tiered cake with delicate flower accents', 1, 20, '2026-12-15 11:52:45', '2026-12-15 11:52:45'),
('00000000-0000-4000-8000-000000000101', 'video', 'Cake film', '/videos/cake-atelier/cr-reel-8bbfb7aa.mp4', 'Cake Roven cake film, reference CR-REEL-8BBFB7AA', 1, 1, '2026-12-15 11:52:45', '2026-12-15 11:52:45'),
('00000000-0000-4000-8000-000000000102', 'video', 'Cake film', '/videos/cake-atelier/cr-reel-938022f8.mp4', 'Cake Roven cake film, reference CR-REEL-938022F8', 1, 2, '2026-12-15 11:52:45', '2026-12-15 11:52:45'),
('00000000-0000-4000-8000-000000000103', 'video', 'Cake film', '/videos/cake-atelier/cr-reel-4df1b9a9.mp4', 'Cake Roven cake film, reference CR-REEL-4DF1B9A9', 1, 3, '2026-12-15 11:52:45', '2026-12-15 11:52:45'),
('00000000-0000-4000-8000-000000000104', 'video', 'Cake film', '/videos/cake-atelier/cr-reel-1782339e.mp4', 'Cake Roven cake film, reference CR-REEL-1782339E', 1, 4, '2026-12-15 11:52:45', '2026-12-15 11:52:45'),
('00000000-0000-4000-8000-000000000105', 'video', 'Cake film', '/videos/cake-atelier/cr-reel-cbad2be1.mp4', 'Cake Roven cake film, reference CR-REEL-CBAD2BE1', 1, 5, '2026-12-15 11:52:45', '2026-12-15 11:52:45'),
('00000000-0000-4000-8000-000000000106', 'video', 'Cake film', '/videos/cake-atelier/cr-reel-9a62f73c.mp4', 'Cake Roven cake film, reference CR-REEL-9A62F73C', 1, 6, '2026-12-15 11:52:45', '2026-12-15 11:52:45');

-- --------------------------------------------------------

--
-- Table structure for table `menu_customization_groups`
--

CREATE TABLE `menu_customization_groups` (
  `id` varchar(100) NOT NULL,
  `menu_item_id` varchar(100) NOT NULL,
  `name` varchar(160) NOT NULL,
  `is_required` tinyint(1) NOT NULL DEFAULT 0,
  `min_selections` smallint(5) UNSIGNED NOT NULL DEFAULT 0,
  `max_selections` smallint(5) UNSIGNED DEFAULT NULL,
  `price_mode` enum('absolute','add-on') NOT NULL DEFAULT 'add-on',
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `menu_customization_options`
--

CREATE TABLE `menu_customization_options` (
  `id` varchar(100) NOT NULL,
  `group_id` varchar(100) NOT NULL,
  `name` varchar(160) NOT NULL,
  `price_paise` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `dietary` enum('veg','non-veg','egg') DEFAULT NULL,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `is_available` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `menu_items`
--

CREATE TABLE `menu_items` (
  `id` varchar(100) NOT NULL,
  `category_id` varchar(64) NOT NULL,
  `name` varchar(180) NOT NULL,
  `slug` varchar(220) NOT NULL,
  `description` text NOT NULL,
  `price_paise` int(10) UNSIGNED NOT NULL,
  `original_price_paise` int(10) UNSIGNED DEFAULT NULL,
  `dietary` enum('veg','non-veg','egg') DEFAULT NULL,
  `image_url` varchar(1000) NOT NULL,
  `rating` decimal(3,2) DEFAULT NULL,
  `review_count` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `prep_time_minutes` smallint(5) UNSIGNED DEFAULT NULL,
  `calories` smallint(5) UNSIGNED DEFAULT NULL,
  `is_bestseller` tinyint(1) NOT NULL DEFAULT 0,
  `is_recommended` tinyint(1) NOT NULL DEFAULT 0,
  `is_new` tinyint(1) NOT NULL DEFAULT 0,
  `is_spicy` tinyint(1) NOT NULL DEFAULT 0,
  `is_available` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `menu_items`
--

INSERT INTO `menu_items` (`id`, `category_id`, `name`, `slug`, `description`, `price_paise`, `original_price_paise`, `dietary`, `image_url`, `rating`, `review_count`, `prep_time_minutes`, `calories`, `is_bestseller`, `is_recommended`, `is_new`, `is_spicy`, `is_available`, `created_at`, `updated_at`) VALUES
('beverages-black-panda', 'beverages', 'Black Panda', 'black-panda', '', 25000, NULL, NULL, '/images/menu-generated/beverages.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('beverages-blue-ocean', 'beverages', 'Blue Ocean', 'blue-ocean', '', 17900, NULL, NULL, '/images/menu-generated/beverages.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('beverages-green-apple', 'beverages', 'Green Apple', 'green-apple', '', 18900, NULL, NULL, '/images/menu-generated/beverages.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('beverages-mango', 'pastries', 'Mango', 'mango', '', 10000, NULL, NULL, '/images/menu-generated/pastries.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('beverages-red-angel', 'beverages', 'Red Angel', 'red-angel', '', 18900, NULL, NULL, '/images/menu-generated/beverages.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('beverages-watermelon', 'beverages', 'Watermelon', 'watermelon', '', 18900, NULL, NULL, '/images/menu-generated/beverages.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('burgers-peri-peri-cheese-burger', 'burgers', 'Peri Peri Cheese Burger', 'peri-peri-cheese-burger', '', 23900, NULL, 'veg', '/images/menu-optimized/burgers/peri-peri-cheese-burger.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-1', 'soups', 'Tomato Soup', 'tomato-soup', '', 19900, NULL, 'veg', '/images/products/soups/tomato-soup.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-10', 'eggitarians', 'Chilli Egg', 'chilli-egg', '', 24900, NULL, 'egg', '/images/menu-optimized/eggitarians/chilli-egg.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-100', 'fried-chicken', 'Chicken Popcorn', 'chicken-popcorn', '', 19900, NULL, 'non-veg', '/images/menu-optimized/fried-chicken/chicken-popcorn.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-101', 'fried-chicken', 'Chicken Boneless Strips (4 Pcs)', 'chicken-boneless-strips-4-pcs', '', 28900, NULL, 'non-veg', '/images/menu-optimized/fried-chicken/chicken-boneless-strips-4-pcs.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-102', 'fried-chicken', 'Chicken Fried Wings (4 Pcs)', 'chicken-fried-wings-4-pcs', '', 28900, NULL, 'non-veg', '/images/menu-optimized/fried-chicken/chicken-fried-wings-4-pcs.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-106', 'pasta', 'Alfredo Red Sauce Penne Chicken Pasta', 'alfredo-red-sauce-penne-chicken-pasta', '', 33900, NULL, 'non-veg', '/images/menu-optimized/pasta/alfredo-red-sauce-penne-chicken-pasta.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-107', 'pasta', 'Macaroni White Cheese Chicken Pasta', 'macaroni-white-cheese-chicken-pasta', '', 34900, NULL, 'non-veg', '/images/menu-optimized/pasta/macaroni-white-cheese-chicken-pasta.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-108', 'pasta', 'Mixed Sauce Chicken Pasta', 'mixed-sauce-chicken-pasta', '', 38900, NULL, 'non-veg', '/images/menu-optimized/pasta/mixed-sauce-chicken-pasta.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-109', 'wraps', 'Classic Veg Wrap', 'classic-veg-wrap', '', 18900, NULL, 'veg', '/images/menu-optimized/wraps/classic-veg-wrap.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-11', 'eggitarians', 'Egg Manchurian', 'egg-manchurian', '', 24900, NULL, 'egg', '/images/menu-optimized/eggitarians/egg-manchurian.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-110', 'wraps', 'Butter Mushroom Wrap', 'butter-mushroom-wrap', '', 21900, NULL, 'veg', '/images/menu-optimized/wraps/butter-mushroom-wrap.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-111', 'wraps', 'Crispy Veg Wrap', 'crispy-veg-wrap', '', 22900, NULL, 'veg', '/images/menu-optimized/wraps/crispy-veg-wrap.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-112', 'wraps', 'Peri Peri Cheese Wrap', 'peri-peri-cheese-wrap', '', 22900, NULL, 'veg', '/images/menu-optimized/wraps/peri-peri-cheese-wrap.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-113', 'wraps', 'Paneer Cheese Wrap', 'paneer-cheese-wrap', '', 25900, NULL, 'veg', '/images/menu-generated/wraps.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-114', 'wraps', 'Chilli Chicken Wrap', 'chilli-chicken-wrap', '', 22900, NULL, 'non-veg', '/images/menu-generated/wraps.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-115', 'wraps', 'Chicken Tikka Wrap', 'chicken-tikka-wrap', '', 22900, NULL, 'non-veg', '/images/menu-generated/wraps.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-116', 'wraps', 'BBQ Chicken Wrap', 'bbq-chicken-wrap', '', 22900, NULL, 'non-veg', '/images/menu-generated/wraps.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-118', 'wraps', 'Crunchy Chicken Wrap', 'crunchy-chicken-wrap', '', 24900, NULL, 'non-veg', '/images/menu-generated/wraps.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-119', 'maggi', 'Veg Maggi', 'veg-maggi', '', 19900, NULL, 'veg', '/images/menu-optimized/maggi/veg-maggi.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-12', 'eggitarians', 'Egg 65', 'egg-65', '', 24900, NULL, 'egg', '/images/menu-optimized/eggitarians/egg-65.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-120', 'maggi', 'Paneer Maggi', 'paneer-maggi', '', 22900, NULL, 'veg', '/images/menu-optimized/maggi/paneer-maggi.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-121', 'maggi', 'Cheese Maggi', 'cheese-maggi', '', 22900, NULL, 'veg', '/images/menu-optimized/maggi/cheese-maggi.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-122', 'maggi', 'Mushroom Maggi', 'mushroom-maggi', '', 22900, NULL, 'veg', '/images/menu-optimized/maggi/mushroom-maggi.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-123', 'maggi', 'Egg Maggi', 'egg-maggi', '', 22900, NULL, 'egg', '/images/menu-optimized/maggi/egg-maggi.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-124', 'maggi', 'Chicken Maggi', 'chicken-maggi', '', 22900, NULL, 'non-veg', '/images/menu-optimized/maggi/chicken-maggi.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-125', 'maggi', 'Chicken Cheese Maggi', 'chicken-cheese-maggi', '', 24900, NULL, 'non-veg', '/images/menu-optimized/maggi/chicken-cheese-maggi.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-126', 'maggi', 'Chilli Chicken Maggi', 'chilli-chicken-maggi', '', 24900, NULL, 'non-veg', '/images/menu-optimized/maggi/chilli-chicken-maggi.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-127', 'noodles', 'Veg Noodles', 'veg-noodles', '', 19900, NULL, 'veg', '/images/menu-generated/noodles.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-128', 'noodles', 'Street-Style Veg Noodles', 'street-style-veg-noodles', '', 19900, NULL, 'veg', '/images/menu-generated/noodles.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-129', 'noodles', 'Schezwan Veg Noodles', 'schezwan-veg-noodles', '', 21900, NULL, 'veg', '/images/menu-generated/noodles.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-13', 'eggitarians', 'Crispy Egg', 'crispy-egg', '', 27900, NULL, 'egg', '/images/menu-optimized/eggitarians/crispy-egg.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-130', 'noodles', 'Mushroom Noodles', 'mushroom-noodles', '', 21900, NULL, 'veg', '/images/menu-generated/noodles.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-131', 'noodles', 'Ginger Capsicum Noodles', 'ginger-capsicum-noodles', '', 21900, NULL, 'veg', '/images/menu-generated/noodles.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-132', 'noodles', 'Hakka Veg Noodles', 'hakka-veg-noodles', '', 22900, NULL, 'veg', '/images/menu-generated/noodles.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-133', 'noodles', 'Burnt Garlic Noodles', 'burnt-garlic-noodles', '', 22900, NULL, 'veg', '/images/menu-generated/noodles.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-134', 'noodles', 'Veg Manchurian Noodles', 'veg-manchurian-noodles', '', 24900, NULL, 'veg', '/images/menu-generated/noodles.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-135', 'noodles', 'Paneer Noodles', 'paneer-noodles', '', 24900, NULL, 'veg', '/images/menu-generated/noodles.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-136', 'noodles', 'Egg Noodles', 'egg-noodles', '', 21900, NULL, 'egg', '/images/menu-generated/noodles.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-137', 'noodles', 'Chicken Noodles', 'chicken-noodles', '', 23900, NULL, 'non-veg', '/images/menu-generated/noodles.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-138', 'noodles', 'Street-Style Chicken Noodles', 'street-style-chicken-noodles', '', 23900, NULL, 'non-veg', '/images/menu-generated/noodles.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-139', 'noodles', 'Schezwan Chicken Noodles', 'schezwan-chicken-noodles', '', 24900, NULL, 'non-veg', '/images/menu-generated/noodles.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-14', 'eggitarians', 'Special Cashew Egg', 'special-cashew-egg', '', 29900, NULL, 'egg', '/images/menu-optimized/eggitarians/special-cashew-egg.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-140', 'noodles', 'Burnt Garlic Chicken Noodles', 'burnt-garlic-chicken-noodles', '', 24900, NULL, 'non-veg', '/images/menu-generated/noodles.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-141', 'noodles', 'Chicken Manchurian Noodles', 'chicken-manchurian-noodles', '', 25900, NULL, 'non-veg', '/images/menu-generated/noodles.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-142', 'noodles', 'Chicken Hakka Noodles', 'chicken-hakka-noodles', '', 25900, NULL, 'non-veg', '/images/menu-generated/noodles.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-143', 'fried-rice', 'Veg Fried Rice', 'veg-fried-rice', '', 19900, NULL, 'veg', '/images/menu-generated/fried-rice.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-144', 'fried-rice', 'Gobi Fried Rice', 'gobi-fried-rice', '', 21900, NULL, 'veg', '/images/menu-generated/fried-rice.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-145', 'fried-rice', 'Veg Manchurian Rice', 'veg-manchurian-rice', '', 22900, NULL, 'veg', '/images/menu-generated/fried-rice.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-146', 'fried-rice', 'Schezwan Fried Rice', 'schezwan-fried-rice', '', 22900, NULL, 'veg', '/images/menu-generated/fried-rice.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-147', 'fried-rice', 'Jeera Fried Rice', 'jeera-fried-rice', '', 23900, NULL, 'veg', '/images/menu-generated/fried-rice.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-148', 'fried-rice', 'Burnt Garlic Fried Rice', 'burnt-garlic-fried-rice', '', 23900, NULL, 'veg', '/images/menu-generated/fried-rice.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-149', 'fried-rice', 'Mushroom Fried Rice', 'mushroom-fried-rice', '', 24900, NULL, 'veg', '/images/menu-generated/fried-rice.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-15', 'veg-starters', 'French Fries', 'french-fries', '', 14900, NULL, 'veg', '/images/menu-optimized/veg-starters/french-fries.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-150', 'fried-rice', 'Corn Fried Rice', 'corn-fried-rice', '', 24900, NULL, 'veg', '/images/menu-generated/fried-rice.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-151', 'fried-rice', 'Paneer Fried Rice', 'paneer-fried-rice', '', 25900, NULL, 'veg', '/images/menu-generated/fried-rice.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-152', 'fried-rice', 'Fried Paneer Rice Bowl', 'fried-paneer-rice-bowl', '', 26900, NULL, 'veg', '/images/menu-generated/fried-rice.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-153', 'fried-rice', 'Veg Kaju Fried Rice', 'veg-kaju-fried-rice', '', 32900, NULL, 'veg', '/images/menu-generated/fried-rice.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-154', 'fried-rice', 'Cake Roven Special Veg Rice', 'cake-roven-special-veg-rice', '', 32900, NULL, 'veg', '/images/menu-generated/fried-rice.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-155', 'fried-rice', 'Egg Fried Rice', 'egg-fried-rice', '', 21900, NULL, 'egg', '/images/menu-generated/fried-rice.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-156', 'fried-rice', 'Chicken Fried Rice', 'chicken-fried-rice', '', 23900, NULL, 'non-veg', '/images/menu-generated/fried-rice.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-157', 'fried-rice', 'Schezwan Chicken Fried Rice', 'schezwan-chicken-fried-rice', '', 24900, NULL, 'non-veg', '/images/menu-generated/fried-rice.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-158', 'fried-rice', 'Burnt Garlic Chicken Fried Rice', 'burnt-garlic-chicken-fried-rice', '', 24900, NULL, 'non-veg', '/images/menu-generated/fried-rice.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-159', 'fried-rice', 'Chicken Manchurian Fried Rice', 'chicken-manchurian-fried-rice', '', 25900, NULL, 'non-veg', '/images/menu-generated/fried-rice.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-16', 'veg-starters', 'Peri Peri Fries', 'peri-peri-fries', '', 18900, NULL, 'veg', '/images/menu-optimized/veg-starters/peri-peri-fries.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-160', 'fried-rice', 'Chicken 65 Fried Rice', 'chicken-65-fried-rice', '', 28900, NULL, 'non-veg', '/images/menu-generated/fried-rice.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-161', 'fried-rice', 'Chicken Popcorn Rice (Spicy)', 'chicken-popcorn-rice-spicy', '', 29900, NULL, 'non-veg', '/images/menu-generated/fried-rice.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-162', 'fried-rice', 'Prawns Fried Rice', 'prawns-fried-rice', '', 36900, NULL, 'non-veg', '/images/menu-generated/fried-rice.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-163', 'fried-rice', 'Cake Roven Special Non-Veg Rice', 'cake-roven-special-non-veg-rice', '', 37900, NULL, 'non-veg', '/images/menu-generated/fried-rice.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-173', 'shakes', 'Dry Fruits Shake', 'dry-fruits-shake', '', 22900, NULL, NULL, '/images/menu-generated/shakes.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-177', 'shakes', 'Brownie Shake', 'brownie-shake', '', 28900, NULL, NULL, '/images/menu-generated/shakes.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-178', 'shakes', 'Red Velvet Shake', 'red-velvet-shake', '', 28900, NULL, NULL, '/images/menu-generated/shakes.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-179', 'shakes', 'Fantasy Shake', 'fantasy-shake', '', 28900, NULL, NULL, '/images/menu-generated/shakes.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-18', 'veg-starters', 'Veg Fingers', 'veg-fingers', '', 23900, NULL, 'veg', '/images/menu-optimized/veg-starters/veg-fingers.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-180', 'shakes', 'Virgin Mojito', 'virgin-mojito', '', 16900, NULL, NULL, '/images/menu-generated/shakes.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-19', 'veg-starters', 'Veg Manchurian', 'veg-manchurian', '', 21900, NULL, 'veg', '/images/menu-optimized/veg-starters/veg-manchurian.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-192', 'beverages', 'Red Bull Cooler', 'red-bull-cooler', '', 25000, NULL, NULL, '/images/menu-generated/beverages.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-193', 'beverages', 'Green Apple Red Bull', 'green-apple-red-bull', '', 26900, NULL, NULL, '/images/menu-generated/beverages.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-194', 'beverages', 'Watermelon Red Bull', 'watermelon-red-bull', '', 26900, NULL, NULL, '/images/menu-generated/beverages.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-195', 'beverages', 'Strawberry Red Bull', 'strawberry-red-bull', '', 26900, NULL, NULL, '/images/menu-generated/beverages.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-199', 'desserts', 'Rum Ball', 'rum-ball', '', 9000, NULL, NULL, '/images/menu-generated/desserts.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-20', 'veg-starters', 'Gobi Manchurian', 'gobi-manchurian', '', 21900, NULL, 'veg', '/images/menu-optimized/veg-starters/gobi-manchurian.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-201', 'desserts', 'Choco Cupcake', 'choco-cupcake', '', 9000, NULL, NULL, '/images/menu-generated/desserts.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-202', 'desserts', 'Red Velvet Cupcake', 'red-velvet-cupcake', '', 9000, NULL, NULL, '/images/menu-generated/desserts.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-207', 'desserts', 'Red Velvet Jar', 'red-velvet-jar', '', 15900, NULL, NULL, '/images/menu-generated/desserts.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-209', 'desserts', 'Gulab Jamun Jar', 'gulab-jamun-jar', '', 15900, NULL, NULL, '/images/menu-generated/desserts.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-21', 'veg-starters', 'Chilli Baby Corn', 'chilli-baby-corn', '', 24900, NULL, 'veg', '/images/menu-optimized/veg-starters/chilli-baby-corn.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-210', 'desserts', 'Rasmalai Jar', 'rasmalai-jar', '', 15900, NULL, NULL, '/images/menu-generated/desserts.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-211', 'desserts', 'Coffee Tiramisu Jar', 'coffee-tiramisu-jar', '', 19900, NULL, NULL, '/images/menu-generated/desserts.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-215', 'pizza', 'Simple Veg Pizza', 'simple-veg-pizza', 'Onions, Capsicum, Jalapenos', 24900, NULL, 'veg', '/images/menu-generated/pizza.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-216', 'pizza', 'Veg Supreme Pizza', 'veg-supreme-pizza', 'Corn, Onions, Capsicum, Olives', 24900, NULL, 'veg', '/images/menu-generated/pizza.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-218', 'pizza', 'Butter Mushroom Pizza', 'butter-mushroom-pizza', 'Butter Mushroom, Onions, Bell Pepper', 25900, NULL, 'veg', '/images/menu-generated/pizza.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-219', 'pizza', 'Margherita Pizza', 'margherita-pizza', 'Cheese & Basil', 26900, NULL, 'veg', '/images/menu-generated/pizza.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-22', 'veg-starters', 'Baby Corn Manchurian', 'baby-corn-manchurian', '', 24900, NULL, 'veg', '/images/menu-optimized/veg-starters/baby-corn-manchurian.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 0, '2026-12-12 05:11:14', '2026-12-15 12:00:24'),
('cr-221', 'pizza', 'Tandoori Paneer Pizza', 'tandoori-paneer-pizza', 'Tandoori Paneer, Onions, Capsicum, Chaat Masala', 29900, NULL, 'veg', '/images/menu-generated/pizza.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-222', 'pizza', 'BBQ Paneer Pizza', 'bbq-paneer-pizza', 'Onions, Paneer Cubes, Chilli Flakes', 29900, NULL, 'veg', '/images/menu-generated/pizza.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-223', 'pizza', 'Veg Exotica Pizza', 'veg-exotica-pizza', 'Paneer, Mushroom, Baby Corn, Chilli Flakes', 34900, NULL, 'veg', '/images/menu-generated/pizza.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-225', 'pizza', 'Simply Chicken Pizza', 'simply-chicken-pizza', 'Spicy Chicken, Onion, Capsicum', 30900, NULL, 'non-veg', '/images/menu-generated/pizza.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-226', 'pizza', 'BBQ Chicken Pizza', 'bbq-chicken-pizza', 'Barbecue Chicken, Onion, Chilli Flakes', 32900, NULL, 'non-veg', '/images/menu-generated/pizza.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-227', 'pizza', 'Chilli Chicken Pizza', 'chilli-chicken-pizza', 'Chilli Chicken, Onions, Capsicum', 32900, NULL, 'non-veg', '/images/menu-generated/pizza.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-228', 'pizza', 'Chicken Tikka Pizza', 'chicken-tikka-pizza', 'Chicken Tikka, Onions, Bell Pepper', 35900, NULL, 'non-veg', '/images/menu-generated/pizza.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-229', 'pizza', 'Mexican Chicken Pizza', 'mexican-chicken-pizza', 'Red Paprika, Spicy Chicken, Bell Pepper', 35900, NULL, 'non-veg', '/images/menu-generated/pizza.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-23', 'veg-starters', 'Chilli Mushroom', 'chilli-mushroom', '', 27900, NULL, 'veg', '/images/menu-optimized/veg-starters/chilli-mushroom.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-230', 'pizza', 'Chicken Pepperoni Pizza', 'chicken-pepperoni-pizza', 'Chicken, Pepperoni, Olives, Basil Leaf', 35900, NULL, 'non-veg', '/images/menu-generated/pizza.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-231', 'pizza', 'Crispy Chicken Pizza', 'crispy-chicken-pizza', 'Crispy Chicken, Onions, Jalapenos', 35900, NULL, 'non-veg', '/images/menu-generated/pizza.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-232', 'pizza', 'Spinach Chicken Pizza', 'spinach-chicken-pizza', 'Garlic Spinach, Chicken, Olives', 35900, NULL, 'non-veg', '/images/menu-generated/pizza.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-233', 'pizza', 'Cake Roven Special Chicken Pizza', 'cake-roven-special-chicken-pizza', 'Chilli Chicken, Spicy Chicken, Onion, Capsicum, Olives, Jalapenos, Red Paprika', 39900, NULL, 'non-veg', '/images/menu-generated/pizza.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-24', 'veg-starters', 'Cashew Paneer', 'cashew-paneer', '', 27900, NULL, 'veg', '/images/menu-optimized/veg-starters/cashew-paneer.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-25', 'veg-starters', 'Mushroom 65', 'mushroom-65', '', 27900, NULL, 'veg', '/images/menu-optimized/veg-starters/mushroom-65.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-26', 'veg-starters', 'Crispy Baby Corn', 'crispy-baby-corn', '', 28900, NULL, 'veg', '/images/menu-optimized/veg-starters/crispy-baby-corn.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-27', 'veg-starters', 'Crispy Corn', 'crispy-corn', '', 28900, NULL, 'veg', '/images/menu-optimized/veg-starters/crispy-corn.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-29', 'veg-starters', 'Chilli Paneer', 'chilli-paneer', '', 29900, NULL, 'veg', '/images/menu-optimized/veg-starters/chilli-paneer.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-30', 'veg-starters', 'Paneer 65', 'paneer-65', '', 29900, NULL, 'veg', '/images/menu-optimized/veg-starters/paneer-65.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-31', 'veg-starters', 'Paneer Majestic', 'paneer-majestic', '', 34900, NULL, 'veg', '/images/menu-optimized/veg-starters/paneer-majestic.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-32', 'veg-starters', 'Veg Shangri-La', 'veg-shangri-la', '', 34900, NULL, 'veg', '/images/menu-optimized/veg-starters/veg-shangri-la.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-33', 'veg-starters', 'Kasturi Paneer', 'kasturi-paneer', '', 34900, NULL, 'veg', '/images/menu-optimized/veg-starters/kasturi-paneer.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-35', 'veg-starters', 'Mozzarella Cheese Sticks', 'mozzarella-cheese-sticks', '', 39900, NULL, 'veg', '/images/menu-optimized/veg-starters/mozzarella-cheese-sticks.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-36', 'veg-starters', 'Potato Cheese Balls', 'potato-cheese-balls', '', 39900, NULL, 'veg', '/images/menu-optimized/veg-starters/potato-cheese-balls.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-37', 'nonveg-starters', 'Chicken Manchurian', 'chicken-manchurian', '', 27900, NULL, 'non-veg', '/images/menu-optimized/nonveg-starters/chicken-manchurian.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-38', 'nonveg-starters', 'Chilli Chicken', 'chilli-chicken', '', 27900, NULL, 'non-veg', '/images/menu-optimized/nonveg-starters/chilli-chicken.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-39', 'nonveg-starters', 'Chicken 65', 'chicken-65', '', 27900, NULL, 'non-veg', '/images/menu-optimized/nonveg-starters/chicken-65.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-40', 'nonveg-starters', 'Chicken 555', 'chicken-555', '', 29900, NULL, 'non-veg', '/images/menu-optimized/nonveg-starters/chicken-555.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-41', 'nonveg-starters', 'Schezwan Chicken', 'schezwan-chicken', '', 29900, NULL, 'non-veg', '/images/menu-optimized/nonveg-starters/schezwan-chicken.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-42', 'nonveg-starters', 'Maharaja Chicken', 'maharaja-chicken', '', 31900, NULL, 'non-veg', '/images/menu-optimized/nonveg-starters/maharaja-chicken.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-43', 'nonveg-starters', 'Chicken Majestic', 'chicken-majestic', '', 31900, NULL, 'non-veg', '/images/menu-optimized/nonveg-starters/chicken-majestic.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-44', 'nonveg-starters', 'Chicken Shangri-La', 'chicken-shangri-la', '', 31900, NULL, 'non-veg', '/images/menu-optimized/nonveg-starters/chicken-shangri-la.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-45', 'nonveg-starters', 'Hong Kong Chicken', 'hong-kong-chicken', '', 31900, NULL, 'non-veg', '/images/menu-optimized/nonveg-starters/hong-kong-chicken.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-46', 'nonveg-starters', 'Chicken Cheese Balls', 'chicken-cheese-balls', '', 32900, NULL, 'non-veg', '/images/menu-optimized/nonveg-starters/chicken-cheese-balls.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-48', 'nonveg-starters', 'Dragon Chicken', 'dragon-chicken', '', 34900, NULL, 'non-veg', '/images/menu-optimized/nonveg-starters/dragon-chicken.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-49', 'nonveg-starters', 'Basket Chicken', 'basket-chicken', '', 34900, NULL, 'non-veg', '/images/menu-optimized/nonveg-starters/basket-chicken.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-50', 'nonveg-starters', 'Pepper Chicken', 'pepper-chicken', '', 34900, NULL, 'non-veg', '/images/menu-optimized/nonveg-starters/pepper-chicken.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-53', 'nonveg-starters', 'Kasturi Chicken', 'kasturi-chicken', '', 37900, NULL, 'non-veg', '/images/menu-optimized/nonveg-starters/kasturi-chicken.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-54', 'nonveg-starters', 'Garlic Chicken', 'garlic-chicken', '', 37900, NULL, 'non-veg', '/images/menu-optimized/nonveg-starters/garlic-chicken.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-55', 'nonveg-starters', 'Broccoli Chicken', 'broccoli-chicken', '', 39900, NULL, 'non-veg', '/images/menu-optimized/nonveg-starters/broccoli-chicken.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-56', 'seafood', 'Crispy Fish', 'crispy-fish', '', 34900, NULL, 'non-veg', '/images/menu-optimized/seafood/crispy-fish.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-57', 'seafood', 'Fish Manchurian', 'fish-manchurian', '', 34900, NULL, 'non-veg', '/images/menu-optimized/seafood/fish-manchurian.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-58', 'seafood', 'Apollo Fish', 'apollo-fish', '', 34900, NULL, 'non-veg', '/images/menu-optimized/seafood/apollo-fish.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-59', 'seafood', 'Fish Strips', 'fish-strips', '', 34900, NULL, 'non-veg', '/images/menu-optimized/seafood/fish-strips.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-60', 'seafood', 'Loose Prawns', 'loose-prawns', '', 38900, NULL, 'non-veg', '/images/menu-optimized/seafood/loose-prawns.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-61', 'seafood', 'Chilli Prawns', 'chilli-prawns', '', 39900, NULL, 'non-veg', '/images/menu-optimized/seafood/chilli-prawns.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-62', 'seafood', 'Butter Garlic Prawns', 'butter-garlic-prawns', '', 39900, NULL, 'non-veg', '/images/menu-optimized/seafood/butter-garlic-prawns.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-63', 'sandwiches', 'Veg Grill Sandwich', 'veg-grill-sandwich', '', 19900, NULL, 'veg', '/images/menu-optimized/sandwiches/veg-grill-sandwich.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-64', 'sandwiches', 'Fried Egg Sandwich', 'fried-egg-sandwich', '', 19900, NULL, 'egg', '/images/menu-optimized/sandwiches/fried-egg-sandwich.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-66', 'sandwiches', 'Crispy Mixed Veg Sandwich', 'crispy-mixed-veg-sandwich', '', 23900, NULL, 'veg', '/images/menu-optimized/sandwiches/crispy-mixed-veg-sandwich.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-67', 'sandwiches', 'Spicy Paneer Sandwich', 'spicy-paneer-sandwich', '', 24900, NULL, 'veg', '/images/menu-optimized/sandwiches/spicy-paneer-sandwich.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-69', 'sandwiches', 'BBQ Paneer Sandwich', 'bbq-paneer-sandwich', '', 24900, NULL, 'veg', '/images/menu-optimized/sandwiches/bbq-paneer-sandwich.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-71', 'sandwiches', 'Chilli Chicken Sandwich', 'chilli-chicken-sandwich', '', 24900, NULL, 'non-veg', '/images/menu-optimized/sandwiches/chilli-chicken-sandwich.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-72', 'sandwiches', 'Chicken Tikka Sandwich', 'chicken-tikka-sandwich', '', 24900, NULL, 'non-veg', '/images/menu-optimized/sandwiches/chicken-tikka-sandwich.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-73', 'sandwiches', 'BBQ Chicken Sandwich', 'bbq-chicken-sandwich', '', 25900, NULL, 'non-veg', '/images/menu-optimized/sandwiches/bbq-chicken-sandwich.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-74', 'sandwiches', 'Fried Egg Chicken Sandwich', 'fried-egg-chicken-sandwich', '', 25900, NULL, 'non-veg', '/images/menu-optimized/sandwiches/fried-egg-chicken-sandwich.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-75', 'sandwiches', 'Fried Fish Sandwich', 'fried-fish-sandwich', '', 26900, NULL, 'non-veg', '/images/menu-optimized/sandwiches/fried-fish-sandwich.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-77', 'sandwiches', 'Cheese Garlic Bread', 'cheese-garlic-bread', '', 20900, NULL, 'veg', '/images/menu-optimized/sandwiches/cheese-garlic-bread.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-78', 'sandwiches', 'Veg Stuffed Garlic Bread', 'veg-stuffed-garlic-bread', '', 22900, NULL, 'veg', '/images/menu-optimized/sandwiches/veg-stuffed-garlic-bread.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-79', 'sandwiches', 'Paneer Stuffed Garlic Bread', 'paneer-stuffed-garlic-bread', '', 24900, NULL, 'veg', '/images/menu-optimized/sandwiches/paneer-stuffed-garlic-bread.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-80', 'sandwiches', 'Chicken Stuffed Garlic Bread', 'chicken-stuffed-garlic-bread', '', 27900, NULL, 'non-veg', '/images/menu-optimized/sandwiches/chicken-stuffed-garlic-bread.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-81', 'burgers', 'Aloo Tikki Burger', 'aloo-tikki-burger', '', 13900, NULL, 'veg', '/images/menu-optimized/burgers/aloo-tikki-burger.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-82', 'burgers', 'Crispy Veg Burger', 'crispy-veg-burger', '', 16900, NULL, 'veg', '/images/menu-optimized/burgers/crispy-veg-burger.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-83', 'burgers', 'Veg Cheese Burger', 'veg-cheese-burger', '', 16900, NULL, 'veg', '/images/menu-optimized/burgers/veg-cheese-burger.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-84', 'burgers', 'Butter Mushroom Burger', 'butter-mushroom-burger', '', 18900, NULL, 'veg', '/images/menu-optimized/burgers/butter-mushroom-burger.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-85', 'burgers', 'Fried Paneer Burger', 'fried-paneer-burger', '', 19900, NULL, 'veg', '/images/menu-optimized/burgers/fried-paneer-burger.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-87', 'burgers', 'BBQ Paneer Burger', 'bbq-paneer-burger', '', 23900, NULL, 'veg', '/images/menu-optimized/burgers/bbq-paneer-burger.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-89', 'burgers', 'Fried Egg Burger', 'fried-egg-burger', '', 17900, NULL, 'egg', '/images/menu-optimized/burgers/fried-egg-burger.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-90', 'burgers', 'BBQ Chicken Burger', 'bbq-chicken-burger', '', 21900, NULL, 'non-veg', '/images/menu-optimized/burgers/bbq-chicken-burger.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-91', 'burgers', 'Chicken Tikka Burger', 'chicken-tikka-burger', '', 21900, NULL, 'non-veg', '/images/menu-optimized/burgers/chicken-tikka-burger.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-92', 'burgers', 'Chilli Chicken Burger', 'chilli-chicken-burger', '', 21900, NULL, 'non-veg', '/images/menu-optimized/burgers/chilli-chicken-burger.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-93', 'burgers', 'Spicy Chicken Burger', 'spicy-chicken-burger', '', 21900, NULL, 'non-veg', '/images/menu-optimized/burgers/spicy-chicken-burger.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-94', 'burgers', 'Fried Chicken Cheese Burger', 'fried-chicken-cheese-burger', '', 24900, NULL, 'non-veg', '/images/menu-optimized/burgers/fried-chicken-cheese-burger.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('cr-95', 'burgers', 'Fried Fish Burger', 'fried-fish-burger', '', 26900, NULL, 'non-veg', '/images/menu-optimized/burgers/fried-fish-burger.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('desserts-apricot-delight', 'desserts', 'Apricot Delight', 'apricot-delight', '', 15900, NULL, NULL, '/images/menu-generated/desserts.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('desserts-brownie', 'desserts', 'Brownie', 'brownie', '', 9000, NULL, NULL, '/images/menu-generated/desserts.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('desserts-choco-lava', 'desserts', 'Choco Lava', 'choco-lava', '', 9000, NULL, NULL, '/images/menu-generated/desserts.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('desserts-chocolate-jar', 'desserts', 'Chocolate Jar', 'chocolate-jar', '', 15900, NULL, NULL, '/images/menu-generated/desserts.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('desserts-donuts', 'desserts', 'Donuts', 'donuts', '', 9000, NULL, NULL, '/images/menu-generated/desserts.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('desserts-eclair', 'desserts', 'Eclair', 'eclair', '', 9900, NULL, NULL, '/images/menu-generated/desserts.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('desserts-honey-boat', 'desserts', 'Honey Boat', 'honey-boat', '', 9000, NULL, NULL, '/images/menu-generated/desserts.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('desserts-macarons', 'desserts', 'Macarons', 'macarons', '', 9900, NULL, NULL, '/images/menu-generated/desserts.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('desserts-tart', 'desserts', 'Tart', 'tart', '', 15900, NULL, NULL, '/images/menu-generated/desserts.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('desserts-tres-leches', 'desserts', 'Tres Leches', 'tres-leches', '', 19900, NULL, NULL, '/images/menu-generated/desserts.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('fried-chicken-crispy-fried-chicken', 'fried-chicken', 'Crispy Fried Chicken', 'crispy-fried-chicken', '', 20900, NULL, 'non-veg', '/images/menu-optimized/fried-chicken/crispy-fried-chicken.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('nonveg-starters-chicken-drumstick', 'nonveg-starters', 'Chicken Drumstick', 'chicken-drumstick', '', 34900, NULL, 'non-veg', '/images/menu-optimized/nonveg-starters/chicken-drumstick.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('nonveg-starters-chicken-lollipop', 'nonveg-starters', 'Chicken Lollipop', 'chicken-lollipop', '', 37900, NULL, 'non-veg', '/images/menu-optimized/nonveg-starters/chicken-lollipop.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('nonveg-starters-italian-chicken', 'nonveg-starters', 'Italian Chicken', 'italian-chicken', '', 34900, NULL, 'non-veg', '/images/menu-optimized/nonveg-starters/italian-chicken.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('pasta-alfredo-red-sauce-penne-pasta', 'pasta', 'Alfredo Red Sauce Penne Pasta', 'alfredo-red-sauce-penne-pasta', '', 26900, NULL, 'veg', '/images/menu-optimized/pasta/alfredo-red-sauce-penne-pasta.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('pasta-macaroni-white-cheese-pasta', 'pasta', 'Macaroni White Cheese Pasta', 'macaroni-white-cheese-pasta', '', 28900, NULL, 'veg', '/images/menu-optimized/pasta/macaroni-white-cheese-pasta.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('pasta-mixed-sauce-pasta', 'pasta', 'Mixed Sauce Pasta', 'mixed-sauce-pasta', '', 33900, NULL, 'veg', '/images/menu-optimized/pasta/mixed-sauce-pasta.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('pastries-belgium-chocolate', 'pastries', 'Belgium Chocolate', 'belgium-chocolate', '', 20000, NULL, NULL, '/images/menu-generated/pastries.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('pastries-black-forest', 'pastries', 'Black Forest', 'black-forest', '', 10000, NULL, NULL, '/images/menu-generated/pastries.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('pastries-blueberry', 'pastries', 'Blueberry', 'blueberry', '', 10000, NULL, NULL, '/images/menu-generated/pastries.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('pastries-cheese-cake', 'pastries', 'Cheese Cake', 'cheese-cake', '', 16000, NULL, NULL, '/images/menu-generated/pastries.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('pastries-choco-chip', 'pastries', 'Choco Chip', 'choco-chip', '', 14000, NULL, NULL, '/images/menu-generated/pastries.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('pastries-choco-fantasy', 'pastries', 'Choco Fantasy', 'choco-fantasy', '', 20000, NULL, NULL, '/images/menu-generated/pastries.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('pastries-choco-nut', 'pastries', 'Choco Nut', 'choco-nut', '', 14000, NULL, NULL, '/images/menu-generated/pastries.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('pastries-honey-almond', 'pastries', 'Honey Almond', 'honey-almond', '', 10000, NULL, NULL, '/images/menu-generated/pastries.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('pastries-milky-badham', 'pastries', 'Milky Badham', 'milky-badham', '', 10000, NULL, NULL, '/images/menu-generated/pastries.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('pastries-pineapple', 'pastries', 'Pineapple', 'pineapple', '', 10000, NULL, NULL, '/images/menu-generated/pastries.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('pastries-rainbow', 'pastries', 'Rainbow', 'rainbow', '', 14000, NULL, NULL, '/images/menu-generated/pastries.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('pastries-red-velvet', 'pastries', 'Red Velvet', 'red-velvet', '', 14000, NULL, NULL, '/images/menu-generated/pastries.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('pastries-tart-cake', 'pastries', 'Tart Cake', 'tart-cake', '', 16000, NULL, NULL, '/images/menu-generated/pastries.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('pizza-cake-roven-special-pizza', 'pizza', 'Cake Roven Special Pizza', 'cake-roven-special-pizza', 'Fried Veggies, Jalapenos, Red Paprika, Baby Corn, Mushroom, Paneer', 36900, NULL, 'veg', '/images/menu-generated/pizza.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('pizza-corn-onion-pizza', 'pizza', 'Corn & Onion Pizza', 'corn-onion-pizza', 'Corn, Onion, Basil', 26900, NULL, 'veg', '/images/menu-generated/pizza.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('pizza-spinach-pizza', 'pizza', 'Spinach Pizza', 'spinach-pizza', 'Spinach, Garlic, Olives', 24900, NULL, 'veg', '/images/menu-generated/pizza.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('sandwiches-club-sandwich', 'sandwiches', 'Club Sandwich', 'club-sandwich', '', 35900, NULL, 'non-veg', '/images/menu-optimized/sandwiches/club-sandwich.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('sandwiches-corn-spinach-sandwich', 'sandwiches', 'Corn & Spinach Sandwich', 'corn-spinach-sandwich', '', 21900, NULL, 'veg', '/images/menu-optimized/sandwiches/corn-spinach-sandwich.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('sandwiches-hot-spicy-chicken-sandwich', 'sandwiches', 'Hot & Spicy Chicken Sandwich', 'hot-spicy-chicken-sandwich', '', 24900, NULL, 'non-veg', '/images/menu-optimized/sandwiches/hot-spicy-chicken-sandwich.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('sandwiches-peri-peri-hot-spicy-sandwich', 'sandwiches', 'Peri Peri Hot & Spicy Sandwich', 'peri-peri-hot-spicy-sandwich', '', 24900, NULL, 'veg', '/images/menu-optimized/sandwiches/peri-peri-hot-spicy-sandwich.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('shakes-american-dry-fruits', 'shakes', 'American Dry Fruits', 'american-dry-fruits', '', 19900, NULL, NULL, '/images/menu-generated/shakes.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('shakes-black-currant-blast', 'shakes', 'Black Currant Blast', 'black-currant-blast', '', 19900, NULL, NULL, '/images/menu-generated/shakes.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('shakes-blood-orange', 'shakes', 'Blood Orange', 'blood-orange', '', 17900, NULL, NULL, '/images/menu-generated/shakes.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('shakes-blueberry-breeze', 'shakes', 'Blueberry Breeze', 'blueberry-breeze', '', 19900, NULL, NULL, '/images/menu-generated/shakes.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('shakes-bubblegum', 'shakes', 'Bubblegum', 'bubblegum', '', 18900, NULL, NULL, '/images/menu-generated/shakes.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('shakes-caramel-nuts', 'shakes', 'Caramel Nuts', 'caramel-nuts', '', 19900, NULL, NULL, '/images/menu-generated/shakes.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('shakes-cranberry', 'shakes', 'Cranberry', 'cranberry', '', 18900, NULL, NULL, '/images/menu-generated/shakes.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14');
INSERT INTO `menu_items` (`id`, `category_id`, `name`, `slug`, `description`, `price_paise`, `original_price_paise`, `dietary`, `image_url`, `rating`, `review_count`, `prep_time_minutes`, `calories`, `is_bestseller`, `is_recommended`, `is_new`, `is_spicy`, `is_available`, `created_at`, `updated_at`) VALUES
('shakes-crunchy-butterscotch', 'shakes', 'Crunchy Butterscotch', 'crunchy-butterscotch', '', 19900, NULL, NULL, '/images/menu-generated/shakes.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('shakes-ferrero-rocher', 'shakes', 'Ferrero Rocher', 'ferrero-rocher', '', 28900, NULL, NULL, '/images/menu-generated/shakes.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('shakes-killing-kitkat', 'shakes', 'Killing KitKat', 'killing-kitkat', '', 25900, NULL, NULL, '/images/menu-generated/shakes.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('shakes-lovely-lychee', 'shakes', 'Lovely Lychee', 'lovely-lychee', '', 18900, NULL, NULL, '/images/menu-generated/shakes.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('shakes-masti-mango', 'shakes', 'Masti Mango', 'masti-mango', '', 19900, NULL, NULL, '/images/menu-generated/shakes.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('shakes-melty-chocolate', 'shakes', 'Melty Chocolate', 'melty-chocolate', '', 19900, NULL, NULL, '/images/menu-generated/shakes.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('shakes-oreo-wonder', 'shakes', 'Oreo Wonder', 'oreo-wonder', '', 25900, NULL, NULL, '/images/menu-generated/shakes.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('shakes-raspberry', 'shakes', 'Raspberry', 'raspberry', '', 18900, NULL, NULL, '/images/menu-generated/shakes.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('shakes-strawberry', 'shakes', 'Strawberry', 'strawberry', '', 18900, NULL, NULL, '/images/menu-generated/shakes.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('shakes-vanilla-wow', 'shakes', 'Vanilla Wow', 'vanilla-wow', '', 18900, NULL, NULL, '/images/menu-generated/shakes.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('soups-broccoli-soup', 'soups', 'Broccoli Soup', 'broccoli-soup', '', 17900, NULL, NULL, '/images/products/soups/broccoli-soup.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-15 12:41:39'),
('soups-hot-sour-soup', 'soups', 'Hot & Sour Soup', 'hot-sour-soup', '', 17900, NULL, NULL, '/images/products/soups/hot-sour-soup.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('soups-manchow-soup', 'soups', 'Manchow Soup', 'manchow-soup', '', 17900, NULL, NULL, '/images/products/soups/manchow-soup.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('soups-sweet-corn-soup', 'soups', 'Sweet Corn Soup', 'sweet-corn-soup', '', 16900, NULL, NULL, '/images/products/soups/sweet-corn-soup.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('veg-starters-italian-veg', 'veg-starters', 'Italian Veg', 'italian-veg', '', 35900, NULL, 'veg', '/images/menu-optimized/veg-starters/italian-veg.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('veg-starters-salt-pepper-mushroom', 'veg-starters', 'Salt & Pepper Mushroom', 'salt-pepper-mushroom', '', 28900, NULL, 'veg', '/images/menu-optimized/veg-starters/salt-pepper-mushroom.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14'),
('wraps-hot-spicy-chicken-wrap', 'wraps', 'Hot & Spicy Chicken Wrap', 'hot-spicy-chicken-wrap', '', 22900, NULL, 'non-veg', '/images/menu-generated/wraps.webp', NULL, 0, NULL, NULL, 0, 0, 0, 0, 1, '2026-12-12 05:11:14', '2026-12-12 05:11:14');

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

CREATE TABLE `orders` (
  `id` char(36) NOT NULL,
  `order_number` varchar(32) NOT NULL,
  `customer_id` char(36) DEFAULT NULL,
  `delivery_partner_id` char(36) DEFAULT NULL,
  `status` enum('placed','accepted','preparing','ready','assigned','picked-up','out-for-delivery','delivery-issue','delivered','completed','rejected','cancelled') NOT NULL DEFAULT 'placed',
  `order_type` enum('delivery','pickup') NOT NULL,
  `customer_name` varchar(160) NOT NULL,
  `customer_phone` varchar(32) NOT NULL,
  `customer_email` varchar(254) DEFAULT NULL,
  `delivery_address` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`delivery_address`)),
  `subtotal_paise` int(10) UNSIGNED NOT NULL,
  `delivery_fee_paise` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `packaging_fee_paise` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `tax_paise` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `discount_paise` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `delivery_tip_paise` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `coupon_code` varchar(40) DEFAULT NULL,
  `total_paise` int(10) UNSIGNED NOT NULL,
  `special_instructions` text DEFAULT NULL,
  `payment_method` enum('upi','card','wallet','cod') NOT NULL,
  `payment_status` enum('pending','authorized','paid','failed','refunded') NOT NULL DEFAULT 'pending',
  `estimated_delivery_time` varchar(120) DEFAULT NULL,
  `delivery_eta_minutes` smallint(5) UNSIGNED DEFAULT NULL,
  `rejection_reason` varchar(500) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `orders`
--

INSERT INTO `orders` (`id`, `order_number`, `customer_id`, `delivery_partner_id`, `status`, `order_type`, `customer_name`, `customer_phone`, `customer_email`, `delivery_address`, `subtotal_paise`, `delivery_fee_paise`, `packaging_fee_paise`, `tax_paise`, `discount_paise`, `delivery_tip_paise`, `coupon_code`, `total_paise`, `special_instructions`, `payment_method`, `payment_status`, `estimated_delivery_time`, `delivery_eta_minutes`, `rejection_reason`, `created_at`, `updated_at`) VALUES
('ord-0745', 'CR-2537', '2e607f20-7526-4dfd-9f13-f11a50ee03cd', 'c8e107dd-8d7b-4369-9655-6731bb76d18b', 'delivered', 'delivery', 'Karthik Kakumanu', '7901311317', NULL, '{\"flat\":\"Goda Nilayam\",\"street\":\"Annapurna Nagar\",\"landmark\":\"\",\"city\":\"Guntur\",\"pincode\":\"522034\",\"latitude\":16.338987918475052,\"longitude\":80.43388266812921}', 50800, 0, 0, 2540, 5000, 0, 'ROVEN50', 48340, NULL, 'cod', 'pending', '30 minutes', 30, NULL, '2026-12-17 11:52:31', '2026-12-17 12:07:18'),
('ord-8108', 'CR-4434', '2e607f20-7526-4dfd-9f13-f11a50ee03cd', 'c8e107dd-8d7b-4369-9655-6731bb76d18b', 'assigned', 'delivery', 'Karthik Kakumanu', '7901311317', NULL, '{\"flat\":\"Goda Nilayam\",\"street\":\"Guntur, Andhra Pradesh\",\"landmark\":\"Near Guntur\",\"city\":\"Guntur\",\"pincode\":\"522001\",\"latitude\":16.3067,\"longitude\":80.4365}', 35800, 10000, 0, 1790, 0, 0, NULL, 47590, NULL, 'cod', 'pending', '30 minutes', 30, NULL, '2026-12-19 10:26:09', '2026-12-19 10:26:58'),
('ord-8584', 'CR-9290', '2e607f20-7526-4dfd-9f13-f11a50ee03cd', 'c8e107dd-8d7b-4369-9655-6731bb76d18b', 'assigned', 'delivery', 'Karthik Kakumanu', '7901311317', NULL, '{\"flat\":\"Goda Nilayam\",\"street\":\"Annapurna Nagar\",\"landmark\":\"\",\"city\":\"Guntur\",\"pincode\":\"522034\",\"latitude\":16.339012826513876,\"longitude\":80.43372234225764}', 17900, 10000, 0, 895, 0, 0, NULL, 28795, NULL, 'cod', 'pending', '30 minutes', 30, NULL, '2026-12-19 08:17:19', '2026-12-19 10:27:06');

-- --------------------------------------------------------

--
-- Table structure for table `order_items`
--

CREATE TABLE `order_items` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `order_id` char(36) NOT NULL,
  `menu_item_id` varchar(100) NOT NULL,
  `item_name` varchar(180) NOT NULL,
  `unit_price_paise` int(10) UNSIGNED NOT NULL,
  `quantity` smallint(5) UNSIGNED NOT NULL,
  `selected_size` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`selected_size`)),
  `selected_customizations` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`selected_customizations`)),
  `special_instructions` varchar(500) DEFAULT NULL,
  `item_total_paise` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `order_items`
--

INSERT INTO `order_items` (`id`, `order_id`, `menu_item_id`, `item_name`, `unit_price_paise`, `quantity`, `selected_size`, `selected_customizations`, `special_instructions`, `item_total_paise`) VALUES
(10, 'ord-0745', 'cr-73', 'BBQ Chicken Sandwich', 25900, 1, NULL, '[]', NULL, 25900),
(11, 'ord-0745', 'cr-69', 'BBQ Paneer Sandwich', 24900, 1, NULL, '[]', NULL, 24900),
(12, 'ord-8584', 'soups-broccoli-soup', 'Broccoli Soup', 17900, 1, NULL, '[]', NULL, 17900),
(13, 'ord-8108', 'soups-broccoli-soup', 'Broccoli Soup', 17900, 2, NULL, '[]', NULL, 35800);

-- --------------------------------------------------------

--
-- Table structure for table `order_reviews`
--

CREATE TABLE `order_reviews` (
  `id` char(36) NOT NULL,
  `order_id` char(36) NOT NULL,
  `order_number` varchar(32) NOT NULL,
  `customer_id` char(36) DEFAULT NULL,
  `customer_name` varchar(160) NOT NULL,
  `customer_phone` varchar(32) NOT NULL,
  `rating` tinyint(3) UNSIGNED NOT NULL,
  `tags` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`tags`)),
  `comment` text DEFAULT NULL,
  `items_summary` varchar(500) DEFAULT NULL,
  `is_published` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `order_status_history`
--

CREATE TABLE `order_status_history` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `order_id` char(36) NOT NULL,
  `status` varchar(32) NOT NULL,
  `note` varchar(500) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `order_status_history`
--

INSERT INTO `order_status_history` (`id`, `order_id`, `status`, `note`, `created_at`) VALUES
(43, 'ord-0745', 'placed', 'Order received from website', '2026-12-17 11:52:31'),
(44, 'ord-0745', 'accepted', NULL, '2026-12-17 11:53:08'),
(45, 'ord-0745', 'preparing', NULL, '2026-12-17 11:53:44'),
(46, 'ord-0745', 'ready', NULL, '2026-12-17 11:54:11'),
(47, 'ord-0745', 'assigned', 'Assigned to delivery partner', '2026-12-17 11:54:18'),
(48, 'ord-0745', 'picked-up', 'Updated by delivery partner', '2026-12-17 12:06:47'),
(49, 'ord-0745', 'out-for-delivery', 'Updated by delivery partner', '2026-12-17 12:06:50'),
(50, 'ord-0745', 'delivered', 'Updated by delivery partner', '2026-12-17 12:07:18'),
(51, 'ord-8584', 'placed', 'Order received from website', '2026-12-19 08:17:19'),
(52, 'ord-8584', 'accepted', NULL, '2026-12-19 08:17:34'),
(53, 'ord-8108', 'placed', 'Order received from website', '2026-12-19 10:26:09'),
(54, 'ord-8108', 'accepted', NULL, '2026-12-19 10:26:24'),
(55, 'ord-8108', 'preparing', NULL, '2026-12-19 10:26:52'),
(56, 'ord-8108', 'ready', NULL, '2026-12-19 10:26:54'),
(57, 'ord-8108', 'assigned', 'Assigned to delivery partner', '2026-12-19 10:26:58'),
(58, 'ord-8584', 'preparing', NULL, '2026-12-19 10:27:00'),
(59, 'ord-8584', 'ready', NULL, '2026-12-19 10:27:02'),
(60, 'ord-8584', 'assigned', 'Assigned to delivery partner', '2026-12-19 10:27:06');

-- --------------------------------------------------------

--
-- Table structure for table `party_bookings`
--

CREATE TABLE `party_bookings` (
  `id` char(36) NOT NULL,
  `customer_id` char(36) DEFAULT NULL,
  `customer_name` varchar(160) NOT NULL,
  `customer_phone` varchar(32) NOT NULL,
  `customer_email` varchar(254) DEFAULT NULL,
  `booking_date` date NOT NULL,
  `start_time` time DEFAULT NULL,
  `end_time` time DEFAULT NULL,
  `guest_count` smallint(5) UNSIGNED NOT NULL,
  `occasion` varchar(120) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `status` enum('new','contacted','confirmed','in-progress','completed','cancelled') NOT NULL DEFAULT 'new',
  `admin_notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `store_settings`
--

CREATE TABLE `store_settings` (
  `id` tinyint(3) UNSIGNED NOT NULL,
  `opening_time` time NOT NULL DEFAULT '10:00:00',
  `closing_time` time NOT NULL DEFAULT '23:00:00',
  `manual_override` enum('automatic','open','closed') NOT NULL DEFAULT 'automatic',
  `closed_message` varchar(255) NOT NULL DEFAULT 'We are currently closed. Please visit again during store hours.',
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `store_settings`
--

INSERT INTO `store_settings` (`id`, `opening_time`, `closing_time`, `manual_override`, `closed_message`, `updated_at`) VALUES
(1, '10:00:00', '23:00:00', 'automatic', 'We are currently closed. Please visit again during store hours.', '2026-12-15 05:43:05');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `admin_audit_log`
--
ALTER TABLE `admin_audit_log`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_admin_audit_created` (`created_at`),
  ADD KEY `idx_admin_audit_entity` (`entity_type`,`entity_id`);

--
-- Indexes for table `admin_push_subscriptions`
--
ALTER TABLE `admin_push_subscriptions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `endpoint` (`endpoint`) USING HASH,
  ADD KEY `idx_admin_push_username` (`admin_username`);

--
-- Indexes for table `cake_enquiries`
--
ALTER TABLE `cake_enquiries`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_cake_enquiries_customer` (`customer_id`),
  ADD KEY `idx_cake_enquiries_status_created` (`status`,`created_at`),
  ADD KEY `idx_cake_enquiries_phone` (`customer_phone`);

--
-- Indexes for table `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `coupons`
--
ALTER TABLE `coupons`
  ADD PRIMARY KEY (`code`);

--
-- Indexes for table `customers`
--
ALTER TABLE `customers`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `phone` (`phone`);

--
-- Indexes for table `customer_addresses`
--
ALTER TABLE `customer_addresses`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_addresses_customer` (`customer_id`);

--
-- Indexes for table `customer_favorites`
--
ALTER TABLE `customer_favorites`
  ADD PRIMARY KEY (`customer_id`,`menu_item_id`),
  ADD KEY `idx_customer_favorites_customer` (`customer_id`);

--
-- Indexes for table `customer_otp_codes`
--
ALTER TABLE `customer_otp_codes`
  ADD PRIMARY KEY (`phone`);

--
-- Indexes for table `delivery_partners`
--
ALTER TABLE `delivery_partners`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `phone` (`phone`),
  ADD UNIQUE KEY `username` (`username`),
  ADD KEY `idx_delivery_partners_active` (`is_active`);

--
-- Indexes for table `loyalty_transactions`
--
ALTER TABLE `loyalty_transactions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_loyalty_external_transaction` (`external_transaction_id`),
  ADD KEY `idx_loyalty_customer_created` (`customer_id`,`created_at`);

--
-- Indexes for table `media_assets`
--
ALTER TABLE `media_assets`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_media_assets_type_visible` (`asset_type`,`is_visible`,`sort_order`);

--
-- Indexes for table `menu_customization_groups`
--
ALTER TABLE `menu_customization_groups`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_customization_groups_item` (`menu_item_id`,`sort_order`);

--
-- Indexes for table `menu_customization_options`
--
ALTER TABLE `menu_customization_options`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_customization_options_group` (`group_id`,`sort_order`);

--
-- Indexes for table `menu_items`
--
ALTER TABLE `menu_items`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`),
  ADD KEY `idx_menu_items_category_active` (`category_id`,`is_available`);

--
-- Indexes for table `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `order_number` (`order_number`),
  ADD KEY `fk_orders_customer` (`customer_id`),
  ADD KEY `idx_orders_phone_created` (`customer_phone`,`created_at`),
  ADD KEY `idx_orders_status_created` (`status`,`created_at`),
  ADD KEY `idx_orders_delivery_partner_status` (`delivery_partner_id`,`status`);

--
-- Indexes for table `order_items`
--
ALTER TABLE `order_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_order_items_order` (`order_id`);

--
-- Indexes for table `order_reviews`
--
ALTER TABLE `order_reviews`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `order_id` (`order_id`),
  ADD KEY `idx_order_reviews_published_created` (`is_published`,`created_at`);

--
-- Indexes for table `order_status_history`
--
ALTER TABLE `order_status_history`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_order_status_order_created` (`order_id`,`created_at`);

--
-- Indexes for table `party_bookings`
--
ALTER TABLE `party_bookings`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_party_bookings_customer` (`customer_id`),
  ADD KEY `idx_party_bookings_date_status` (`booking_date`,`status`),
  ADD KEY `idx_party_bookings_phone` (`customer_phone`);

--
-- Indexes for table `store_settings`
--
ALTER TABLE `store_settings`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `admin_audit_log`
--
ALTER TABLE `admin_audit_log`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `order_items`
--
ALTER TABLE `order_items`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT for table `order_status_history`
--
ALTER TABLE `order_status_history`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=61;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `cake_enquiries`
--
ALTER TABLE `cake_enquiries`
  ADD CONSTRAINT `fk_cake_enquiries_customer` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `customer_addresses`
--
ALTER TABLE `customer_addresses`
  ADD CONSTRAINT `fk_addresses_customer` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `customer_favorites`
--
ALTER TABLE `customer_favorites`
  ADD CONSTRAINT `fk_customer_favorites_customer` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `loyalty_transactions`
--
ALTER TABLE `loyalty_transactions`
  ADD CONSTRAINT `fk_loyalty_customer` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `menu_customization_groups`
--
ALTER TABLE `menu_customization_groups`
  ADD CONSTRAINT `fk_customization_groups_item` FOREIGN KEY (`menu_item_id`) REFERENCES `menu_items` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `menu_customization_options`
--
ALTER TABLE `menu_customization_options`
  ADD CONSTRAINT `fk_customization_options_group` FOREIGN KEY (`group_id`) REFERENCES `menu_customization_groups` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `menu_items`
--
ALTER TABLE `menu_items`
  ADD CONSTRAINT `fk_menu_items_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`);

--
-- Constraints for table `orders`
--
ALTER TABLE `orders`
  ADD CONSTRAINT `fk_orders_customer` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_orders_delivery_partner` FOREIGN KEY (`delivery_partner_id`) REFERENCES `delivery_partners` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `order_items`
--
ALTER TABLE `order_items`
  ADD CONSTRAINT `fk_order_items_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `order_reviews`
--
ALTER TABLE `order_reviews`
  ADD CONSTRAINT `fk_order_reviews_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `order_status_history`
--
ALTER TABLE `order_status_history`
  ADD CONSTRAINT `fk_order_status_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `party_bookings`
--
ALTER TABLE `party_bookings`
  ADD CONSTRAINT `fk_party_bookings_customer` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE SET NULL;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
