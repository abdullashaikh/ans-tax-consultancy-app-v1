-- ================================================================
-- ANS Tax Consultancy — OTP Authentication Schema Migration
-- ================================================================
-- Migration:   002_otp_authentication.sql
-- Database:    db_ans_tax_consultancy
-- Engine:      MySQL 8.0+  ·  InnoDB  ·  utf8mb4  ·  UTC
-- Description: Creates the otp_challenges table for Email and Mobile
--              OTP authentication, verification tracking, and rate
--              limiting using Resend / provider abstraction.
-- ================================================================

USE `db_ans_tax_consultancy`;

SET NAMES utf8mb4;
SET time_zone = '+00:00';

CREATE TABLE IF NOT EXISTS `otp_challenges` (
  `id`                  BIGINT UNSIGNED  NOT NULL AUTO_INCREMENT,
  `public_id`           CHAR(36)         NOT NULL,
  `user_id`             BIGINT UNSIGNED  NULL DEFAULT NULL,
  `channel`             ENUM('EMAIL', 'MOBILE') NOT NULL,
  `purpose`             ENUM('LOGIN', 'REGISTRATION', 'VERIFY_EMAIL', 'VERIFY_MOBILE', 'PASSWORD_RESET', 'CHANGE_EMAIL', 'CHANGE_MOBILE', 'STEP_UP_AUTH') NOT NULL,
  `destination_hash`    VARCHAR(64)      NOT NULL COMMENT 'SHA-256 hash of normalized destination for privacy-preserving lookup and rate limiting',
  `destination_masked`  VARCHAR(100)     NOT NULL COMMENT 'Masked destination for safe client display (e.g. +91 98*** **210 or r***@example.com)',
  `provider`            VARCHAR(50)      NOT NULL DEFAULT 'RESEND',
  `provider_request_id` VARCHAR(255)     NULL DEFAULT NULL COMMENT 'Provider specific reference or code hash',
  `status`              ENUM('PENDING', 'VERIFIED', 'EXPIRED', 'BLOCKED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
  `attempts`            TINYINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Number of verification attempts made',
  `max_attempts`        TINYINT UNSIGNED NOT NULL DEFAULT 5 COMMENT 'Maximum allowed verification attempts before challenge is blocked',
  `resend_count`        TINYINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'Number of times OTP was resent for this challenge',
  `last_resend_at`      TIMESTAMP        NULL DEFAULT NULL COMMENT 'Timestamp of last resend for cooldown calculation',
  `expires_at`          TIMESTAMP        NOT NULL COMMENT 'Challenge expiration timestamp (default 5 minutes)',
  `verified_at`         TIMESTAMP        NULL DEFAULT NULL COMMENT 'Timestamp when OTP was successfully verified',
  `ip_address`          VARCHAR(45)      NULL DEFAULT NULL COMMENT 'Client IP requesting OTP',
  `user_agent`          VARCHAR(500)     NULL DEFAULT NULL COMMENT 'Client User-Agent',
  `created_at`          TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`          TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_otp_challenges_public_id` (`public_id`),
  KEY `idx_otp_dest_hash_status` (`destination_hash`, `status`),
  KEY `idx_otp_user_id` (`user_id`),
  KEY `idx_otp_expires_at` (`expires_at`),
  KEY `idx_otp_created_at` (`created_at`),
  CONSTRAINT `fk_otp_challenges_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
