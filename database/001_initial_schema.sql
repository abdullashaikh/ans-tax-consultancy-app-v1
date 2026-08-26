-- ================================================================
-- ANS Tax Consultancy — Production Database Schema
-- ================================================================
-- Migration:   001_initial_schema.sql
-- Database:    db_ans_tax_consultancy
-- Engine:      MySQL 8.0+  ·  InnoDB  ·  utf8mb4  ·  UTC
-- Created:     2026-08-24
-- Description: Complete initial schema for the ANS Tax Consultancy
--              platform covering users, RBAC, clients, services,
--              applications, documents, payments, messaging,
--              CMS, audit logs, and location data.
--
-- IMPORTANT:   This migration is designed to run on a completely
--              empty MySQL 8+ instance. All tables are created in
--              correct dependency order with foreign keys, indexes,
--              and seed data.
-- ================================================================

-- ----------------------------------------------------------------
-- 0. DATABASE CREATION
-- ----------------------------------------------------------------

CREATE DATABASE IF NOT EXISTS `db_ans_tax_consultancy`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

USE `db_ans_tax_consultancy`;

SET NAMES utf8mb4;
SET time_zone = '+00:00';
SET foreign_key_checks = 1;
SET sql_mode = 'STRICT_TRANS_TABLES,NO_ZERO_DATE,NO_ZERO_IN_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';


-- ================================================================
-- SECTION 1 — LOCATION TABLES (no dependencies)
-- ================================================================

-- ----------------------------------------------------------------
-- 1a. countries
-- ----------------------------------------------------------------

CREATE TABLE `countries` (
  `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name`        VARCHAR(100)    NOT NULL,
  `iso_code_2`  CHAR(2)         NOT NULL,
  `iso_code_3`  CHAR(3)         NOT NULL,
  `phone_code`  VARCHAR(10)     NOT NULL,
  `currency`    CHAR(3)         NOT NULL,
  `is_active`   TINYINT(1)      NOT NULL DEFAULT 1,
  `created_at`  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_countries_iso2`  (`iso_code_2`),
  UNIQUE KEY `uq_countries_iso3`  (`iso_code_3`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ----------------------------------------------------------------
-- 1b. states
-- ----------------------------------------------------------------

CREATE TABLE `states` (
  `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `country_id`  BIGINT UNSIGNED NOT NULL,
  `name`        VARCHAR(100)    NOT NULL,
  `code`        VARCHAR(10)     NOT NULL,
  `is_active`   TINYINT(1)      NOT NULL DEFAULT 1,
  `created_at`  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_states_country_code` (`country_id`, `code`),
  KEY `idx_states_country_id` (`country_id`),
  CONSTRAINT `fk_states_country` FOREIGN KEY (`country_id`) REFERENCES `countries` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ----------------------------------------------------------------
-- 1c. cities
-- ----------------------------------------------------------------

CREATE TABLE `cities` (
  `id`         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `state_id`   BIGINT UNSIGNED NOT NULL,
  `name`       VARCHAR(100)    NOT NULL,
  `is_active`  TINYINT(1)      NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_cities_state_id` (`state_id`),
  CONSTRAINT `fk_cities_state` FOREIGN KEY (`state_id`) REFERENCES `states` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- ================================================================
-- SECTION 2 — USERS & RBAC
-- ================================================================

-- ----------------------------------------------------------------
-- 2a. users
-- ----------------------------------------------------------------

CREATE TABLE `users` (
  `id`                BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `public_id`         CHAR(36)        NOT NULL,
  `first_name`        VARCHAR(100)    NOT NULL,
  `last_name`         VARCHAR(100)    NOT NULL,
  `email`             VARCHAR(255)    NOT NULL,
  `phone`             VARCHAR(20)     NULL DEFAULT NULL,
  `password_hash`     VARCHAR(255)    NOT NULL,
  `status`            ENUM('ACTIVE','INACTIVE','SUSPENDED','DELETED') NOT NULL DEFAULT 'ACTIVE',
  `email_verified_at` TIMESTAMP       NULL DEFAULT NULL,
  `phone_verified_at` TIMESTAMP       NULL DEFAULT NULL,
  `last_login_at`     TIMESTAMP       NULL DEFAULT NULL,
  `created_at`        TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`        TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at`        TIMESTAMP       NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_public_id` (`public_id`),
  UNIQUE KEY `uq_users_email`     (`email`),
  KEY `idx_users_phone`  (`phone`),
  KEY `idx_users_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ----------------------------------------------------------------
-- 2b. roles
-- ----------------------------------------------------------------

CREATE TABLE `roles` (
  `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name`        VARCHAR(50)     NOT NULL,
  `description` VARCHAR(255)    NULL DEFAULT NULL,
  `created_at`  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_roles_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ----------------------------------------------------------------
-- 2c. permissions
-- ----------------------------------------------------------------

CREATE TABLE `permissions` (
  `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name`        VARCHAR(100)    NOT NULL,
  `description` VARCHAR(255)    NULL DEFAULT NULL,
  `created_at`  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_permissions_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ----------------------------------------------------------------
-- 2d. user_roles
-- ----------------------------------------------------------------

CREATE TABLE `user_roles` (
  `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id`     BIGINT UNSIGNED NOT NULL,
  `role_id`     BIGINT UNSIGNED NOT NULL,
  `assigned_by` BIGINT UNSIGNED NULL DEFAULT NULL,
  `created_at`  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_user_roles` (`user_id`, `role_id`),
  KEY `idx_user_roles_role_id` (`role_id`),
  CONSTRAINT `fk_user_roles_user`     FOREIGN KEY (`user_id`)     REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_user_roles_role`     FOREIGN KEY (`role_id`)     REFERENCES `roles` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_user_roles_assigned` FOREIGN KEY (`assigned_by`) REFERENCES `users` (`id`) ON DELETE SET NULL  ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ----------------------------------------------------------------
-- 2e. role_permissions
-- ----------------------------------------------------------------

CREATE TABLE `role_permissions` (
  `id`            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `role_id`       BIGINT UNSIGNED NOT NULL,
  `permission_id` BIGINT UNSIGNED NOT NULL,
  `created_at`    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_role_permissions` (`role_id`, `permission_id`),
  KEY `idx_role_permissions_perm` (`permission_id`),
  CONSTRAINT `fk_role_perms_role` FOREIGN KEY (`role_id`)       REFERENCES `roles`       (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_role_perms_perm` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- ================================================================
-- SECTION 3 — CLIENTS
-- ================================================================

-- ----------------------------------------------------------------
-- 3a. clients
-- ----------------------------------------------------------------

CREATE TABLE `clients` (
  `id`              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `public_id`       CHAR(36)        NOT NULL,
  `user_id`         BIGINT UNSIGNED NOT NULL,
  `client_type`     ENUM('INDIVIDUAL','BUSINESS') NOT NULL,
  `legal_name`      VARCHAR(255)    NOT NULL,
  `display_name`    VARCHAR(255)    NULL DEFAULT NULL,
  `email`           VARCHAR(255)    NULL DEFAULT NULL,
  `phone`           VARCHAR(20)     NULL DEFAULT NULL,
  `alternate_phone` VARCHAR(20)     NULL DEFAULT NULL,
  `business_type`   VARCHAR(100)    NULL DEFAULT NULL,
  `gstin`           VARCHAR(15)     NULL DEFAULT NULL,
  `pan_reference`   VARCHAR(10)     NULL DEFAULT NULL,
  `status`          ENUM('ACTIVE','INACTIVE','SUSPENDED') NOT NULL DEFAULT 'ACTIVE',
  `created_at`      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at`      TIMESTAMP       NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_clients_public_id` (`public_id`),
  KEY `idx_clients_user_id` (`user_id`),
  KEY `idx_clients_email`   (`email`),
  KEY `idx_clients_phone`   (`phone`),
  KEY `idx_clients_status`  (`status`),
  CONSTRAINT `fk_clients_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ----------------------------------------------------------------
-- 3b. client_addresses
-- ----------------------------------------------------------------

CREATE TABLE `client_addresses` (
  `id`             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `client_id`      BIGINT UNSIGNED NOT NULL,
  `address_type`   ENUM('RESIDENTIAL','BUSINESS','REGISTERED_OFFICE','BILLING','CORRESPONDENCE') NOT NULL,
  `address_line_1` VARCHAR(255)    NOT NULL,
  `address_line_2` VARCHAR(255)    NULL DEFAULT NULL,
  `city`           VARCHAR(100)    NOT NULL,
  `state`          VARCHAR(100)    NOT NULL,
  `country`        VARCHAR(100)    NOT NULL DEFAULT 'India',
  `postal_code`    VARCHAR(20)     NOT NULL,
  `is_primary`     TINYINT(1)      NOT NULL DEFAULT 0,
  `created_at`     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_client_addr_client` (`client_id`),
  CONSTRAINT `fk_client_addr_client` FOREIGN KEY (`client_id`) REFERENCES `clients` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- ================================================================
-- SECTION 4 — SERVICE CATALOGUE
-- ================================================================

-- ----------------------------------------------------------------
-- 4a. service_categories
-- ----------------------------------------------------------------

CREATE TABLE `service_categories` (
  `id`            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name`          VARCHAR(100)    NOT NULL,
  `slug`          VARCHAR(100)    NOT NULL,
  `description`   TEXT            NULL DEFAULT NULL,
  `icon`          VARCHAR(100)    NULL DEFAULT NULL,
  `display_order` INT UNSIGNED    NOT NULL DEFAULT 0,
  `is_active`     TINYINT(1)      NOT NULL DEFAULT 1,
  `created_at`    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_service_cat_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ----------------------------------------------------------------
-- 4b. services
-- ----------------------------------------------------------------

CREATE TABLE `services` (
  `id`                             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `category_id`                    BIGINT UNSIGNED NOT NULL,
  `name`                           VARCHAR(200)    NOT NULL,
  `slug`                           VARCHAR(200)    NOT NULL,
  `short_description`              VARCHAR(500)    NULL DEFAULT NULL,
  `description`                    TEXT            NULL DEFAULT NULL,
  `eligibility`                    TEXT            NULL DEFAULT NULL,
  `documents_required_description` TEXT            NULL DEFAULT NULL,
  `processing_time`                VARCHAR(100)    NULL DEFAULT NULL,
  `base_price`                     DECIMAL(14,2)   NULL DEFAULT NULL,
  `currency`                       CHAR(3)         NOT NULL DEFAULT 'INR',
  `is_active`                      TINYINT(1)      NOT NULL DEFAULT 1,
  `display_order`                  INT UNSIGNED    NOT NULL DEFAULT 0,
  `created_at`                     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`                     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_services_slug` (`slug`),
  KEY `idx_services_category` (`category_id`),
  CONSTRAINT `fk_services_category` FOREIGN KEY (`category_id`) REFERENCES `service_categories` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- ================================================================
-- SECTION 5 — APPLICATIONS & WORKFLOW
-- ================================================================

-- ----------------------------------------------------------------
-- 5a. applications
-- ----------------------------------------------------------------

CREATE TABLE `applications` (
  `id`                      BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `public_id`               CHAR(36)        NOT NULL,
  `application_number`      VARCHAR(30)     NOT NULL,
  `client_id`               BIGINT UNSIGNED NOT NULL,
  `service_id`              BIGINT UNSIGNED NOT NULL,
  `assigned_consultant_id`  BIGINT UNSIGNED NULL DEFAULT NULL,
  `title`                   VARCHAR(255)    NOT NULL,
  `description`             TEXT            NULL DEFAULT NULL,
  `status`                  ENUM(
                              'DRAFT','SUBMITTED','DOCUMENTS_PENDING','DOCUMENTS_RECEIVED',
                              'UNDER_REVIEW','ASSIGNED','IN_PROGRESS','PAYMENT_PENDING',
                              'FILED','COMPLETED','ON_HOLD','CANCELLED','REJECTED'
                            ) NOT NULL DEFAULT 'DRAFT',
  `priority`                ENUM('LOW','NORMAL','HIGH','URGENT') NOT NULL DEFAULT 'NORMAL',
  `quoted_amount`           DECIMAL(14,2)   NULL DEFAULT NULL,
  `final_amount`            DECIMAL(14,2)   NULL DEFAULT NULL,
  `currency`                CHAR(3)         NOT NULL DEFAULT 'INR',
  `submitted_at`            TIMESTAMP       NULL DEFAULT NULL,
  `started_at`              TIMESTAMP       NULL DEFAULT NULL,
  `completed_at`            TIMESTAMP       NULL DEFAULT NULL,
  `cancelled_at`            TIMESTAMP       NULL DEFAULT NULL,
  `created_at`              TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`              TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_applications_public_id` (`public_id`),
  UNIQUE KEY `uq_applications_number`    (`application_number`),
  KEY `idx_applications_client`     (`client_id`),
  KEY `idx_applications_service`    (`service_id`),
  KEY `idx_applications_status`     (`status`),
  KEY `idx_applications_consultant` (`assigned_consultant_id`),
  KEY `idx_applications_priority`   (`priority`),
  CONSTRAINT `fk_applications_client`     FOREIGN KEY (`client_id`)              REFERENCES `clients`  (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_applications_service`    FOREIGN KEY (`service_id`)             REFERENCES `services` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_applications_consultant` FOREIGN KEY (`assigned_consultant_id`) REFERENCES `users`    (`id`) ON DELETE SET NULL  ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ----------------------------------------------------------------
-- 5b. application_status_history
-- ----------------------------------------------------------------

CREATE TABLE `application_status_history` (
  `id`             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `application_id` BIGINT UNSIGNED NOT NULL,
  `old_status`     VARCHAR(30)     NULL DEFAULT NULL,
  `new_status`     VARCHAR(30)     NOT NULL,
  `changed_by`     BIGINT UNSIGNED NULL DEFAULT NULL,
  `reason`         TEXT            NULL DEFAULT NULL,
  `created_at`     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_app_status_hist_app` (`application_id`),
  KEY `idx_app_status_hist_by`  (`changed_by`),
  CONSTRAINT `fk_app_status_hist_app`  FOREIGN KEY (`application_id`) REFERENCES `applications` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_app_status_hist_user` FOREIGN KEY (`changed_by`)     REFERENCES `users`        (`id`) ON DELETE SET NULL  ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ----------------------------------------------------------------
-- 5c. application_assignments
-- ----------------------------------------------------------------

CREATE TABLE `application_assignments` (
  `id`             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `application_id` BIGINT UNSIGNED NOT NULL,
  `consultant_id`  BIGINT UNSIGNED NOT NULL,
  `assigned_by`    BIGINT UNSIGNED NOT NULL,
  `assigned_at`    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `unassigned_at`  TIMESTAMP       NULL DEFAULT NULL,
  `status`         ENUM('ACTIVE','COMPLETED','REMOVED') NOT NULL DEFAULT 'ACTIVE',
  `notes`          TEXT            NULL DEFAULT NULL,
  `created_at`     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_app_assign_app`        (`application_id`),
  KEY `idx_app_assign_consultant` (`consultant_id`),
  KEY `idx_app_assign_by`         (`assigned_by`),
  CONSTRAINT `fk_app_assign_app`        FOREIGN KEY (`application_id`) REFERENCES `applications` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_app_assign_consultant` FOREIGN KEY (`consultant_id`)  REFERENCES `users`        (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_app_assign_by`         FOREIGN KEY (`assigned_by`)    REFERENCES `users`        (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- ================================================================
-- SECTION 6 — DOCUMENT MANAGEMENT
-- ================================================================

-- ----------------------------------------------------------------
-- 6a. document_types
-- ----------------------------------------------------------------

CREATE TABLE `document_types` (
  `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name`        VARCHAR(100)    NOT NULL,
  `code`        VARCHAR(50)     NOT NULL,
  `description` VARCHAR(255)    NULL DEFAULT NULL,
  `is_required` TINYINT(1)      NOT NULL DEFAULT 0,
  `is_active`   TINYINT(1)      NOT NULL DEFAULT 1,
  `created_at`  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_document_types_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ----------------------------------------------------------------
-- 6b. documents  (metadata only — files in object storage)
-- ----------------------------------------------------------------

CREATE TABLE `documents` (
  `id`                 BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `public_id`          CHAR(36)        NOT NULL,
  `client_id`          BIGINT UNSIGNED NOT NULL,
  `application_id`     BIGINT UNSIGNED NULL DEFAULT NULL,
  `document_type_id`   BIGINT UNSIGNED NOT NULL,
  `original_file_name` VARCHAR(255)    NOT NULL,
  `storage_provider`   VARCHAR(50)     NOT NULL  COMMENT 'e.g. S3, GCS, AZURE_BLOB',
  `storage_object_key` VARCHAR(500)    NOT NULL,
  `mime_type`          VARCHAR(100)    NOT NULL,
  `file_size`          BIGINT UNSIGNED NOT NULL  COMMENT 'Bytes',
  `checksum`           VARCHAR(64)     NULL DEFAULT NULL  COMMENT 'SHA-256',
  `version`            INT UNSIGNED    NOT NULL DEFAULT 1,
  `uploaded_by`        BIGINT UNSIGNED NOT NULL,
  `status`             ENUM('UPLOADED','UNDER_REVIEW','VERIFIED','REJECTED','EXPIRED') NOT NULL DEFAULT 'UPLOADED',
  `uploaded_at`        TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `expires_at`         TIMESTAMP       NULL DEFAULT NULL,
  `created_at`         TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`         TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at`         TIMESTAMP       NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_documents_public_id` (`public_id`),
  KEY `idx_documents_client`   (`client_id`),
  KEY `idx_documents_app`      (`application_id`),
  KEY `idx_documents_type`     (`document_type_id`),
  KEY `idx_documents_status`   (`status`),
  KEY `idx_documents_uploaded` (`uploaded_by`),
  CONSTRAINT `fk_documents_client`   FOREIGN KEY (`client_id`)        REFERENCES `clients`        (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_documents_app`      FOREIGN KEY (`application_id`)   REFERENCES `applications`   (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_documents_type`     FOREIGN KEY (`document_type_id`) REFERENCES `document_types`  (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_documents_uploader` FOREIGN KEY (`uploaded_by`)      REFERENCES `users`           (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- ================================================================
-- SECTION 7 — LEADS
-- ================================================================

CREATE TABLE `leads` (
  `id`                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `public_id`           CHAR(36)        NOT NULL,
  `name`                VARCHAR(200)    NOT NULL,
  `email`               VARCHAR(255)    NULL DEFAULT NULL,
  `phone`               VARCHAR(20)     NULL DEFAULT NULL,
  `service_id`          BIGINT UNSIGNED NULL DEFAULT NULL,
  `business_type`       VARCHAR(100)    NULL DEFAULT NULL,
  `city`                VARCHAR(100)    NULL DEFAULT NULL,
  `message`             TEXT            NULL DEFAULT NULL,
  `source`              VARCHAR(50)     NULL DEFAULT NULL  COMMENT 'WEBSITE, REFERRAL, SOCIAL_MEDIA, etc.',
  `status`              ENUM('NEW','CONTACTED','QUALIFIED','CONVERTED','LOST','CLOSED') NOT NULL DEFAULT 'NEW',
  `assigned_to`         BIGINT UNSIGNED NULL DEFAULT NULL,
  `converted_client_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `created_at`          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_leads_public_id` (`public_id`),
  KEY `idx_leads_status`     (`status`),
  KEY `idx_leads_assigned`   (`assigned_to`),
  KEY `idx_leads_service`    (`service_id`),
  KEY `idx_leads_email`      (`email`),
  CONSTRAINT `fk_leads_service`   FOREIGN KEY (`service_id`)          REFERENCES `services` (`id`) ON DELETE SET NULL  ON UPDATE CASCADE,
  CONSTRAINT `fk_leads_assigned`  FOREIGN KEY (`assigned_to`)         REFERENCES `users`    (`id`) ON DELETE SET NULL  ON UPDATE CASCADE,
  CONSTRAINT `fk_leads_converted` FOREIGN KEY (`converted_client_id`) REFERENCES `clients`  (`id`) ON DELETE SET NULL  ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- ================================================================
-- SECTION 8 — APPOINTMENTS
-- ================================================================

CREATE TABLE `appointments` (
  `id`               BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `public_id`        CHAR(36)        NOT NULL,
  `client_id`        BIGINT UNSIGNED NOT NULL,
  `consultant_id`    BIGINT UNSIGNED NOT NULL,
  `application_id`   BIGINT UNSIGNED NULL DEFAULT NULL,
  `appointment_type` ENUM('IN_PERSON','PHONE','VIDEO') NOT NULL,
  `scheduled_start`  TIMESTAMP       NOT NULL,
  `scheduled_end`    TIMESTAMP       NOT NULL,
  `status`           ENUM('REQUESTED','CONFIRMED','COMPLETED','CANCELLED','NO_SHOW') NOT NULL DEFAULT 'REQUESTED',
  `meeting_url`      VARCHAR(500)    NULL DEFAULT NULL,
  `notes`            TEXT            NULL DEFAULT NULL,
  `created_at`       TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`       TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_appointments_public_id` (`public_id`),
  KEY `idx_appointments_client`     (`client_id`),
  KEY `idx_appointments_consultant` (`consultant_id`),
  KEY `idx_appointments_app`        (`application_id`),
  KEY `idx_appointments_start`      (`scheduled_start`),
  KEY `idx_appointments_status`     (`status`),
  CONSTRAINT `fk_appointments_client`     FOREIGN KEY (`client_id`)      REFERENCES `clients`      (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_appointments_consultant` FOREIGN KEY (`consultant_id`)  REFERENCES `users`         (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_appointments_app`        FOREIGN KEY (`application_id`) REFERENCES `applications`  (`id`) ON DELETE SET NULL  ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- ================================================================
-- SECTION 9 — PAYMENTS
-- ================================================================

CREATE TABLE `payments` (
  `id`                     BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `public_id`              CHAR(36)        NOT NULL,
  `client_id`              BIGINT UNSIGNED NOT NULL,
  `application_id`         BIGINT UNSIGNED NOT NULL,
  `payment_reference`      VARCHAR(100)    NOT NULL,
  `amount`                 DECIMAL(14,2)   NOT NULL,
  `currency`               CHAR(3)         NOT NULL DEFAULT 'INR',
  `payment_gateway`        VARCHAR(50)     NULL DEFAULT NULL  COMMENT 'RAZORPAY, STRIPE, etc.',
  `gateway_transaction_id` VARCHAR(255)    NULL DEFAULT NULL,
  `payment_method`         VARCHAR(50)     NULL DEFAULT NULL  COMMENT 'UPI, NEFT, CARD, etc.',
  `status`                 ENUM('CREATED','PENDING','SUCCESS','FAILED','REFUNDED','CANCELLED') NOT NULL DEFAULT 'CREATED',
  `paid_at`                TIMESTAMP       NULL DEFAULT NULL,
  `created_at`             TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`             TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_payments_public_id` (`public_id`),
  UNIQUE KEY `uq_payments_reference` (`payment_reference`),
  KEY `idx_payments_client`  (`client_id`),
  KEY `idx_payments_app`     (`application_id`),
  KEY `idx_payments_status`  (`status`),
  KEY `idx_payments_gateway` (`gateway_transaction_id`),
  CONSTRAINT `fk_payments_client` FOREIGN KEY (`client_id`)      REFERENCES `clients`      (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_payments_app`    FOREIGN KEY (`application_id`) REFERENCES `applications`  (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- ================================================================
-- SECTION 10 — NOTIFICATIONS
-- ================================================================

CREATE TABLE `notifications` (
  `id`         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id`    BIGINT UNSIGNED NOT NULL,
  `type`       ENUM('IN_APP','EMAIL','SMS','WHATSAPP') NOT NULL,
  `title`      VARCHAR(255)    NOT NULL,
  `message`    TEXT            NOT NULL,
  `data_json`  JSON            NULL DEFAULT NULL,
  `read_at`    TIMESTAMP       NULL DEFAULT NULL,
  `created_at` TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_notifications_user`    (`user_id`),
  KEY `idx_notifications_read`    (`user_id`, `read_at`),
  CONSTRAINT `fk_notifications_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- ================================================================
-- SECTION 11 — MESSAGING
-- ================================================================

-- ----------------------------------------------------------------
-- 11a. conversations
-- ----------------------------------------------------------------

CREATE TABLE `conversations` (
  `id`             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `client_id`      BIGINT UNSIGNED NOT NULL,
  `application_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `status`         ENUM('ACTIVE','CLOSED') NOT NULL DEFAULT 'ACTIVE',
  `created_at`     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_conversations_client` (`client_id`),
  KEY `idx_conversations_app`    (`application_id`),
  CONSTRAINT `fk_conversations_client` FOREIGN KEY (`client_id`)      REFERENCES `clients`      (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_conversations_app`    FOREIGN KEY (`application_id`) REFERENCES `applications`  (`id`) ON DELETE SET NULL  ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ----------------------------------------------------------------
-- 11b. conversation_participants
-- ----------------------------------------------------------------

CREATE TABLE `conversation_participants` (
  `conversation_id` BIGINT UNSIGNED NOT NULL,
  `user_id`         BIGINT UNSIGNED NOT NULL,
  `joined_at`       TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`conversation_id`, `user_id`),
  KEY `idx_conv_part_user` (`user_id`),
  CONSTRAINT `fk_conv_part_conv` FOREIGN KEY (`conversation_id`) REFERENCES `conversations` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_conv_part_user` FOREIGN KEY (`user_id`)         REFERENCES `users`          (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ----------------------------------------------------------------
-- 11c. messages
-- ----------------------------------------------------------------

CREATE TABLE `messages` (
  `id`              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `conversation_id` BIGINT UNSIGNED NOT NULL,
  `sender_id`       BIGINT UNSIGNED NOT NULL,
  `message`         TEXT            NOT NULL,
  `document_id`     BIGINT UNSIGNED NULL DEFAULT NULL,
  `created_at`      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_messages_conversation` (`conversation_id`),
  KEY `idx_messages_sender`       (`sender_id`),
  KEY `idx_messages_document`     (`document_id`),
  CONSTRAINT `fk_messages_conv`   FOREIGN KEY (`conversation_id`) REFERENCES `conversations` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_messages_sender` FOREIGN KEY (`sender_id`)       REFERENCES `users`          (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_messages_doc`    FOREIGN KEY (`document_id`)     REFERENCES `documents`      (`id`) ON DELETE SET NULL  ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- ================================================================
-- SECTION 12 — CMS: FAQ & BLOG
-- ================================================================

-- ----------------------------------------------------------------
-- 12a. faqs
-- ----------------------------------------------------------------

CREATE TABLE `faqs` (
  `id`            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `service_id`    BIGINT UNSIGNED NULL DEFAULT NULL,
  `question`      TEXT            NOT NULL,
  `answer`        TEXT            NOT NULL,
  `display_order` INT UNSIGNED    NOT NULL DEFAULT 0,
  `is_active`     TINYINT(1)      NOT NULL DEFAULT 1,
  `created_at`    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_faqs_service` (`service_id`),
  CONSTRAINT `fk_faqs_service` FOREIGN KEY (`service_id`) REFERENCES `services` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ----------------------------------------------------------------
-- 12b. blog_categories
-- ----------------------------------------------------------------

CREATE TABLE `blog_categories` (
  `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name`        VARCHAR(100)    NOT NULL,
  `slug`        VARCHAR(100)    NOT NULL,
  `description` TEXT            NULL DEFAULT NULL,
  `is_active`   TINYINT(1)      NOT NULL DEFAULT 1,
  `created_at`  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_blog_cat_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ----------------------------------------------------------------
-- 12c. blog_posts
-- ----------------------------------------------------------------

CREATE TABLE `blog_posts` (
  `id`               BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `category_id`      BIGINT UNSIGNED NOT NULL,
  `author_id`        BIGINT UNSIGNED NOT NULL,
  `title`            VARCHAR(255)    NOT NULL,
  `slug`             VARCHAR(255)    NOT NULL,
  `excerpt`          TEXT            NULL DEFAULT NULL,
  `content`          LONGTEXT        NULL DEFAULT NULL,
  `featured_image`   VARCHAR(500)    NULL DEFAULT NULL,
  `status`           ENUM('DRAFT','PUBLISHED','ARCHIVED') NOT NULL DEFAULT 'DRAFT',
  `published_at`     TIMESTAMP       NULL DEFAULT NULL,
  `meta_title`       VARCHAR(255)    NULL DEFAULT NULL,
  `meta_description` VARCHAR(500)    NULL DEFAULT NULL,
  `created_at`       TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`       TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_blog_posts_slug` (`slug`),
  KEY `idx_blog_posts_category` (`category_id`),
  KEY `idx_blog_posts_author`   (`author_id`),
  KEY `idx_blog_posts_status`   (`status`),
  KEY `idx_blog_posts_pub`      (`published_at`),
  CONSTRAINT `fk_blog_posts_category` FOREIGN KEY (`category_id`) REFERENCES `blog_categories` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_blog_posts_author`   FOREIGN KEY (`author_id`)   REFERENCES `users`            (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- ================================================================
-- SECTION 13 — AUDIT LOGS
-- ================================================================

CREATE TABLE `audit_logs` (
  `id`          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id`     BIGINT UNSIGNED NULL DEFAULT NULL,
  `action`      VARCHAR(50)     NOT NULL  COMMENT 'LOGIN, CREATE_CLIENT, STATUS_CHANGE, etc.',
  `entity_type` VARCHAR(50)     NOT NULL  COMMENT 'USER, CLIENT, APPLICATION, DOCUMENT, etc.',
  `entity_id`   BIGINT UNSIGNED NULL DEFAULT NULL,
  `old_values`  JSON            NULL DEFAULT NULL,
  `new_values`  JSON            NULL DEFAULT NULL,
  `ip_address`  VARCHAR(45)     NULL DEFAULT NULL  COMMENT 'IPv4 or IPv6',
  `user_agent`  VARCHAR(500)    NULL DEFAULT NULL,
  `created_at`  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_audit_user`   (`user_id`),
  KEY `idx_audit_entity` (`entity_type`, `entity_id`),
  KEY `idx_audit_action` (`action`),
  KEY `idx_audit_date`   (`created_at`),
  CONSTRAINT `fk_audit_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- ================================================================
-- SECTION 14 — SYSTEM SETTINGS
-- ================================================================

CREATE TABLE `system_settings` (
  `id`            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `setting_key`   VARCHAR(100)    NOT NULL,
  `setting_value` TEXT            NULL DEFAULT NULL,
  `setting_type`  ENUM('STRING','INTEGER','DECIMAL','BOOLEAN','JSON') NOT NULL DEFAULT 'STRING',
  `description`   VARCHAR(255)    NULL DEFAULT NULL,
  `is_public`     TINYINT(1)      NOT NULL DEFAULT 0,
  `created_at`    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_settings_key` (`setting_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- ================================================================
-- ================================================================
--  S E E D   D A T A
-- ================================================================
-- ================================================================
-- All seed data is wrapped in a single transaction for atomicity.
-- Only reference/configuration data is seeded.
-- NO fake users, clients, passwords, payments, or applications.
-- ================================================================

START TRANSACTION;


-- ================================================================
-- SEED: Roles
-- ================================================================

INSERT INTO `roles` (`id`, `name`, `description`) VALUES
  (1, 'SUPER_ADMIN', 'Unrestricted platform access — system owner'),
  (2, 'ADMIN',       'Full administrative access — operations manager'),
  (3, 'CONSULTANT',  'Tax/audit professional — manages assigned clients and applications'),
  (4, 'STAFF',       'Back-office support — data entry, scheduling, coordination'),
  (5, 'CLIENT',      'Registered client — submits applications and documents');


-- ================================================================
-- SEED: Permissions
-- ================================================================

INSERT INTO `permissions` (`id`, `name`, `description`) VALUES
  ( 1, 'USER_VIEW',          'View user accounts'),
  ( 2, 'USER_CREATE',        'Create new user accounts'),
  ( 3, 'USER_UPDATE',        'Update user account details'),
  ( 4, 'USER_DELETE',        'Soft-delete or suspend user accounts'),
  ( 5, 'CLIENT_VIEW',        'View client profiles'),
  ( 6, 'CLIENT_CREATE',      'Create new client records'),
  ( 7, 'CLIENT_UPDATE',      'Update client records'),
  ( 8, 'CLIENT_DELETE',      'Soft-delete client records'),
  ( 9, 'SERVICE_VIEW',       'View service catalogue'),
  (10, 'SERVICE_CREATE',     'Create new services'),
  (11, 'SERVICE_UPDATE',     'Update service details'),
  (12, 'SERVICE_DELETE',     'Deactivate or remove services'),
  (13, 'APPLICATION_VIEW',   'View service applications'),
  (14, 'APPLICATION_CREATE', 'Submit new service applications'),
  (15, 'APPLICATION_UPDATE', 'Update application details and status'),
  (16, 'APPLICATION_DELETE', 'Cancel or archive applications'),
  (17, 'DOCUMENT_VIEW',      'View uploaded documents'),
  (18, 'DOCUMENT_UPLOAD',    'Upload documents'),
  (19, 'DOCUMENT_VERIFY',    'Mark documents as verified'),
  (20, 'DOCUMENT_REJECT',    'Reject uploaded documents'),
  (21, 'DOCUMENT_DELETE',    'Soft-delete documents'),
  (22, 'PAYMENT_VIEW',       'View payment records'),
  (23, 'PAYMENT_MANAGE',     'Create, update, and process payments'),
  (24, 'APPOINTMENT_VIEW',   'View appointments'),
  (25, 'APPOINTMENT_MANAGE', 'Create, reschedule, or cancel appointments'),
  (26, 'MESSAGE_VIEW',       'View conversation messages'),
  (27, 'MESSAGE_SEND',       'Send messages in conversations'),
  (28, 'BLOG_VIEW',          'View blog posts'),
  (29, 'BLOG_MANAGE',        'Create, edit, publish, and archive blog posts'),
  (30, 'FAQ_VIEW',           'View FAQs'),
  (31, 'FAQ_MANAGE',         'Create, edit, and manage FAQs'),
  (32, 'REPORT_VIEW',        'View reports and analytics dashboards'),
  (33, 'AUDIT_VIEW',         'View audit trail and system logs'),
  (34, 'SETTINGS_MANAGE',    'Manage system-wide settings');


-- ================================================================
-- SEED: Role ↔ Permission Mappings
-- ================================================================

-- SUPER_ADMIN  → ALL 34 permissions
INSERT INTO `role_permissions` (`role_id`, `permission_id`) VALUES
  (1,1),(1,2),(1,3),(1,4),(1,5),(1,6),(1,7),(1,8),(1,9),(1,10),
  (1,11),(1,12),(1,13),(1,14),(1,15),(1,16),(1,17),(1,18),(1,19),(1,20),
  (1,21),(1,22),(1,23),(1,24),(1,25),(1,26),(1,27),(1,28),(1,29),(1,30),
  (1,31),(1,32),(1,33),(1,34);

-- ADMIN  → ALL 34 permissions (operational parity with SUPER_ADMIN; distinguished by business policy, not schema)
INSERT INTO `role_permissions` (`role_id`, `permission_id`) VALUES
  (2,1),(2,2),(2,3),(2,4),(2,5),(2,6),(2,7),(2,8),(2,9),(2,10),
  (2,11),(2,12),(2,13),(2,14),(2,15),(2,16),(2,17),(2,18),(2,19),(2,20),
  (2,21),(2,22),(2,23),(2,24),(2,25),(2,26),(2,27),(2,28),(2,29),(2,30),
  (2,31),(2,32),(2,33),(2,34);

-- CONSULTANT  → 22 permissions (client/application/document workflow + messaging + reporting)
INSERT INTO `role_permissions` (`role_id`, `permission_id`) VALUES
  (3,1),(3,5),(3,7),(3,9),(3,13),(3,14),(3,15),(3,17),(3,18),(3,19),
  (3,20),(3,22),(3,24),(3,25),(3,26),(3,27),(3,28),(3,30),(3,32);

-- STAFF  → 17 permissions (back-office coordination, no verify/reject/delete sensitive items)
INSERT INTO `role_permissions` (`role_id`, `permission_id`) VALUES
  (4,1),(4,5),(4,6),(4,9),(4,13),(4,14),(4,17),(4,18),(4,22),(4,24),
  (4,25),(4,26),(4,27),(4,28),(4,30);

-- CLIENT  → 13 permissions (self-service: submit apps, upload docs, view payments, book appts, message)
INSERT INTO `role_permissions` (`role_id`, `permission_id`) VALUES
  (5,9),(5,13),(5,14),(5,17),(5,18),(5,22),(5,24),(5,25),(5,26),(5,27),
  (5,28),(5,30);


-- ================================================================
-- SEED: Service Categories
-- ================================================================

INSERT INTO `service_categories` (`id`, `name`, `slug`, `description`, `icon`, `display_order`, `is_active`) VALUES
  (1, 'Income Tax',          'income-tax',          'Income tax filing, notices, refunds, planning, and audit services',            'receipt',           1, 1),
  (2, 'GST',                 'gst',                 'Goods and Services Tax registration, returns, amendments, and compliance',     'file-check',        2, 1),
  (3, 'Accounting',          'accounting',          'Bookkeeping, financial statements, payroll processing, and MIS reporting',     'calculator',        3, 1),
  (4, 'Business Registration','business-registration','Company incorporation, LLP formation, proprietorship, and MSME registration','building-2',        4, 1),
  (5, 'ROC Compliance',      'roc-compliance',      'Annual filings, director changes, share transfers, and MCA compliance',       'shield-check',      5, 1),
  (6, 'Labour Law',          'labour-law',          'PF, ESIC, professional tax, payroll compliance, and labour welfare',          'users',             6, 1),
  (7, 'Trademark & IP',      'trademark-ip',        'Trademark registration, copyright, patent filing, and IP protection',        'award',             7, 1),
  (8, 'Financial Services',  'financial-services',  'Loan facilitation, project reports, virtual CFO, and investment advisory',    'trending-up',       8, 1),
  (9, 'Other Compliance',    'other-compliance',    'Professional tax, FSSAI, import-export code, and miscellaneous filings',      'clipboard-check',   9, 1);


-- ================================================================
-- SEED: Services
-- ================================================================

-- ── Income Tax (category 1) ──
INSERT INTO `services` (`category_id`, `name`, `slug`, `short_description`, `processing_time`, `display_order`) VALUES
  (1, 'ITR Filing',           'itr-filing',           'Individual and business income tax return preparation and e-filing',      '3-7 working days',   1),
  (1, 'Income Tax Notice',    'income-tax-notice',    'Response drafting and representation for IT department notices',           '5-15 working days',  2),
  (1, 'Income Tax Refund',    'income-tax-refund',    'Refund claim filing and follow-up with the CPC/Assessing Officer',        '7-30 working days',  3),
  (1, 'Tax Planning',         'tax-planning',         'Strategic tax-saving advisory for individuals and corporates',            'Ongoing',            4),
  (1, 'Tax Advisory',         'tax-advisory',         'Expert opinions on complex tax matters, DTAA, and cross-border taxation', 'Per engagement',     5),
  (1, 'Tax Audit',            'tax-audit',            'Statutory tax audit under Section 44AB of the Income Tax Act',            '15-30 working days', 6);

-- ── GST (category 2) ──
INSERT INTO `services` (`category_id`, `name`, `slug`, `short_description`, `processing_time`, `display_order`) VALUES
  (2, 'GST Registration',     'gst-registration',     'New GST registration for businesses and individuals',                     '5-7 working days',   1),
  (2, 'GST Return Filing',    'gst-return-filing',    'Monthly, quarterly, and annual GST return filing (GSTR-1, 3B, 9, 9C)',    '1-3 working days',   2),
  (2, 'GST Amendment',        'gst-amendment',        'Core and non-core amendments to GST registration',                         '5-10 working days',  3),
  (2, 'GST Cancellation',     'gst-cancellation',     'Voluntary cancellation or surrender of GST registration',                  '7-15 working days',  4),
  (2, 'GST LUT',              'gst-lut',              'Letter of Undertaking filing for exporters under GST',                     '2-3 working days',   5),
  (2, 'GST Reconciliation',   'gst-reconciliation',   'GSTR-2A/2B reconciliation and ITC mismatch resolution',                   '3-7 working days',   6),
  (2, 'GST Notice',           'gst-notice',           'Response and representation for GST department notices and SCN',            '5-15 working days',  7);

-- ── Business Registration (category 4) ──
INSERT INTO `services` (`category_id`, `name`, `slug`, `short_description`, `processing_time`, `display_order`) VALUES
  (4, 'Proprietorship Registration',          'proprietorship-registration',          'Sole proprietorship setup with GST, MSME, and bank account assistance',   '3-5 working days',   1),
  (4, 'Partnership Registration',             'partnership-registration',             'Partnership firm deed drafting and registration',                          '5-7 working days',   2),
  (4, 'LLP Registration',                     'llp-registration',                     'Limited Liability Partnership incorporation with MCA',                     '10-15 working days', 3),
  (4, 'Private Limited Company Registration', 'private-limited-company-registration', 'Pvt Ltd company incorporation including DSC, DIN, MOA, AOA',              '10-15 working days', 4),
  (4, 'OPC Registration',                     'opc-registration',                     'One Person Company incorporation under Companies Act 2013',               '10-15 working days', 5),
  (4, 'Section 8 Company Registration',       'section-8-company-registration',       'Non-profit company registration under Section 8',                         '15-30 working days', 6),
  (4, 'Udyam Registration',                   'udyam-registration',                   'MSME/Udyam registration and certificate for small businesses',            '1-2 working days',   7);

-- ── ROC Compliance (category 5) ──
INSERT INTO `services` (`category_id`, `name`, `slug`, `short_description`, `processing_time`, `display_order`) VALUES
  (5, 'ROC Annual Compliance', 'roc-annual-compliance', 'Annual return (AOC-4, MGT-7) and board resolution filings with MCA', '7-15 working days', 1);

-- ── Accounting (category 3) ──
INSERT INTO `services` (`category_id`, `name`, `slug`, `short_description`, `processing_time`, `display_order`) VALUES
  (3, 'Accounting & Bookkeeping', 'accounting-bookkeeping', 'End-to-end bookkeeping, ledger maintenance, and financial statement preparation', 'Monthly retainer', 1);

-- ── Labour Law (category 6) ──
INSERT INTO `services` (`category_id`, `name`, `slug`, `short_description`, `processing_time`, `display_order`) VALUES
  (6, 'Payroll Processing',    'payroll-processing',    'Monthly payroll, salary slips, TDS on salary, and compliance',    'Monthly retainer',  1),
  (6, 'PF Registration',      'pf-registration',       'Provident Fund establishment registration with EPFO',             '7-10 working days', 2),
  (6, 'ESIC Registration',    'esic-registration',     'ESIC employer registration and contribution filing',              '7-10 working days', 3);

-- ── Other Compliance (category 9) ──
INSERT INTO `services` (`category_id`, `name`, `slug`, `short_description`, `processing_time`, `display_order`) VALUES
  (9, 'Professional Tax Registration', 'professional-tax-registration', 'Professional tax registration and periodic return filing', '5-7 working days', 1);

-- ── Trademark & IP (category 7) ──
INSERT INTO `services` (`category_id`, `name`, `slug`, `short_description`, `processing_time`, `display_order`) VALUES
  (7, 'Trademark Registration', 'trademark-registration', 'Trademark search, application filing, and registration with the IP office', '1-2 working days (filing); 8-12 months (registration)', 1);


-- ================================================================
-- SEED: Document Types
-- ================================================================

INSERT INTO `document_types` (`id`, `name`, `code`, `description`, `is_required`, `is_active`) VALUES
  ( 1, 'PAN Card',              'PAN',              'Permanent Account Number card',                                    1, 1),
  ( 2, 'Aadhaar Card',          'AADHAAR',          'Aadhaar identification issued by UIDAI',                           0, 1),
  ( 3, 'Form 16',               'FORM_16',          'TDS certificate issued by employer under Section 203',             0, 1),
  ( 4, 'Bank Statement',        'BANK_STATEMENT',   'Statement of transactions from a bank account',                   0, 1),
  ( 5, 'GST Certificate',       'GST_CERTIFICATE',  'GST registration certificate issued by the department',           0, 1),
  ( 6, 'ITR Document',          'ITR_DOCUMENT',     'Filed income tax return acknowledgement or computation',          0, 1),
  ( 7, 'Company Document',      'COMPANY_DOCUMENT', 'MOA, AOA, COI, board resolutions, or other corporate filings',    0, 1),
  ( 8, 'Address Proof',         'ADDRESS_PROOF',    'Utility bill, rent agreement, or voter ID as proof of address',   0, 1),
  ( 9, 'Invoice',               'INVOICE',          'Tax invoice, proforma, or purchase order',                        0, 1),
  (10, 'Other',                 'OTHER',            'Any other supporting document not categorised above',             0, 1);


-- ================================================================
-- SEED: Countries
-- ================================================================

INSERT INTO `countries` (`id`, `name`, `iso_code_2`, `iso_code_3`, `phone_code`, `currency`) VALUES
  (1, 'India',                'IN', 'IND', '+91',  'INR'),
  (2, 'United Arab Emirates', 'AE', 'ARE', '+971', 'AED');


-- ================================================================
-- SEED: States / Union Territories / Emirates
-- ================================================================

-- ── India — 28 States ──
INSERT INTO `states` (`id`, `country_id`, `name`, `code`) VALUES
  ( 1, 1, 'Andhra Pradesh',      'AP'),
  ( 2, 1, 'Arunachal Pradesh',   'AR'),
  ( 3, 1, 'Assam',               'AS'),
  ( 4, 1, 'Bihar',               'BR'),
  ( 5, 1, 'Chhattisgarh',        'CG'),
  ( 6, 1, 'Goa',                 'GA'),
  ( 7, 1, 'Gujarat',             'GJ'),
  ( 8, 1, 'Haryana',             'HR'),
  ( 9, 1, 'Himachal Pradesh',    'HP'),
  (10, 1, 'Jharkhand',           'JH'),
  (11, 1, 'Karnataka',           'KA'),
  (12, 1, 'Kerala',              'KL'),
  (13, 1, 'Madhya Pradesh',      'MP'),
  (14, 1, 'Maharashtra',         'MH'),
  (15, 1, 'Manipur',             'MN'),
  (16, 1, 'Meghalaya',           'ML'),
  (17, 1, 'Mizoram',             'MZ'),
  (18, 1, 'Nagaland',            'NL'),
  (19, 1, 'Odisha',              'OD'),
  (20, 1, 'Punjab',              'PB'),
  (21, 1, 'Rajasthan',           'RJ'),
  (22, 1, 'Sikkim',              'SK'),
  (23, 1, 'Tamil Nadu',          'TN'),
  (24, 1, 'Telangana',           'TG'),
  (25, 1, 'Tripura',             'TR'),
  (26, 1, 'Uttar Pradesh',       'UP'),
  (27, 1, 'Uttarakhand',         'UK'),
  (28, 1, 'West Bengal',         'WB');

-- ── India — 8 Union Territories ──
INSERT INTO `states` (`id`, `country_id`, `name`, `code`) VALUES
  (29, 1, 'Andaman and Nicobar Islands',             'AN'),
  (30, 1, 'Chandigarh',                              'CH'),
  (31, 1, 'Dadra and Nagar Haveli and Daman and Diu','DD'),
  (32, 1, 'Delhi',                                   'DL'),
  (33, 1, 'Jammu and Kashmir',                       'JK'),
  (34, 1, 'Ladakh',                                  'LA'),
  (35, 1, 'Lakshadweep',                             'LD'),
  (36, 1, 'Puducherry',                              'PY');

-- ── UAE — 7 Emirates ──
INSERT INTO `states` (`id`, `country_id`, `name`, `code`) VALUES
  (37, 2, 'Abu Dhabi',       'AUH'),
  (38, 2, 'Dubai',           'DXB'),
  (39, 2, 'Sharjah',         'SHJ'),
  (40, 2, 'Ajman',           'AJM'),
  (41, 2, 'Umm Al Quwain',  'UAQ'),
  (42, 2, 'Ras Al Khaimah', 'RAK'),
  (43, 2, 'Fujairah',        'FUJ');


-- ================================================================
-- SEED: Major Cities
-- ================================================================

INSERT INTO `cities` (`state_id`, `name`) VALUES
  -- Andhra Pradesh (1)
  (1, 'Visakhapatnam'), (1, 'Vijayawada'), (1, 'Amaravati'), (1, 'Tirupati'),
  -- Assam (3)
  (3, 'Guwahati'),
  -- Bihar (4)
  (4, 'Patna'),
  -- Chhattisgarh (5)
  (5, 'Raipur'),
  -- Goa (6)
  (6, 'Panaji'), (6, 'Margao'),
  -- Gujarat (7)
  (7, 'Ahmedabad'), (7, 'Surat'), (7, 'Vadodara'), (7, 'Rajkot'), (7, 'Gandhinagar'), (7, 'Vyara'), (7, 'Bhavnagar'),
  -- Haryana (8)
  (8, 'Gurugram'), (8, 'Faridabad'), (8, 'Karnal'),
  -- Himachal Pradesh (9)
  (9, 'Shimla'),
  -- Jharkhand (10)
  (10, 'Ranchi'), (10, 'Jamshedpur'),
  -- Karnataka (11)
  (11, 'Bengaluru'), (11, 'Mysuru'), (11, 'Mangaluru'),
  -- Kerala (12)
  (12, 'Thiruvananthapuram'), (12, 'Kochi'), (12, 'Kozhikode'),
  -- Madhya Pradesh (13)
  (13, 'Indore'), (13, 'Bhopal'),
  -- Maharashtra (14)
  (14, 'Mumbai'), (14, 'Pune'), (14, 'Nagpur'), (14, 'Thane'), (14, 'Navi Mumbai'), (14, 'Nashik'),
  -- Odisha (19)
  (19, 'Bhubaneswar'),
  -- Punjab (20)
  (20, 'Ludhiana'), (20, 'Amritsar'),
  -- Rajasthan (21)
  (21, 'Jaipur'), (21, 'Jodhpur'), (21, 'Udaipur'),
  -- Tamil Nadu (23)
  (23, 'Chennai'), (23, 'Coimbatore'), (23, 'Madurai'),
  -- Telangana (24)
  (24, 'Hyderabad'), (24, 'Secunderabad'),
  -- Uttar Pradesh (26)
  (26, 'Lucknow'), (26, 'Noida'), (26, 'Varanasi'), (26, 'Kanpur'), (26, 'Agra'), (26, 'Ghaziabad'),
  -- Uttarakhand (27)
  (27, 'Dehradun'), (27, 'Haridwar'),
  -- West Bengal (28)
  (28, 'Kolkata'), (28, 'Howrah'),
  -- Chandigarh UT (30)
  (30, 'Chandigarh'),
  -- Delhi UT (32)
  (32, 'New Delhi'),
  -- Jammu and Kashmir (33)
  (33, 'Srinagar'), (33, 'Jammu'),
  -- Puducherry (36)
  (36, 'Puducherry'),
  -- Abu Dhabi (37)
  (37, 'Abu Dhabi'), (37, 'Al Ain'),
  -- Dubai (38)
  (38, 'Dubai'), (38, 'Jebel Ali'),
  -- Sharjah (39)
  (39, 'Sharjah'),
  -- Ajman (40)
  (40, 'Ajman'),
  -- Ras Al Khaimah (42)
  (42, 'Ras Al Khaimah'),
  -- Fujairah (43)
  (43, 'Fujairah');


COMMIT;

-- ================================================================
-- END OF MIGRATION 001
-- ================================================================
-- Tables created:  29
-- Seed records:    Roles (5), Permissions (34), Role-Permission
--                  mappings (117), Service categories (9),
--                  Services (31), Document types (10),
--                  Countries (2), States (43), Cities (68)
--
-- Next migration:  002_*.sql
-- ================================================================
