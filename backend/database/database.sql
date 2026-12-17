-- =============================================================================
-- WALZADE HEALTH & FITNESS CLUB - MySQL 8+ Normalized Database Schema
-- Compatible with MySQL 8.0+ (and MariaDB 10.4+ fallback)
-- =============================================================================

CREATE DATABASE IF NOT EXISTS `walzade_fitness`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `walzade_fitness`;

-- 1. Administrators
CREATE TABLE IF NOT EXISTS `admins` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(180) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `must_change_password` TINYINT(1) NOT NULL DEFAULT 1,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `last_login_at` DATETIME NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_admins_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Login Rate Limiting Log
CREATE TABLE IF NOT EXISTS `login_attempts` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `ip_address` VARCHAR(45) NOT NULL,
  `email` VARCHAR(180) NOT NULL,
  `success` TINYINT(1) NOT NULL DEFAULT 0,
  `attempted_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_login_ip_time` (`ip_address`, `attempted_at`),
  KEY `idx_login_email_time` (`email`, `attempted_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Admin Sessions (server-side session tracking & audit)
CREATE TABLE IF NOT EXISTS `admin_sessions` (
  `id` CHAR(64) NOT NULL,
  `admin_id` INT UNSIGNED NOT NULL,
  `ip_address` VARCHAR(45) NOT NULL,
  `user_agent` VARCHAR(255) NULL DEFAULT NULL,
  `expires_at` DATETIME NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_admin_sessions_admin` (`admin_id`),
  KEY `idx_admin_sessions_expires` (`expires_at`),
  CONSTRAINT `fk_admin_sessions_admin`
    FOREIGN KEY (`admin_id`) REFERENCES `admins` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Website Settings (singleton row id = 1)
CREATE TABLE IF NOT EXISTS `website_settings` (
  `id` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  `business_name` VARCHAR(180) NOT NULL DEFAULT 'Walzade Health & Fitness Club',
  `tagline` VARCHAR(255) NOT NULL DEFAULT 'Train Stronger. Live Healthier.',
  `city_region` VARCHAR(180) NOT NULL DEFAULT 'Nashik, Maharashtra, India',
  `full_address` VARCHAR(500) NOT NULL DEFAULT 'Walzade Health & Fitness Club, Nashik, Maharashtra',
  `address_confirmed` TINYINT(1) NOT NULL DEFAULT 0,
  `reference_location_1` VARCHAR(180) NOT NULL DEFAULT 'College Road, Nashik',
  `reference_location_2` VARCHAR(180) NOT NULL DEFAULT 'Om Nagar / Adgaon Naka, Nashik',
  `google_maps_url` VARCHAR(500) NOT NULL DEFAULT '',
  `google_maps_embed_url` VARCHAR(700) NOT NULL DEFAULT '',
  `directions_url` VARCHAR(500) NOT NULL DEFAULT '',
  `contact_number` VARCHAR(40) NOT NULL DEFAULT '',
  `whatsapp_number` VARCHAR(40) NOT NULL DEFAULT '',
  `email` VARCHAR(180) NOT NULL DEFAULT '',
  `instagram_url` VARCHAR(300) NOT NULL DEFAULT '',
  `facebook_url` VARCHAR(300) NOT NULL DEFAULT '',
  `youtube_url` VARCHAR(300) NOT NULL DEFAULT '',
  `working_days` VARCHAR(120) NOT NULL DEFAULT 'Monday to Saturday',
  `morning_hours` VARCHAR(120) NOT NULL DEFAULT '5:30 AM – 12:30 PM',
  `evening_hours` VARCHAR(120) NOT NULL DEFAULT '4:00 PM – 9:30 PM',
  `extended_closing` VARCHAR(120) NOT NULL DEFAULT 'Up to 10:00 PM',
  `sunday_status` VARCHAR(255) NOT NULL DEFAULT 'Please contact the gym for Sunday availability.',
  `logo_url` VARCHAR(500) NOT NULL DEFAULT '',
  `logo_text` VARCHAR(120) NOT NULL DEFAULT 'Walzade Health & Fitness Club',
  `hero_image_url` VARCHAR(500) NOT NULL DEFAULT '/images/hero-interior-split.webp',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Membership Plans
CREATE TABLE IF NOT EXISTS `membership_plans` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slug` VARCHAR(80) NOT NULL,
  `name` VARCHAR(120) NOT NULL,
  `duration_months` TINYINT UNSIGNED NOT NULL,
  `duration_label` VARCHAR(80) NOT NULL,
  `price_inr` DECIMAL(10,2) NOT NULL,
  `subtitle` VARCHAR(255) NOT NULL DEFAULT '',
  `features_json` JSON NOT NULL,
  `is_featured` TINYINT(1) NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `display_order` SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_membership_plans_slug` (`slug`),
  KEY `idx_membership_plans_active_order` (`is_active`, `display_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Membership Enquiries
CREATE TABLE IF NOT EXISTS `membership_enquiries` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `reference_number` VARCHAR(40) NOT NULL,
  `plan_id` INT UNSIGNED NULL DEFAULT NULL,
  `plan_name_snapshot` VARCHAR(120) NOT NULL,
  `plan_price_snapshot` DECIMAL(10,2) NOT NULL,
  `customer_name` VARCHAR(120) NOT NULL,
  `mobile_number` VARCHAR(30) NOT NULL,
  `fitness_goal` VARCHAR(120) NOT NULL,
  `preferred_time` VARCHAR(80) NOT NULL,
  `wants_gym_visit` TINYINT(1) NOT NULL DEFAULT 0,
  `notes` TEXT NULL,
  `status` ENUM('new', 'contacted', 'resolved') NOT NULL DEFAULT 'new',
  `admin_notes` TEXT NULL,
  `ip_address` VARCHAR(45) NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_membership_enquiries_ref` (`reference_number`),
  KEY `idx_membership_enquiries_status_created` (`status`, `created_at`),
  KEY `idx_membership_enquiries_plan` (`plan_id`),
  CONSTRAINT `fk_membership_enquiries_plan`
    FOREIGN KEY (`plan_id`) REFERENCES `membership_plans` (`id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. General Contact Enquiries
CREATE TABLE IF NOT EXISTS `contact_enquiries` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `reference_number` VARCHAR(40) NOT NULL,
  `customer_name` VARCHAR(120) NOT NULL,
  `mobile_number` VARCHAR(30) NOT NULL,
  `email` VARCHAR(180) NULL DEFAULT NULL,
  `enquiry_type` VARCHAR(80) NOT NULL DEFAULT 'General Enquiry',
  `subject` VARCHAR(180) NULL DEFAULT NULL,
  `message` TEXT NOT NULL,
  `status` ENUM('new', 'contacted', 'resolved') NOT NULL DEFAULT 'new',
  `admin_notes` TEXT NULL,
  `ip_address` VARCHAR(45) NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_contact_enquiries_ref` (`reference_number`),
  KEY `idx_contact_enquiries_status_created` (`status`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Workout Categories
CREATE TABLE IF NOT EXISTS `workout_categories` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slug` VARCHAR(80) NOT NULL,
  `name` VARCHAR(120) NOT NULL,
  `subtitle` VARCHAR(255) NOT NULL DEFAULT '',
  `description` TEXT NOT NULL,
  `illustration_url` VARCHAR(500) NOT NULL DEFAULT '',
  `accent_color` VARCHAR(20) NOT NULL DEFAULT '#F04438',
  `display_order` SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_workout_categories_slug` (`slug`),
  KEY `idx_workout_categories_order` (`is_active`, `display_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Exercises
CREATE TABLE IF NOT EXISTS `exercises` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `category_id` INT UNSIGNED NOT NULL,
  `name` VARCHAR(160) NOT NULL,
  `slug` VARCHAR(160) NOT NULL,
  `target_muscle` VARCHAR(160) NOT NULL,
  `equipment_required` VARCHAR(160) NOT NULL,
  `difficulty` ENUM('Beginner', 'Intermediate', 'All Levels') NOT NULL DEFAULT 'Beginner',
  `image_url` VARCHAR(500) NOT NULL DEFAULT '',
  `instructions_json` JSON NOT NULL,
  `posture_cues` TEXT NOT NULL,
  `common_mistakes` TEXT NOT NULL,
  `beginner_guidance` TEXT NOT NULL,
  `suggested_sets` VARCHAR(60) NOT NULL DEFAULT '3 Sets',
  `suggested_reps` VARCHAR(60) NOT NULL DEFAULT '10–12 Reps',
  `rest_interval` VARCHAR(60) NOT NULL DEFAULT '60–90 sec',
  `display_order` SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_exercises_cat_slug` (`category_id`, `slug`),
  KEY `idx_exercises_category_order` (`category_id`, `is_active`, `display_order`),
  CONSTRAINT `fk_exercises_category`
    FOREIGN KEY (`category_id`) REFERENCES `workout_categories` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Nutrition & Supplement Educational Articles
CREATE TABLE IF NOT EXISTS `nutrition_articles` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slug` VARCHAR(120) NOT NULL,
  `category` ENUM('Protein', 'Creatine', 'Pre-workout', 'Post-workout', 'General Nutrition') NOT NULL,
  `title` VARCHAR(180) NOT NULL,
  `summary` VARCHAR(400) NOT NULL,
  `content_sections_json` JSON NOT NULL,
  `key_points_json` JSON NOT NULL,
  `faq_json` JSON NULL,
  `image_url` VARCHAR(500) NOT NULL DEFAULT '',
  `is_published` TINYINT(1) NOT NULL DEFAULT 1,
  `display_order` SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_nutrition_articles_slug` (`slug`),
  KEY `idx_nutrition_articles_pub_order` (`is_published`, `display_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Equipment Categories
CREATE TABLE IF NOT EXISTS `equipment_categories` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slug` VARCHAR(80) NOT NULL,
  `name` VARCHAR(120) NOT NULL,
  `subtitle` VARCHAR(255) NOT NULL DEFAULT '',
  `description` TEXT NOT NULL,
  `image_url` VARCHAR(500) NOT NULL DEFAULT '',
  `accent_color` VARCHAR(20) NOT NULL DEFAULT '#EF4444',
  `display_order` SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_equipment_categories_slug` (`slug`),
  KEY `idx_equipment_categories_order` (`is_active`, `display_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Gym Equipment Items (proposed examples editable by admin; unverified until client confirmation)
CREATE TABLE IF NOT EXISTS `equipment_items` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `category_id` INT UNSIGNED NOT NULL,
  `name` VARCHAR(160) NOT NULL,
  `slug` VARCHAR(160) NOT NULL,
  `target_area` VARCHAR(160) NOT NULL DEFAULT '',
  `description` TEXT NOT NULL,
  `image_url` VARCHAR(500) NOT NULL DEFAULT '',
  `is_verified` TINYINT(1) NOT NULL DEFAULT 0,
  `display_order` SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_equipment_items_cat_slug` (`category_id`, `slug`),
  KEY `idx_equipment_items_cat_order` (`category_id`, `is_active`, `display_order`),
  CONSTRAINT `fk_equipment_items_category`
    FOREIGN KEY (`category_id`) REFERENCES `equipment_categories` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. Fitness Programs
CREATE TABLE IF NOT EXISTS `fitness_programs` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slug` VARCHAR(100) NOT NULL,
  `title` VARCHAR(160) NOT NULL,
  `tagline` VARCHAR(255) NOT NULL DEFAULT '',
  `introduction` TEXT NOT NULL,
  `target_audience` VARCHAR(400) NOT NULL DEFAULT '',
  `training_focus` TEXT NOT NULL,
  `relevant_categories_json` JSON NOT NULL,
  `coaching_approach` TEXT NOT NULL,
  `educational_note` VARCHAR(500) NOT NULL DEFAULT 'General fitness education; training routines are personalized on the club floor with coach guidance.',
  `image_url` VARCHAR(500) NOT NULL DEFAULT '',
  `accent_color` VARCHAR(20) NOT NULL DEFAULT '#EF4444',
  `display_order` SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_fitness_programs_slug` (`slug`),
  KEY `idx_fitness_programs_order` (`is_active`, `display_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. Sports Nutrition & Supplement Products (informational showcase only, not for e-commerce sale)
CREATE TABLE IF NOT EXISTS `supplement_products` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slug` VARCHAR(140) NOT NULL,
  `category` ENUM('Protein Supplements', 'Creatine', 'Pre-workout', 'Post-workout', 'Other Sports Nutrition') NOT NULL,
  `name` VARCHAR(180) NOT NULL,
  `general_purpose` VARCHAR(255) NOT NULL DEFAULT '',
  `description` TEXT NOT NULL,
  `usage_notes` TEXT NOT NULL,
  `image_url` VARCHAR(500) NOT NULL DEFAULT '',
  `is_stock_confirmed` TINYINT(1) NOT NULL DEFAULT 0,
  `display_order` SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  `is_published` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_supplement_products_slug` (`slug`),
  KEY `idx_supplement_products_cat_order` (`category`, `is_published`, `display_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 15. Photo Gallery
CREATE TABLE IF NOT EXISTS `gallery_photos` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(180) NOT NULL,
  `category` VARCHAR(100) NOT NULL DEFAULT 'Club Facilities',
  `caption` VARCHAR(400) NOT NULL DEFAULT '',
  `image_url` VARCHAR(500) NOT NULL,
  `display_order` SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  `is_published` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_gallery_photos_pub_order` (`is_published`, `display_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 16. Training Videos (Maximum 4 slots)
CREATE TABLE IF NOT EXISTS `training_videos` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slot_number` TINYINT UNSIGNED NOT NULL,
  `title` VARCHAR(180) NOT NULL,
  `category` VARCHAR(100) NOT NULL,
  `description` TEXT NOT NULL,
  `video_url` VARCHAR(500) NULL DEFAULT NULL,
  `thumbnail_url` VARCHAR(500) NULL DEFAULT NULL,
  `mime_type` VARCHAR(80) NULL DEFAULT NULL,
  `file_size_bytes` BIGINT UNSIGNED NULL DEFAULT NULL,
  `is_published` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_training_videos_slot` (`slot_number`),
  CONSTRAINT `chk_training_videos_slot` CHECK (`slot_number` BETWEEN 1 AND 4)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 17. Coaches (editable profiles; keep empty/unpublished until client supplies real staff details)
CREATE TABLE IF NOT EXISTS `coaches` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NOT NULL,
  `designation` VARCHAR(120) NOT NULL,
  `is_senior` TINYINT(1) NOT NULL DEFAULT 0,
  `experience` VARCHAR(120) NOT NULL DEFAULT '',
  `specialization` VARCHAR(255) NOT NULL DEFAULT '',
  `bio` TEXT NOT NULL,
  `photo_url` VARCHAR(500) NOT NULL DEFAULT '',
  `display_order` SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  `is_published` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_coaches_pub_order` (`is_published`, `display_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 18. Uploaded Media Assets
CREATE TABLE IF NOT EXISTS `media_assets` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `file_name` VARCHAR(255) NOT NULL,
  `original_name` VARCHAR(255) NOT NULL,
  `file_path` VARCHAR(500) NOT NULL,
  `mime_type` VARCHAR(100) NOT NULL,
  `file_size_bytes` BIGINT UNSIGNED NOT NULL,
  `asset_type` ENUM('image', 'video') NOT NULL DEFAULT 'image',
  `section_tag` VARCHAR(80) NOT NULL DEFAULT 'general',
  `alt_text` VARCHAR(255) NOT NULL DEFAULT '',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_media_assets_type_section` (`asset_type`, `section_tag`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
