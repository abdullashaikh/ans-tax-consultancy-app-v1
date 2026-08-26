-- ================================================================
-- ANS Tax Consultancy — Stored Procedures & Functions
-- ================================================================
-- Migration:   002_stored_procedures.sql
-- Database:    db_ans_tax_consultancy
-- Requires:    001_initial_schema.sql (must run first)
-- Created:     2026-08-24
-- Description: Complete library of stored procedures and functions
--              covering users, RBAC, clients, applications,
--              documents, leads, payments, messaging, CMS,
--              audit logging, dashboard, and system settings.
--
-- CONVENTIONS:
--   sp_  = stored procedure (performs DML / business logic)
--   fn_  = stored function  (pure read / computation)
--   p_   = input parameter prefix
--   v_   = local variable prefix
--   OUT  = output parameter prefix
-- ================================================================

USE `db_ans_tax_consultancy`;

DELIMITER $$


-- ================================================================
-- ================================================================
--  SECTION 1 — UTILITY FUNCTIONS
-- ================================================================
-- ================================================================

-- ----------------------------------------------------------------
-- fn_generate_uuid()
-- Returns a UUID v4 string (36 chars).
-- ----------------------------------------------------------------
DROP FUNCTION IF EXISTS `fn_generate_uuid`$$
CREATE FUNCTION `fn_generate_uuid`()
RETURNS CHAR(36) DETERMINISTIC NO SQL
BEGIN
  RETURN UUID();
END$$


-- ----------------------------------------------------------------
-- fn_generate_application_number()
-- Format: ANS-YYYYMM-NNNNN  (e.g. ANS-202608-00023)
-- Must be called inside a transaction holding a lock on applications.
-- ----------------------------------------------------------------
DROP FUNCTION IF EXISTS `fn_generate_application_number`$$
CREATE FUNCTION `fn_generate_application_number`()
RETURNS VARCHAR(30) READS SQL DATA
BEGIN
  DECLARE v_prefix VARCHAR(12);
  DECLARE v_next   INT UNSIGNED;

  SET v_prefix = CONCAT('ANS-', DATE_FORMAT(UTC_TIMESTAMP(), '%Y%m'), '-');

  SELECT COALESCE(
    MAX(CAST(SUBSTRING(`application_number`, 13) AS UNSIGNED)), 0
  ) + 1
  INTO v_next
  FROM `applications`
  WHERE `application_number` LIKE CONCAT(v_prefix, '%');

  RETURN CONCAT(v_prefix, LPAD(v_next, 5, '0'));
END$$


-- ----------------------------------------------------------------
-- fn_generate_payment_reference()
-- Format: PAY-YYYYMM-NNNNN
-- ----------------------------------------------------------------
DROP FUNCTION IF EXISTS `fn_generate_payment_reference`$$
CREATE FUNCTION `fn_generate_payment_reference`()
RETURNS VARCHAR(30) READS SQL DATA
BEGIN
  DECLARE v_prefix VARCHAR(12);
  DECLARE v_next   INT UNSIGNED;

  SET v_prefix = CONCAT('PAY-', DATE_FORMAT(UTC_TIMESTAMP(), '%Y%m'), '-');

  SELECT COALESCE(
    MAX(CAST(SUBSTRING(`payment_reference`, 13) AS UNSIGNED)), 0
  ) + 1
  INTO v_next
  FROM `payments`
  WHERE `payment_reference` LIKE CONCAT(v_prefix, '%');

  RETURN CONCAT(v_prefix, LPAD(v_next, 5, '0'));
END$$


-- ================================================================
-- ================================================================
--  SECTION 2 — USER MANAGEMENT
-- ================================================================
-- ================================================================

-- ----------------------------------------------------------------
-- sp_user_create
-- Creates a new user account and returns the generated public_id.
-- The password_hash must be pre-hashed by the backend (bcrypt/argon2).
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_user_create`$$
CREATE PROCEDURE `sp_user_create`(
  IN  p_first_name    VARCHAR(100),
  IN  p_last_name     VARCHAR(100),
  IN  p_email         VARCHAR(255),
  IN  p_phone         VARCHAR(20),
  IN  p_password_hash VARCHAR(255),
  OUT p_public_id     CHAR(36),
  OUT p_user_id       BIGINT UNSIGNED
)
BEGIN
  DECLARE v_uuid CHAR(36);

  SET v_uuid = fn_generate_uuid();

  INSERT INTO `users` (`public_id`, `first_name`, `last_name`, `email`, `phone`, `password_hash`, `status`)
  VALUES (v_uuid, p_first_name, p_last_name, p_email, p_phone, p_password_hash, 'ACTIVE');

  SET p_public_id = v_uuid;
  SET p_user_id   = LAST_INSERT_ID();
END$$


-- ----------------------------------------------------------------
-- sp_user_update
-- Updates mutable user fields. NULL params are skipped.
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_user_update`$$
CREATE PROCEDURE `sp_user_update`(
  IN p_user_id    BIGINT UNSIGNED,
  IN p_first_name VARCHAR(100),
  IN p_last_name  VARCHAR(100),
  IN p_phone      VARCHAR(20),
  IN p_status     VARCHAR(20)
)
BEGIN
  UPDATE `users`
  SET
    `first_name` = COALESCE(p_first_name, `first_name`),
    `last_name`  = COALESCE(p_last_name,  `last_name`),
    `phone`      = COALESCE(p_phone,      `phone`),
    `status`     = COALESCE(p_status,     `status`)
  WHERE `id` = p_user_id AND `deleted_at` IS NULL;
END$$


-- ----------------------------------------------------------------
-- sp_user_soft_delete
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_user_soft_delete`$$
CREATE PROCEDURE `sp_user_soft_delete`(
  IN p_user_id BIGINT UNSIGNED
)
BEGIN
  UPDATE `users`
  SET `status` = 'DELETED', `deleted_at` = UTC_TIMESTAMP()
  WHERE `id` = p_user_id AND `deleted_at` IS NULL;
END$$


-- ----------------------------------------------------------------
-- sp_user_get_by_email
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_user_get_by_email`$$
CREATE PROCEDURE `sp_user_get_by_email`(
  IN p_email VARCHAR(255)
)
BEGIN
  SELECT `id`, `public_id`, `first_name`, `last_name`, `email`, `phone`,
         `password_hash`, `status`, `email_verified_at`, `phone_verified_at`,
         `last_login_at`, `created_at`, `updated_at`
  FROM `users`
  WHERE `email` = p_email AND `deleted_at` IS NULL
  LIMIT 1;
END$$


-- ----------------------------------------------------------------
-- sp_user_get_by_public_id
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_user_get_by_public_id`$$
CREATE PROCEDURE `sp_user_get_by_public_id`(
  IN p_public_id CHAR(36)
)
BEGIN
  SELECT `id`, `public_id`, `first_name`, `last_name`, `email`, `phone`,
         `status`, `email_verified_at`, `phone_verified_at`,
         `last_login_at`, `created_at`, `updated_at`
  FROM `users`
  WHERE `public_id` = p_public_id AND `deleted_at` IS NULL
  LIMIT 1;
END$$


-- ----------------------------------------------------------------
-- sp_user_update_last_login
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_user_update_last_login`$$
CREATE PROCEDURE `sp_user_update_last_login`(
  IN p_user_id BIGINT UNSIGNED
)
BEGIN
  UPDATE `users`
  SET `last_login_at` = UTC_TIMESTAMP()
  WHERE `id` = p_user_id;
END$$


-- ----------------------------------------------------------------
-- sp_user_verify_email
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_user_verify_email`$$
CREATE PROCEDURE `sp_user_verify_email`(
  IN p_user_id BIGINT UNSIGNED
)
BEGIN
  UPDATE `users`
  SET `email_verified_at` = UTC_TIMESTAMP()
  WHERE `id` = p_user_id AND `email_verified_at` IS NULL;
END$$


-- ----------------------------------------------------------------
-- sp_user_verify_phone
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_user_verify_phone`$$
CREATE PROCEDURE `sp_user_verify_phone`(
  IN p_user_id BIGINT UNSIGNED
)
BEGIN
  UPDATE `users`
  SET `phone_verified_at` = UTC_TIMESTAMP()
  WHERE `id` = p_user_id AND `phone_verified_at` IS NULL;
END$$


-- ----------------------------------------------------------------
-- sp_user_change_password
-- Backend must hash the new password BEFORE calling this.
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_user_change_password`$$
CREATE PROCEDURE `sp_user_change_password`(
  IN p_user_id          BIGINT UNSIGNED,
  IN p_new_password_hash VARCHAR(255)
)
BEGIN
  UPDATE `users`
  SET `password_hash` = p_new_password_hash
  WHERE `id` = p_user_id AND `deleted_at` IS NULL;
END$$


-- ----------------------------------------------------------------
-- sp_user_list
-- Paginated list with optional status filter.
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_user_list`$$
CREATE PROCEDURE `sp_user_list`(
  IN p_status     VARCHAR(20),
  IN p_search     VARCHAR(255),
  IN p_page       INT UNSIGNED,
  IN p_page_size  INT UNSIGNED
)
BEGIN
  DECLARE v_offset INT UNSIGNED;
  SET v_offset = (COALESCE(p_page, 1) - 1) * COALESCE(p_page_size, 20);

  SELECT SQL_CALC_FOUND_ROWS
    `id`, `public_id`, `first_name`, `last_name`, `email`, `phone`,
    `status`, `email_verified_at`, `last_login_at`, `created_at`
  FROM `users`
  WHERE `deleted_at` IS NULL
    AND (p_status IS NULL OR `status` = p_status)
    AND (p_search IS NULL OR `first_name` LIKE CONCAT('%', p_search, '%')
         OR `last_name` LIKE CONCAT('%', p_search, '%')
         OR `email` LIKE CONCAT('%', p_search, '%')
         OR `phone` LIKE CONCAT('%', p_search, '%'))
  ORDER BY `created_at` DESC
  LIMIT p_page_size OFFSET v_offset;

  SELECT FOUND_ROWS() AS `total_count`;
END$$


-- ================================================================
-- ================================================================
--  SECTION 3 — RBAC
-- ================================================================
-- ================================================================

-- ----------------------------------------------------------------
-- sp_role_assign
-- Assigns a role to a user. Ignores if already assigned.
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_role_assign`$$
CREATE PROCEDURE `sp_role_assign`(
  IN p_user_id     BIGINT UNSIGNED,
  IN p_role_name   VARCHAR(50),
  IN p_assigned_by BIGINT UNSIGNED
)
BEGIN
  DECLARE v_role_id BIGINT UNSIGNED;

  SELECT `id` INTO v_role_id FROM `roles` WHERE `name` = p_role_name LIMIT 1;

  IF v_role_id IS NOT NULL THEN
    INSERT IGNORE INTO `user_roles` (`user_id`, `role_id`, `assigned_by`)
    VALUES (p_user_id, v_role_id, p_assigned_by);
  END IF;
END$$


-- ----------------------------------------------------------------
-- sp_role_remove
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_role_remove`$$
CREATE PROCEDURE `sp_role_remove`(
  IN p_user_id   BIGINT UNSIGNED,
  IN p_role_name VARCHAR(50)
)
BEGIN
  DELETE ur FROM `user_roles` ur
  INNER JOIN `roles` r ON r.`id` = ur.`role_id`
  WHERE ur.`user_id` = p_user_id AND r.`name` = p_role_name;
END$$


-- ----------------------------------------------------------------
-- sp_user_get_roles
-- Returns all roles for a given user.
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_user_get_roles`$$
CREATE PROCEDURE `sp_user_get_roles`(
  IN p_user_id BIGINT UNSIGNED
)
BEGIN
  SELECT r.`id`, r.`name`, r.`description`, ur.`created_at` AS `assigned_at`
  FROM `user_roles` ur
  INNER JOIN `roles` r ON r.`id` = ur.`role_id`
  WHERE ur.`user_id` = p_user_id
  ORDER BY r.`id`;
END$$


-- ----------------------------------------------------------------
-- sp_user_get_permissions
-- Returns all permissions aggregated across all roles for a user.
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_user_get_permissions`$$
CREATE PROCEDURE `sp_user_get_permissions`(
  IN p_user_id BIGINT UNSIGNED
)
BEGIN
  SELECT DISTINCT p.`id`, p.`name`, p.`description`
  FROM `user_roles` ur
  INNER JOIN `role_permissions` rp ON rp.`role_id` = ur.`role_id`
  INNER JOIN `permissions` p ON p.`id` = rp.`permission_id`
  WHERE ur.`user_id` = p_user_id
  ORDER BY p.`name`;
END$$


-- ----------------------------------------------------------------
-- fn_user_has_permission
-- Returns 1 if user has the permission, 0 otherwise.
-- ----------------------------------------------------------------
DROP FUNCTION IF EXISTS `fn_user_has_permission`$$
CREATE FUNCTION `fn_user_has_permission`(
  p_user_id         BIGINT UNSIGNED,
  p_permission_name VARCHAR(100)
)
RETURNS TINYINT(1) READS SQL DATA
BEGIN
  DECLARE v_has TINYINT(1) DEFAULT 0;

  SELECT 1 INTO v_has
  FROM `user_roles` ur
  INNER JOIN `role_permissions` rp ON rp.`role_id` = ur.`role_id`
  INNER JOIN `permissions` p ON p.`id` = rp.`permission_id`
  WHERE ur.`user_id` = p_user_id AND p.`name` = p_permission_name
  LIMIT 1;

  RETURN v_has;
END$$


-- ================================================================
-- ================================================================
--  SECTION 4 — CLIENT MANAGEMENT
-- ================================================================
-- ================================================================

-- ----------------------------------------------------------------
-- sp_client_create
-- Creates a client profile linked to an existing user.
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_client_create`$$
CREATE PROCEDURE `sp_client_create`(
  IN  p_user_id         BIGINT UNSIGNED,
  IN  p_client_type     VARCHAR(20),
  IN  p_legal_name      VARCHAR(255),
  IN  p_display_name    VARCHAR(255),
  IN  p_email           VARCHAR(255),
  IN  p_phone           VARCHAR(20),
  IN  p_alternate_phone VARCHAR(20),
  IN  p_business_type   VARCHAR(100),
  IN  p_gstin           VARCHAR(15),
  IN  p_pan_reference   VARCHAR(10),
  OUT p_public_id       CHAR(36),
  OUT p_client_id       BIGINT UNSIGNED
)
BEGIN
  DECLARE v_uuid CHAR(36);
  SET v_uuid = fn_generate_uuid();

  INSERT INTO `clients` (
    `public_id`, `user_id`, `client_type`, `legal_name`, `display_name`,
    `email`, `phone`, `alternate_phone`, `business_type`, `gstin`, `pan_reference`, `status`
  ) VALUES (
    v_uuid, p_user_id, p_client_type, p_legal_name, p_display_name,
    p_email, p_phone, p_alternate_phone, p_business_type, p_gstin, p_pan_reference, 'ACTIVE'
  );

  SET p_public_id = v_uuid;
  SET p_client_id = LAST_INSERT_ID();
END$$


-- ----------------------------------------------------------------
-- sp_client_update
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_client_update`$$
CREATE PROCEDURE `sp_client_update`(
  IN p_client_id       BIGINT UNSIGNED,
  IN p_legal_name      VARCHAR(255),
  IN p_display_name    VARCHAR(255),
  IN p_email           VARCHAR(255),
  IN p_phone           VARCHAR(20),
  IN p_alternate_phone VARCHAR(20),
  IN p_business_type   VARCHAR(100),
  IN p_gstin           VARCHAR(15),
  IN p_pan_reference   VARCHAR(10),
  IN p_status          VARCHAR(20)
)
BEGIN
  UPDATE `clients`
  SET
    `legal_name`      = COALESCE(p_legal_name,      `legal_name`),
    `display_name`    = COALESCE(p_display_name,    `display_name`),
    `email`           = COALESCE(p_email,           `email`),
    `phone`           = COALESCE(p_phone,           `phone`),
    `alternate_phone` = COALESCE(p_alternate_phone, `alternate_phone`),
    `business_type`   = COALESCE(p_business_type,   `business_type`),
    `gstin`           = COALESCE(p_gstin,           `gstin`),
    `pan_reference`   = COALESCE(p_pan_reference,   `pan_reference`),
    `status`          = COALESCE(p_status,          `status`)
  WHERE `id` = p_client_id AND `deleted_at` IS NULL;
END$$


-- ----------------------------------------------------------------
-- sp_client_soft_delete
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_client_soft_delete`$$
CREATE PROCEDURE `sp_client_soft_delete`(
  IN p_client_id BIGINT UNSIGNED
)
BEGIN
  UPDATE `clients`
  SET `status` = 'INACTIVE', `deleted_at` = UTC_TIMESTAMP()
  WHERE `id` = p_client_id AND `deleted_at` IS NULL;
END$$


-- ----------------------------------------------------------------
-- sp_client_get_by_public_id
-- Returns client with their linked user info.
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_client_get_by_public_id`$$
CREATE PROCEDURE `sp_client_get_by_public_id`(
  IN p_public_id CHAR(36)
)
BEGIN
  SELECT
    c.`id`, c.`public_id`, c.`user_id`, c.`client_type`, c.`legal_name`,
    c.`display_name`, c.`email`, c.`phone`, c.`alternate_phone`,
    c.`business_type`, c.`gstin`, c.`pan_reference`, c.`status`,
    c.`created_at`, c.`updated_at`,
    u.`first_name` AS `user_first_name`, u.`last_name` AS `user_last_name`,
    u.`email` AS `user_email`
  FROM `clients` c
  INNER JOIN `users` u ON u.`id` = c.`user_id`
  WHERE c.`public_id` = p_public_id AND c.`deleted_at` IS NULL
  LIMIT 1;
END$$


-- ----------------------------------------------------------------
-- sp_client_list
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_client_list`$$
CREATE PROCEDURE `sp_client_list`(
  IN p_client_type VARCHAR(20),
  IN p_status      VARCHAR(20),
  IN p_search      VARCHAR(255),
  IN p_page        INT UNSIGNED,
  IN p_page_size   INT UNSIGNED
)
BEGIN
  DECLARE v_offset INT UNSIGNED;
  SET v_offset = (COALESCE(p_page, 1) - 1) * COALESCE(p_page_size, 20);

  SELECT SQL_CALC_FOUND_ROWS
    c.`id`, c.`public_id`, c.`client_type`, c.`legal_name`, c.`display_name`,
    c.`email`, c.`phone`, c.`gstin`, c.`pan_reference`, c.`status`, c.`created_at`,
    u.`first_name` AS `user_first_name`, u.`last_name` AS `user_last_name`
  FROM `clients` c
  INNER JOIN `users` u ON u.`id` = c.`user_id`
  WHERE c.`deleted_at` IS NULL
    AND (p_client_type IS NULL OR c.`client_type` = p_client_type)
    AND (p_status IS NULL      OR c.`status` = p_status)
    AND (p_search IS NULL      OR c.`legal_name` LIKE CONCAT('%', p_search, '%')
         OR c.`display_name` LIKE CONCAT('%', p_search, '%')
         OR c.`email` LIKE CONCAT('%', p_search, '%')
         OR c.`phone` LIKE CONCAT('%', p_search, '%')
         OR c.`gstin` LIKE CONCAT('%', p_search, '%'))
  ORDER BY c.`created_at` DESC
  LIMIT p_page_size OFFSET v_offset;

  SELECT FOUND_ROWS() AS `total_count`;
END$$


-- ----------------------------------------------------------------
-- sp_client_address_add
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_client_address_add`$$
CREATE PROCEDURE `sp_client_address_add`(
  IN  p_client_id      BIGINT UNSIGNED,
  IN  p_address_type   VARCHAR(30),
  IN  p_address_line_1 VARCHAR(255),
  IN  p_address_line_2 VARCHAR(255),
  IN  p_city           VARCHAR(100),
  IN  p_state          VARCHAR(100),
  IN  p_country        VARCHAR(100),
  IN  p_postal_code    VARCHAR(20),
  IN  p_is_primary     TINYINT(1),
  OUT p_address_id     BIGINT UNSIGNED
)
BEGIN
  -- If this is the primary address, unset any existing primary
  IF p_is_primary = 1 THEN
    UPDATE `client_addresses`
    SET `is_primary` = 0
    WHERE `client_id` = p_client_id AND `is_primary` = 1;
  END IF;

  INSERT INTO `client_addresses` (
    `client_id`, `address_type`, `address_line_1`, `address_line_2`,
    `city`, `state`, `country`, `postal_code`, `is_primary`
  ) VALUES (
    p_client_id, p_address_type, p_address_line_1, p_address_line_2,
    p_city, p_state, COALESCE(p_country, 'India'), p_postal_code, COALESCE(p_is_primary, 0)
  );

  SET p_address_id = LAST_INSERT_ID();
END$$


-- ----------------------------------------------------------------
-- sp_client_address_update
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_client_address_update`$$
CREATE PROCEDURE `sp_client_address_update`(
  IN p_address_id     BIGINT UNSIGNED,
  IN p_address_type   VARCHAR(30),
  IN p_address_line_1 VARCHAR(255),
  IN p_address_line_2 VARCHAR(255),
  IN p_city           VARCHAR(100),
  IN p_state          VARCHAR(100),
  IN p_country        VARCHAR(100),
  IN p_postal_code    VARCHAR(20),
  IN p_is_primary     TINYINT(1)
)
BEGIN
  DECLARE v_client_id BIGINT UNSIGNED;

  -- If setting as primary, unset existing primary first
  IF p_is_primary = 1 THEN
    SELECT `client_id` INTO v_client_id FROM `client_addresses` WHERE `id` = p_address_id;
    UPDATE `client_addresses`
    SET `is_primary` = 0
    WHERE `client_id` = v_client_id AND `id` != p_address_id AND `is_primary` = 1;
  END IF;

  UPDATE `client_addresses`
  SET
    `address_type`   = COALESCE(p_address_type,   `address_type`),
    `address_line_1` = COALESCE(p_address_line_1, `address_line_1`),
    `address_line_2` = COALESCE(p_address_line_2, `address_line_2`),
    `city`           = COALESCE(p_city,           `city`),
    `state`          = COALESCE(p_state,          `state`),
    `country`        = COALESCE(p_country,        `country`),
    `postal_code`    = COALESCE(p_postal_code,    `postal_code`),
    `is_primary`     = COALESCE(p_is_primary,     `is_primary`)
  WHERE `id` = p_address_id;
END$$


-- ----------------------------------------------------------------
-- sp_client_addresses_get
-- Returns all addresses for a client.
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_client_addresses_get`$$
CREATE PROCEDURE `sp_client_addresses_get`(
  IN p_client_id BIGINT UNSIGNED
)
BEGIN
  SELECT `id`, `address_type`, `address_line_1`, `address_line_2`,
         `city`, `state`, `country`, `postal_code`, `is_primary`,
         `created_at`, `updated_at`
  FROM `client_addresses`
  WHERE `client_id` = p_client_id
  ORDER BY `is_primary` DESC, `created_at` DESC;
END$$


-- ================================================================
-- ================================================================
--  SECTION 5 — SERVICE CATALOGUE
-- ================================================================
-- ================================================================

-- ----------------------------------------------------------------
-- sp_service_category_create
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_service_category_create`$$
CREATE PROCEDURE `sp_service_category_create`(
  IN  p_name          VARCHAR(100),
  IN  p_slug          VARCHAR(100),
  IN  p_description   TEXT,
  IN  p_icon          VARCHAR(100),
  IN  p_display_order INT UNSIGNED,
  OUT p_category_id   BIGINT UNSIGNED
)
BEGIN
  INSERT INTO `service_categories` (`name`, `slug`, `description`, `icon`, `display_order`)
  VALUES (p_name, p_slug, p_description, p_icon, COALESCE(p_display_order, 0));

  SET p_category_id = LAST_INSERT_ID();
END$$


-- ----------------------------------------------------------------
-- sp_service_category_update
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_service_category_update`$$
CREATE PROCEDURE `sp_service_category_update`(
  IN p_category_id   BIGINT UNSIGNED,
  IN p_name          VARCHAR(100),
  IN p_slug          VARCHAR(100),
  IN p_description   TEXT,
  IN p_icon          VARCHAR(100),
  IN p_display_order INT UNSIGNED,
  IN p_is_active     TINYINT(1)
)
BEGIN
  UPDATE `service_categories`
  SET
    `name`          = COALESCE(p_name,          `name`),
    `slug`          = COALESCE(p_slug,          `slug`),
    `description`   = COALESCE(p_description,   `description`),
    `icon`          = COALESCE(p_icon,          `icon`),
    `display_order` = COALESCE(p_display_order, `display_order`),
    `is_active`     = COALESCE(p_is_active,     `is_active`)
  WHERE `id` = p_category_id;
END$$


-- ----------------------------------------------------------------
-- sp_service_categories_list
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_service_categories_list`$$
CREATE PROCEDURE `sp_service_categories_list`(
  IN p_active_only TINYINT(1)
)
BEGIN
  SELECT `id`, `name`, `slug`, `description`, `icon`, `display_order`, `is_active`, `created_at`
  FROM `service_categories`
  WHERE (p_active_only = 0 OR `is_active` = 1)
  ORDER BY `display_order` ASC, `name` ASC;
END$$


-- ----------------------------------------------------------------
-- sp_service_create
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_service_create`$$
CREATE PROCEDURE `sp_service_create`(
  IN  p_category_id                    BIGINT UNSIGNED,
  IN  p_name                           VARCHAR(200),
  IN  p_slug                           VARCHAR(200),
  IN  p_short_description              VARCHAR(500),
  IN  p_description                    TEXT,
  IN  p_eligibility                    TEXT,
  IN  p_documents_required_description TEXT,
  IN  p_processing_time                VARCHAR(100),
  IN  p_base_price                     DECIMAL(14,2),
  IN  p_currency                       CHAR(3),
  IN  p_display_order                  INT UNSIGNED,
  OUT p_service_id                     BIGINT UNSIGNED
)
BEGIN
  INSERT INTO `services` (
    `category_id`, `name`, `slug`, `short_description`, `description`,
    `eligibility`, `documents_required_description`, `processing_time`,
    `base_price`, `currency`, `display_order`
  ) VALUES (
    p_category_id, p_name, p_slug, p_short_description, p_description,
    p_eligibility, p_documents_required_description, p_processing_time,
    p_base_price, COALESCE(p_currency, 'INR'), COALESCE(p_display_order, 0)
  );

  SET p_service_id = LAST_INSERT_ID();
END$$


-- ----------------------------------------------------------------
-- sp_service_update
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_service_update`$$
CREATE PROCEDURE `sp_service_update`(
  IN p_service_id                     BIGINT UNSIGNED,
  IN p_name                           VARCHAR(200),
  IN p_slug                           VARCHAR(200),
  IN p_short_description              VARCHAR(500),
  IN p_description                    TEXT,
  IN p_eligibility                    TEXT,
  IN p_documents_required_description TEXT,
  IN p_processing_time                VARCHAR(100),
  IN p_base_price                     DECIMAL(14,2),
  IN p_currency                       CHAR(3),
  IN p_is_active                      TINYINT(1),
  IN p_display_order                  INT UNSIGNED
)
BEGIN
  UPDATE `services`
  SET
    `name`                           = COALESCE(p_name,                           `name`),
    `slug`                           = COALESCE(p_slug,                           `slug`),
    `short_description`              = COALESCE(p_short_description,              `short_description`),
    `description`                    = COALESCE(p_description,                    `description`),
    `eligibility`                    = COALESCE(p_eligibility,                    `eligibility`),
    `documents_required_description` = COALESCE(p_documents_required_description, `documents_required_description`),
    `processing_time`                = COALESCE(p_processing_time,                `processing_time`),
    `base_price`                     = COALESCE(p_base_price,                     `base_price`),
    `currency`                       = COALESCE(p_currency,                       `currency`),
    `is_active`                      = COALESCE(p_is_active,                      `is_active`),
    `display_order`                  = COALESCE(p_display_order,                  `display_order`)
  WHERE `id` = p_service_id;
END$$


-- ----------------------------------------------------------------
-- sp_services_list_by_category
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_services_list_by_category`$$
CREATE PROCEDURE `sp_services_list_by_category`(
  IN p_category_id  BIGINT UNSIGNED,
  IN p_active_only  TINYINT(1)
)
BEGIN
  SELECT s.`id`, s.`category_id`, s.`name`, s.`slug`, s.`short_description`,
         s.`processing_time`, s.`base_price`, s.`currency`, s.`is_active`,
         s.`display_order`, s.`created_at`,
         sc.`name` AS `category_name`, sc.`slug` AS `category_slug`
  FROM `services` s
  INNER JOIN `service_categories` sc ON sc.`id` = s.`category_id`
  WHERE (p_category_id IS NULL OR s.`category_id` = p_category_id)
    AND (p_active_only = 0 OR s.`is_active` = 1)
  ORDER BY s.`display_order` ASC, s.`name` ASC;
END$$


-- ----------------------------------------------------------------
-- sp_service_get_by_slug
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_service_get_by_slug`$$
CREATE PROCEDURE `sp_service_get_by_slug`(
  IN p_slug VARCHAR(200)
)
BEGIN
  SELECT s.*, sc.`name` AS `category_name`, sc.`slug` AS `category_slug`
  FROM `services` s
  INNER JOIN `service_categories` sc ON sc.`id` = s.`category_id`
  WHERE s.`slug` = p_slug
  LIMIT 1;
END$$


-- ================================================================
-- ================================================================
--  SECTION 6 — APPLICATION WORKFLOW
-- ================================================================
-- ================================================================

-- ----------------------------------------------------------------
-- sp_application_create
-- Creates a new application with auto-generated number and UUID.
-- Records the initial status in the history table.
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_application_create`$$
CREATE PROCEDURE `sp_application_create`(
  IN  p_client_id    BIGINT UNSIGNED,
  IN  p_service_id   BIGINT UNSIGNED,
  IN  p_title        VARCHAR(255),
  IN  p_description  TEXT,
  IN  p_priority     VARCHAR(10),
  IN  p_created_by   BIGINT UNSIGNED,
  OUT p_public_id    CHAR(36),
  OUT p_app_number   VARCHAR(30),
  OUT p_app_id       BIGINT UNSIGNED
)
BEGIN
  DECLARE v_uuid   CHAR(36);
  DECLARE v_number VARCHAR(30);

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  START TRANSACTION;

  SET v_uuid   = fn_generate_uuid();
  SET v_number = fn_generate_application_number();

  INSERT INTO `applications` (
    `public_id`, `application_number`, `client_id`, `service_id`,
    `title`, `description`, `status`, `priority`, `currency`
  ) VALUES (
    v_uuid, v_number, p_client_id, p_service_id,
    p_title, p_description, 'DRAFT', COALESCE(p_priority, 'NORMAL'), 'INR'
  );

  SET p_app_id     = LAST_INSERT_ID();
  SET p_public_id  = v_uuid;
  SET p_app_number = v_number;

  -- Record initial status
  INSERT INTO `application_status_history` (`application_id`, `old_status`, `new_status`, `changed_by`)
  VALUES (p_app_id, NULL, 'DRAFT', p_created_by);

  COMMIT;
END$$


-- ----------------------------------------------------------------
-- sp_application_update_status
-- Transitions an application to a new status, records history,
-- and updates lifecycle timestamps.
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_application_update_status`$$
CREATE PROCEDURE `sp_application_update_status`(
  IN p_app_id     BIGINT UNSIGNED,
  IN p_new_status VARCHAR(30),
  IN p_changed_by BIGINT UNSIGNED,
  IN p_reason     TEXT
)
BEGIN
  DECLARE v_old_status VARCHAR(30);

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  START TRANSACTION;

  -- Get current status with row lock
  SELECT `status` INTO v_old_status
  FROM `applications`
  WHERE `id` = p_app_id
  FOR UPDATE;

  -- Update the application status + lifecycle timestamps
  UPDATE `applications`
  SET
    `status`       = p_new_status,
    `submitted_at` = CASE WHEN p_new_status = 'SUBMITTED'  AND `submitted_at` IS NULL THEN UTC_TIMESTAMP() ELSE `submitted_at` END,
    `started_at`   = CASE WHEN p_new_status = 'IN_PROGRESS' AND `started_at`  IS NULL THEN UTC_TIMESTAMP() ELSE `started_at`   END,
    `completed_at` = CASE WHEN p_new_status = 'COMPLETED'   THEN UTC_TIMESTAMP() ELSE `completed_at` END,
    `cancelled_at` = CASE WHEN p_new_status = 'CANCELLED'   THEN UTC_TIMESTAMP() ELSE `cancelled_at` END
  WHERE `id` = p_app_id;

  -- Insert status history
  INSERT INTO `application_status_history` (`application_id`, `old_status`, `new_status`, `changed_by`, `reason`)
  VALUES (p_app_id, v_old_status, p_new_status, p_changed_by, p_reason);

  COMMIT;
END$$


-- ----------------------------------------------------------------
-- sp_application_update_amounts
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_application_update_amounts`$$
CREATE PROCEDURE `sp_application_update_amounts`(
  IN p_app_id        BIGINT UNSIGNED,
  IN p_quoted_amount DECIMAL(14,2),
  IN p_final_amount  DECIMAL(14,2),
  IN p_currency      CHAR(3)
)
BEGIN
  UPDATE `applications`
  SET
    `quoted_amount` = COALESCE(p_quoted_amount, `quoted_amount`),
    `final_amount`  = COALESCE(p_final_amount,  `final_amount`),
    `currency`      = COALESCE(p_currency,      `currency`)
  WHERE `id` = p_app_id;
END$$


-- ----------------------------------------------------------------
-- sp_application_assign_consultant
-- Creates a new assignment record and updates the denormalized
-- assigned_consultant_id. Previous assignments are marked COMPLETED.
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_application_assign_consultant`$$
CREATE PROCEDURE `sp_application_assign_consultant`(
  IN  p_app_id        BIGINT UNSIGNED,
  IN  p_consultant_id BIGINT UNSIGNED,
  IN  p_assigned_by   BIGINT UNSIGNED,
  IN  p_notes         TEXT,
  OUT p_assignment_id  BIGINT UNSIGNED
)
BEGIN
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  START TRANSACTION;

  -- Mark previous active assignments as COMPLETED
  UPDATE `application_assignments`
  SET `status` = 'COMPLETED', `unassigned_at` = UTC_TIMESTAMP()
  WHERE `application_id` = p_app_id AND `status` = 'ACTIVE';

  -- Create new assignment
  INSERT INTO `application_assignments` (
    `application_id`, `consultant_id`, `assigned_by`, `notes`, `status`
  ) VALUES (
    p_app_id, p_consultant_id, p_assigned_by, p_notes, 'ACTIVE'
  );

  SET p_assignment_id = LAST_INSERT_ID();

  -- Update denormalized field on applications
  UPDATE `applications`
  SET `assigned_consultant_id` = p_consultant_id,
      `status` = CASE WHEN `status` IN ('SUBMITTED','UNDER_REVIEW') THEN 'ASSIGNED' ELSE `status` END
  WHERE `id` = p_app_id;

  COMMIT;
END$$


-- ----------------------------------------------------------------
-- sp_application_get_by_public_id
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_application_get_by_public_id`$$
CREATE PROCEDURE `sp_application_get_by_public_id`(
  IN p_public_id CHAR(36)
)
BEGIN
  SELECT
    a.`id`, a.`public_id`, a.`application_number`, a.`title`, a.`description`,
    a.`status`, a.`priority`, a.`quoted_amount`, a.`final_amount`, a.`currency`,
    a.`submitted_at`, a.`started_at`, a.`completed_at`, a.`cancelled_at`,
    a.`created_at`, a.`updated_at`,
    c.`public_id`  AS `client_public_id`,  c.`legal_name` AS `client_name`,
    s.`name`       AS `service_name`,      s.`slug` AS `service_slug`,
    sc.`name`      AS `category_name`,
    cu.`first_name` AS `consultant_first_name`, cu.`last_name` AS `consultant_last_name`
  FROM `applications` a
  INNER JOIN `clients` c  ON c.`id` = a.`client_id`
  INNER JOIN `services` s ON s.`id` = a.`service_id`
  INNER JOIN `service_categories` sc ON sc.`id` = s.`category_id`
  LEFT  JOIN `users` cu ON cu.`id` = a.`assigned_consultant_id`
  WHERE a.`public_id` = p_public_id
  LIMIT 1;
END$$


-- ----------------------------------------------------------------
-- sp_application_list
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_application_list`$$
CREATE PROCEDURE `sp_application_list`(
  IN p_client_id      BIGINT UNSIGNED,
  IN p_consultant_id  BIGINT UNSIGNED,
  IN p_status         VARCHAR(30),
  IN p_priority       VARCHAR(10),
  IN p_service_id     BIGINT UNSIGNED,
  IN p_search         VARCHAR(255),
  IN p_page           INT UNSIGNED,
  IN p_page_size      INT UNSIGNED
)
BEGIN
  DECLARE v_offset INT UNSIGNED;
  SET v_offset = (COALESCE(p_page, 1) - 1) * COALESCE(p_page_size, 20);

  SELECT SQL_CALC_FOUND_ROWS
    a.`id`, a.`public_id`, a.`application_number`, a.`title`,
    a.`status`, a.`priority`, a.`quoted_amount`, a.`final_amount`, a.`currency`,
    a.`submitted_at`, a.`completed_at`, a.`created_at`,
    c.`public_id` AS `client_public_id`, c.`legal_name` AS `client_name`,
    s.`name` AS `service_name`,
    cu.`first_name` AS `consultant_first_name`, cu.`last_name` AS `consultant_last_name`
  FROM `applications` a
  INNER JOIN `clients` c  ON c.`id` = a.`client_id`
  INNER JOIN `services` s ON s.`id` = a.`service_id`
  LEFT  JOIN `users` cu   ON cu.`id` = a.`assigned_consultant_id`
  WHERE (p_client_id     IS NULL OR a.`client_id` = p_client_id)
    AND (p_consultant_id IS NULL OR a.`assigned_consultant_id` = p_consultant_id)
    AND (p_status        IS NULL OR a.`status` = p_status)
    AND (p_priority      IS NULL OR a.`priority` = p_priority)
    AND (p_service_id    IS NULL OR a.`service_id` = p_service_id)
    AND (p_search        IS NULL OR a.`application_number` LIKE CONCAT('%', p_search, '%')
         OR a.`title` LIKE CONCAT('%', p_search, '%'))
  ORDER BY a.`created_at` DESC
  LIMIT p_page_size OFFSET v_offset;

  SELECT FOUND_ROWS() AS `total_count`;
END$$


-- ----------------------------------------------------------------
-- sp_application_get_status_history
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_application_get_status_history`$$
CREATE PROCEDURE `sp_application_get_status_history`(
  IN p_app_id BIGINT UNSIGNED
)
BEGIN
  SELECT
    ash.`id`, ash.`old_status`, ash.`new_status`, ash.`reason`, ash.`created_at`,
    u.`first_name` AS `changed_by_first_name`, u.`last_name` AS `changed_by_last_name`
  FROM `application_status_history` ash
  LEFT JOIN `users` u ON u.`id` = ash.`changed_by`
  WHERE ash.`application_id` = p_app_id
  ORDER BY ash.`created_at` ASC;
END$$


-- ----------------------------------------------------------------
-- sp_application_get_assignments
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_application_get_assignments`$$
CREATE PROCEDURE `sp_application_get_assignments`(
  IN p_app_id BIGINT UNSIGNED
)
BEGIN
  SELECT
    aa.`id`, aa.`status`, aa.`notes`, aa.`assigned_at`, aa.`unassigned_at`, aa.`created_at`,
    c.`first_name` AS `consultant_first_name`, c.`last_name` AS `consultant_last_name`,
    ab.`first_name` AS `assigned_by_first_name`, ab.`last_name` AS `assigned_by_last_name`
  FROM `application_assignments` aa
  INNER JOIN `users` c  ON c.`id`  = aa.`consultant_id`
  INNER JOIN `users` ab ON ab.`id` = aa.`assigned_by`
  WHERE aa.`application_id` = p_app_id
  ORDER BY aa.`created_at` DESC;
END$$


-- ================================================================
-- ================================================================
--  SECTION 7 — DOCUMENT MANAGEMENT
-- ================================================================
-- ================================================================

-- ----------------------------------------------------------------
-- sp_document_register
-- Registers document metadata after the backend uploads the file
-- to object storage.
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_document_register`$$
CREATE PROCEDURE `sp_document_register`(
  IN  p_client_id          BIGINT UNSIGNED,
  IN  p_application_id     BIGINT UNSIGNED,
  IN  p_document_type_id   BIGINT UNSIGNED,
  IN  p_original_file_name VARCHAR(255),
  IN  p_storage_provider   VARCHAR(50),
  IN  p_storage_object_key VARCHAR(500),
  IN  p_mime_type          VARCHAR(100),
  IN  p_file_size          BIGINT UNSIGNED,
  IN  p_checksum           VARCHAR(64),
  IN  p_uploaded_by        BIGINT UNSIGNED,
  OUT p_public_id          CHAR(36),
  OUT p_document_id        BIGINT UNSIGNED
)
BEGIN
  DECLARE v_uuid CHAR(36);
  SET v_uuid = fn_generate_uuid();

  INSERT INTO `documents` (
    `public_id`, `client_id`, `application_id`, `document_type_id`,
    `original_file_name`, `storage_provider`, `storage_object_key`,
    `mime_type`, `file_size`, `checksum`, `uploaded_by`, `status`
  ) VALUES (
    v_uuid, p_client_id, p_application_id, p_document_type_id,
    p_original_file_name, p_storage_provider, p_storage_object_key,
    p_mime_type, p_file_size, p_checksum, p_uploaded_by, 'UPLOADED'
  );

  SET p_public_id   = v_uuid;
  SET p_document_id = LAST_INSERT_ID();
END$$


-- ----------------------------------------------------------------
-- sp_document_update_status
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_document_update_status`$$
CREATE PROCEDURE `sp_document_update_status`(
  IN p_document_id BIGINT UNSIGNED,
  IN p_new_status  VARCHAR(20),
  IN p_updated_by  BIGINT UNSIGNED
)
BEGIN
  UPDATE `documents`
  SET `status` = p_new_status
  WHERE `id` = p_document_id AND `deleted_at` IS NULL;
END$$


-- ----------------------------------------------------------------
-- sp_document_soft_delete
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_document_soft_delete`$$
CREATE PROCEDURE `sp_document_soft_delete`(
  IN p_document_id BIGINT UNSIGNED
)
BEGIN
  UPDATE `documents`
  SET `deleted_at` = UTC_TIMESTAMP()
  WHERE `id` = p_document_id AND `deleted_at` IS NULL;
END$$


-- ----------------------------------------------------------------
-- sp_documents_list_by_client
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_documents_list_by_client`$$
CREATE PROCEDURE `sp_documents_list_by_client`(
  IN p_client_id BIGINT UNSIGNED,
  IN p_status    VARCHAR(20)
)
BEGIN
  SELECT
    d.`id`, d.`public_id`, d.`original_file_name`, d.`mime_type`, d.`file_size`,
    d.`version`, d.`status`, d.`uploaded_at`, d.`expires_at`,
    dt.`name` AS `document_type_name`, dt.`code` AS `document_type_code`,
    u.`first_name` AS `uploaded_by_first_name`, u.`last_name` AS `uploaded_by_last_name`
  FROM `documents` d
  INNER JOIN `document_types` dt ON dt.`id` = d.`document_type_id`
  INNER JOIN `users` u ON u.`id` = d.`uploaded_by`
  WHERE d.`client_id` = p_client_id AND d.`deleted_at` IS NULL
    AND (p_status IS NULL OR d.`status` = p_status)
  ORDER BY d.`uploaded_at` DESC;
END$$


-- ----------------------------------------------------------------
-- sp_documents_list_by_application
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_documents_list_by_application`$$
CREATE PROCEDURE `sp_documents_list_by_application`(
  IN p_app_id BIGINT UNSIGNED
)
BEGIN
  SELECT
    d.`id`, d.`public_id`, d.`original_file_name`, d.`mime_type`, d.`file_size`,
    d.`version`, d.`status`, d.`uploaded_at`,
    dt.`name` AS `document_type_name`, dt.`code` AS `document_type_code`,
    u.`first_name` AS `uploaded_by_first_name`, u.`last_name` AS `uploaded_by_last_name`
  FROM `documents` d
  INNER JOIN `document_types` dt ON dt.`id` = d.`document_type_id`
  INNER JOIN `users` u ON u.`id` = d.`uploaded_by`
  WHERE d.`application_id` = p_app_id AND d.`deleted_at` IS NULL
  ORDER BY d.`uploaded_at` DESC;
END$$


-- ================================================================
-- ================================================================
--  SECTION 8 — LEAD MANAGEMENT
-- ================================================================
-- ================================================================

-- ----------------------------------------------------------------
-- sp_lead_create
-- Called when a website visitor submits a contact/enquiry form.
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_lead_create`$$
CREATE PROCEDURE `sp_lead_create`(
  IN  p_name          VARCHAR(200),
  IN  p_email         VARCHAR(255),
  IN  p_phone         VARCHAR(20),
  IN  p_service_id    BIGINT UNSIGNED,
  IN  p_business_type VARCHAR(100),
  IN  p_city          VARCHAR(100),
  IN  p_message       TEXT,
  IN  p_source        VARCHAR(50),
  OUT p_public_id     CHAR(36),
  OUT p_lead_id       BIGINT UNSIGNED
)
BEGIN
  DECLARE v_uuid CHAR(36);
  SET v_uuid = fn_generate_uuid();

  INSERT INTO `leads` (
    `public_id`, `name`, `email`, `phone`, `service_id`,
    `business_type`, `city`, `message`, `source`, `status`
  ) VALUES (
    v_uuid, p_name, p_email, p_phone, p_service_id,
    p_business_type, p_city, p_message, COALESCE(p_source, 'WEBSITE'), 'NEW'
  );

  SET p_public_id = v_uuid;
  SET p_lead_id   = LAST_INSERT_ID();
END$$


-- ----------------------------------------------------------------
-- sp_lead_update_status
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_lead_update_status`$$
CREATE PROCEDURE `sp_lead_update_status`(
  IN p_lead_id     BIGINT UNSIGNED,
  IN p_new_status  VARCHAR(20),
  IN p_assigned_to BIGINT UNSIGNED
)
BEGIN
  UPDATE `leads`
  SET
    `status`      = p_new_status,
    `assigned_to` = COALESCE(p_assigned_to, `assigned_to`)
  WHERE `id` = p_lead_id;
END$$


-- ----------------------------------------------------------------
-- sp_lead_convert_to_client
-- Converts a lead to a client by creating user + client records.
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_lead_convert_to_client`$$
CREATE PROCEDURE `sp_lead_convert_to_client`(
  IN  p_lead_id        BIGINT UNSIGNED,
  IN  p_password_hash  VARCHAR(255),
  IN  p_client_type    VARCHAR(20),
  IN  p_converted_by   BIGINT UNSIGNED,
  OUT p_user_public_id   CHAR(36),
  OUT p_client_public_id CHAR(36)
)
BEGIN
  DECLARE v_name    VARCHAR(200);
  DECLARE v_email   VARCHAR(255);
  DECLARE v_phone   VARCHAR(20);
  DECLARE v_biz     VARCHAR(100);
  DECLARE v_user_id BIGINT UNSIGNED;
  DECLARE v_client_id BIGINT UNSIGNED;

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  START TRANSACTION;

  -- Fetch lead data
  SELECT `name`, `email`, `phone`, `business_type`
  INTO v_name, v_email, v_phone, v_biz
  FROM `leads` WHERE `id` = p_lead_id;

  -- Create user
  CALL sp_user_create(
    SUBSTRING_INDEX(v_name, ' ', 1),
    TRIM(SUBSTRING(v_name, LOCATE(' ', CONCAT(v_name, ' ')) + 1)),
    v_email, v_phone, p_password_hash,
    p_user_public_id, v_user_id
  );

  -- Assign CLIENT role
  CALL sp_role_assign(v_user_id, 'CLIENT', p_converted_by);

  -- Create client profile
  CALL sp_client_create(
    v_user_id, COALESCE(p_client_type, 'INDIVIDUAL'), v_name, NULL,
    v_email, v_phone, NULL, v_biz, NULL, NULL,
    p_client_public_id, v_client_id
  );

  -- Mark lead as converted
  UPDATE `leads`
  SET `status` = 'CONVERTED', `converted_client_id` = v_client_id
  WHERE `id` = p_lead_id;

  COMMIT;
END$$


-- ----------------------------------------------------------------
-- sp_lead_list
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_lead_list`$$
CREATE PROCEDURE `sp_lead_list`(
  IN p_status     VARCHAR(20),
  IN p_assigned_to BIGINT UNSIGNED,
  IN p_search     VARCHAR(255),
  IN p_page       INT UNSIGNED,
  IN p_page_size  INT UNSIGNED
)
BEGIN
  DECLARE v_offset INT UNSIGNED;
  SET v_offset = (COALESCE(p_page, 1) - 1) * COALESCE(p_page_size, 20);

  SELECT SQL_CALC_FOUND_ROWS
    l.`id`, l.`public_id`, l.`name`, l.`email`, l.`phone`,
    l.`business_type`, l.`city`, l.`source`, l.`status`, l.`created_at`,
    s.`name` AS `service_name`,
    u.`first_name` AS `assigned_first_name`, u.`last_name` AS `assigned_last_name`
  FROM `leads` l
  LEFT JOIN `services` s ON s.`id` = l.`service_id`
  LEFT JOIN `users` u    ON u.`id` = l.`assigned_to`
  WHERE (p_status IS NULL      OR l.`status` = p_status)
    AND (p_assigned_to IS NULL OR l.`assigned_to` = p_assigned_to)
    AND (p_search IS NULL      OR l.`name` LIKE CONCAT('%', p_search, '%')
         OR l.`email` LIKE CONCAT('%', p_search, '%')
         OR l.`phone` LIKE CONCAT('%', p_search, '%'))
  ORDER BY l.`created_at` DESC
  LIMIT p_page_size OFFSET v_offset;

  SELECT FOUND_ROWS() AS `total_count`;
END$$


-- ================================================================
-- ================================================================
--  SECTION 9 — APPOINTMENTS
-- ================================================================
-- ================================================================

-- ----------------------------------------------------------------
-- sp_appointment_create
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_appointment_create`$$
CREATE PROCEDURE `sp_appointment_create`(
  IN  p_client_id        BIGINT UNSIGNED,
  IN  p_consultant_id    BIGINT UNSIGNED,
  IN  p_application_id   BIGINT UNSIGNED,
  IN  p_appointment_type VARCHAR(20),
  IN  p_scheduled_start  TIMESTAMP,
  IN  p_scheduled_end    TIMESTAMP,
  IN  p_meeting_url      VARCHAR(500),
  IN  p_notes            TEXT,
  OUT p_public_id        CHAR(36),
  OUT p_appointment_id   BIGINT UNSIGNED
)
BEGIN
  DECLARE v_uuid CHAR(36);
  SET v_uuid = fn_generate_uuid();

  INSERT INTO `appointments` (
    `public_id`, `client_id`, `consultant_id`, `application_id`,
    `appointment_type`, `scheduled_start`, `scheduled_end`,
    `meeting_url`, `notes`, `status`
  ) VALUES (
    v_uuid, p_client_id, p_consultant_id, p_application_id,
    p_appointment_type, p_scheduled_start, p_scheduled_end,
    p_meeting_url, p_notes, 'REQUESTED'
  );

  SET p_public_id      = v_uuid;
  SET p_appointment_id = LAST_INSERT_ID();
END$$


-- ----------------------------------------------------------------
-- sp_appointment_update_status
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_appointment_update_status`$$
CREATE PROCEDURE `sp_appointment_update_status`(
  IN p_appointment_id BIGINT UNSIGNED,
  IN p_new_status     VARCHAR(20)
)
BEGIN
  UPDATE `appointments`
  SET `status` = p_new_status
  WHERE `id` = p_appointment_id;
END$$


-- ----------------------------------------------------------------
-- sp_appointments_list
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_appointments_list`$$
CREATE PROCEDURE `sp_appointments_list`(
  IN p_client_id      BIGINT UNSIGNED,
  IN p_consultant_id  BIGINT UNSIGNED,
  IN p_status         VARCHAR(20),
  IN p_from_date      TIMESTAMP,
  IN p_to_date        TIMESTAMP,
  IN p_page           INT UNSIGNED,
  IN p_page_size      INT UNSIGNED
)
BEGIN
  DECLARE v_offset INT UNSIGNED;
  SET v_offset = (COALESCE(p_page, 1) - 1) * COALESCE(p_page_size, 20);

  SELECT SQL_CALC_FOUND_ROWS
    ap.`id`, ap.`public_id`, ap.`appointment_type`, ap.`scheduled_start`, ap.`scheduled_end`,
    ap.`status`, ap.`meeting_url`, ap.`notes`, ap.`created_at`,
    c.`public_id` AS `client_public_id`, cl.`legal_name` AS `client_name`,
    u.`first_name` AS `consultant_first_name`, u.`last_name` AS `consultant_last_name`
  FROM `appointments` ap
  INNER JOIN `clients` cl ON cl.`id` = ap.`client_id`
  INNER JOIN `users` c    ON c.`id`  = cl.`user_id`
  INNER JOIN `users` u    ON u.`id`  = ap.`consultant_id`
  WHERE (p_client_id     IS NULL OR ap.`client_id` = p_client_id)
    AND (p_consultant_id IS NULL OR ap.`consultant_id` = p_consultant_id)
    AND (p_status        IS NULL OR ap.`status` = p_status)
    AND (p_from_date     IS NULL OR ap.`scheduled_start` >= p_from_date)
    AND (p_to_date       IS NULL OR ap.`scheduled_start` <= p_to_date)
  ORDER BY ap.`scheduled_start` ASC
  LIMIT p_page_size OFFSET v_offset;

  SELECT FOUND_ROWS() AS `total_count`;
END$$


-- ================================================================
-- ================================================================
--  SECTION 10 — PAYMENTS
-- ================================================================
-- ================================================================

-- ----------------------------------------------------------------
-- sp_payment_create
-- Creates a new payment record with auto-generated reference.
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_payment_create`$$
CREATE PROCEDURE `sp_payment_create`(
  IN  p_client_id       BIGINT UNSIGNED,
  IN  p_application_id  BIGINT UNSIGNED,
  IN  p_amount          DECIMAL(14,2),
  IN  p_currency        CHAR(3),
  IN  p_payment_gateway VARCHAR(50),
  IN  p_payment_method  VARCHAR(50),
  OUT p_public_id       CHAR(36),
  OUT p_payment_ref     VARCHAR(100),
  OUT p_payment_id      BIGINT UNSIGNED
)
BEGIN
  DECLARE v_uuid CHAR(36);
  DECLARE v_ref  VARCHAR(100);

  SET v_uuid = fn_generate_uuid();
  SET v_ref  = fn_generate_payment_reference();

  INSERT INTO `payments` (
    `public_id`, `client_id`, `application_id`, `payment_reference`,
    `amount`, `currency`, `payment_gateway`, `payment_method`, `status`
  ) VALUES (
    v_uuid, p_client_id, p_application_id, v_ref,
    p_amount, COALESCE(p_currency, 'INR'), p_payment_gateway, p_payment_method, 'CREATED'
  );

  SET p_public_id   = v_uuid;
  SET p_payment_ref = v_ref;
  SET p_payment_id  = LAST_INSERT_ID();
END$$


-- ----------------------------------------------------------------
-- sp_payment_update_status
-- Updates payment status and gateway info after webhook callback.
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_payment_update_status`$$
CREATE PROCEDURE `sp_payment_update_status`(
  IN p_payment_id            BIGINT UNSIGNED,
  IN p_new_status            VARCHAR(20),
  IN p_gateway_transaction_id VARCHAR(255)
)
BEGIN
  UPDATE `payments`
  SET
    `status`                 = p_new_status,
    `gateway_transaction_id` = COALESCE(p_gateway_transaction_id, `gateway_transaction_id`),
    `paid_at`                = CASE WHEN p_new_status = 'SUCCESS' THEN UTC_TIMESTAMP() ELSE `paid_at` END
  WHERE `id` = p_payment_id;
END$$


-- ----------------------------------------------------------------
-- sp_payments_list_by_client
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_payments_list_by_client`$$
CREATE PROCEDURE `sp_payments_list_by_client`(
  IN p_client_id BIGINT UNSIGNED,
  IN p_status    VARCHAR(20)
)
BEGIN
  SELECT
    p.`id`, p.`public_id`, p.`payment_reference`, p.`amount`, p.`currency`,
    p.`payment_gateway`, p.`payment_method`, p.`status`, p.`paid_at`, p.`created_at`,
    a.`application_number`, a.`title` AS `application_title`
  FROM `payments` p
  INNER JOIN `applications` a ON a.`id` = p.`application_id`
  WHERE p.`client_id` = p_client_id
    AND (p_status IS NULL OR p.`status` = p_status)
  ORDER BY p.`created_at` DESC;
END$$


-- ================================================================
-- ================================================================
--  SECTION 11 — MESSAGING
-- ================================================================
-- ================================================================

-- ----------------------------------------------------------------
-- sp_conversation_create
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_conversation_create`$$
CREATE PROCEDURE `sp_conversation_create`(
  IN  p_client_id      BIGINT UNSIGNED,
  IN  p_application_id BIGINT UNSIGNED,
  IN  p_creator_id     BIGINT UNSIGNED,
  OUT p_conversation_id BIGINT UNSIGNED
)
BEGIN
  INSERT INTO `conversations` (`client_id`, `application_id`, `status`)
  VALUES (p_client_id, p_application_id, 'ACTIVE');

  SET p_conversation_id = LAST_INSERT_ID();

  -- Add creator as first participant
  INSERT INTO `conversation_participants` (`conversation_id`, `user_id`)
  VALUES (p_conversation_id, p_creator_id);
END$$


-- ----------------------------------------------------------------
-- sp_conversation_add_participant
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_conversation_add_participant`$$
CREATE PROCEDURE `sp_conversation_add_participant`(
  IN p_conversation_id BIGINT UNSIGNED,
  IN p_user_id         BIGINT UNSIGNED
)
BEGIN
  INSERT IGNORE INTO `conversation_participants` (`conversation_id`, `user_id`)
  VALUES (p_conversation_id, p_user_id);
END$$


-- ----------------------------------------------------------------
-- sp_message_send
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_message_send`$$
CREATE PROCEDURE `sp_message_send`(
  IN  p_conversation_id BIGINT UNSIGNED,
  IN  p_sender_id       BIGINT UNSIGNED,
  IN  p_message         TEXT,
  IN  p_document_id     BIGINT UNSIGNED,
  OUT p_message_id      BIGINT UNSIGNED
)
BEGIN
  INSERT INTO `messages` (`conversation_id`, `sender_id`, `message`, `document_id`)
  VALUES (p_conversation_id, p_sender_id, p_message, p_document_id);

  SET p_message_id = LAST_INSERT_ID();

  -- Update conversation timestamp
  UPDATE `conversations` SET `updated_at` = UTC_TIMESTAMP()
  WHERE `id` = p_conversation_id;
END$$


-- ----------------------------------------------------------------
-- sp_conversation_get_messages
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_conversation_get_messages`$$
CREATE PROCEDURE `sp_conversation_get_messages`(
  IN p_conversation_id BIGINT UNSIGNED,
  IN p_page            INT UNSIGNED,
  IN p_page_size       INT UNSIGNED
)
BEGIN
  DECLARE v_offset INT UNSIGNED;
  SET v_offset = (COALESCE(p_page, 1) - 1) * COALESCE(p_page_size, 50);

  SELECT SQL_CALC_FOUND_ROWS
    m.`id`, m.`message`, m.`created_at`,
    u.`public_id` AS `sender_public_id`, u.`first_name` AS `sender_first_name`,
    u.`last_name` AS `sender_last_name`,
    d.`public_id` AS `document_public_id`, d.`original_file_name` AS `document_name`
  FROM `messages` m
  INNER JOIN `users` u ON u.`id` = m.`sender_id`
  LEFT  JOIN `documents` d ON d.`id` = m.`document_id`
  WHERE m.`conversation_id` = p_conversation_id
  ORDER BY m.`created_at` ASC
  LIMIT p_page_size OFFSET v_offset;

  SELECT FOUND_ROWS() AS `total_count`;
END$$


-- ----------------------------------------------------------------
-- sp_conversations_list_by_client
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_conversations_list_by_client`$$
CREATE PROCEDURE `sp_conversations_list_by_client`(
  IN p_client_id BIGINT UNSIGNED
)
BEGIN
  SELECT
    cv.`id`, cv.`status`, cv.`created_at`, cv.`updated_at`,
    a.`application_number`, a.`title` AS `application_title`,
    (SELECT COUNT(*) FROM `messages` m WHERE m.`conversation_id` = cv.`id`) AS `message_count`
  FROM `conversations` cv
  LEFT JOIN `applications` a ON a.`id` = cv.`application_id`
  WHERE cv.`client_id` = p_client_id
  ORDER BY cv.`updated_at` DESC;
END$$


-- ================================================================
-- ================================================================
--  SECTION 12 — NOTIFICATIONS
-- ================================================================
-- ================================================================

-- ----------------------------------------------------------------
-- sp_notification_create
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_notification_create`$$
CREATE PROCEDURE `sp_notification_create`(
  IN  p_user_id    BIGINT UNSIGNED,
  IN  p_type       VARCHAR(20),
  IN  p_title      VARCHAR(255),
  IN  p_message    TEXT,
  IN  p_data_json  JSON,
  OUT p_notif_id   BIGINT UNSIGNED
)
BEGIN
  INSERT INTO `notifications` (`user_id`, `type`, `title`, `message`, `data_json`)
  VALUES (p_user_id, p_type, p_title, p_message, p_data_json);

  SET p_notif_id = LAST_INSERT_ID();
END$$


-- ----------------------------------------------------------------
-- sp_notification_mark_read
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_notification_mark_read`$$
CREATE PROCEDURE `sp_notification_mark_read`(
  IN p_notification_id BIGINT UNSIGNED
)
BEGIN
  UPDATE `notifications`
  SET `read_at` = UTC_TIMESTAMP()
  WHERE `id` = p_notification_id AND `read_at` IS NULL;
END$$


-- ----------------------------------------------------------------
-- sp_notification_mark_all_read
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_notification_mark_all_read`$$
CREATE PROCEDURE `sp_notification_mark_all_read`(
  IN p_user_id BIGINT UNSIGNED
)
BEGIN
  UPDATE `notifications`
  SET `read_at` = UTC_TIMESTAMP()
  WHERE `user_id` = p_user_id AND `read_at` IS NULL;
END$$


-- ----------------------------------------------------------------
-- sp_notifications_get_unread
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_notifications_get_unread`$$
CREATE PROCEDURE `sp_notifications_get_unread`(
  IN p_user_id   BIGINT UNSIGNED,
  IN p_limit_val INT UNSIGNED
)
BEGIN
  SELECT `id`, `type`, `title`, `message`, `data_json`, `created_at`
  FROM `notifications`
  WHERE `user_id` = p_user_id AND `read_at` IS NULL
  ORDER BY `created_at` DESC
  LIMIT COALESCE(p_limit_val, 50);

  SELECT COUNT(*) AS `unread_count`
  FROM `notifications`
  WHERE `user_id` = p_user_id AND `read_at` IS NULL;
END$$


-- ================================================================
-- ================================================================
--  SECTION 13 — CMS: FAQ & BLOG
-- ================================================================
-- ================================================================

-- ----------------------------------------------------------------
-- sp_faq_create
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_faq_create`$$
CREATE PROCEDURE `sp_faq_create`(
  IN  p_service_id    BIGINT UNSIGNED,
  IN  p_question      TEXT,
  IN  p_answer        TEXT,
  IN  p_display_order INT UNSIGNED,
  OUT p_faq_id        BIGINT UNSIGNED
)
BEGIN
  INSERT INTO `faqs` (`service_id`, `question`, `answer`, `display_order`)
  VALUES (p_service_id, p_question, p_answer, COALESCE(p_display_order, 0));

  SET p_faq_id = LAST_INSERT_ID();
END$$


-- ----------------------------------------------------------------
-- sp_faq_update
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_faq_update`$$
CREATE PROCEDURE `sp_faq_update`(
  IN p_faq_id        BIGINT UNSIGNED,
  IN p_question      TEXT,
  IN p_answer        TEXT,
  IN p_display_order INT UNSIGNED,
  IN p_is_active     TINYINT(1)
)
BEGIN
  UPDATE `faqs`
  SET
    `question`      = COALESCE(p_question,      `question`),
    `answer`        = COALESCE(p_answer,        `answer`),
    `display_order` = COALESCE(p_display_order, `display_order`),
    `is_active`     = COALESCE(p_is_active,     `is_active`)
  WHERE `id` = p_faq_id;
END$$


-- ----------------------------------------------------------------
-- sp_faqs_list
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_faqs_list`$$
CREATE PROCEDURE `sp_faqs_list`(
  IN p_service_id  BIGINT UNSIGNED,
  IN p_active_only TINYINT(1)
)
BEGIN
  SELECT f.`id`, f.`question`, f.`answer`, f.`display_order`, f.`is_active`,
         f.`created_at`, s.`name` AS `service_name`
  FROM `faqs` f
  LEFT JOIN `services` s ON s.`id` = f.`service_id`
  WHERE (p_service_id IS NULL  OR f.`service_id` = p_service_id)
    AND (p_active_only = 0     OR f.`is_active` = 1)
  ORDER BY f.`display_order` ASC, f.`created_at` ASC;
END$$


-- ----------------------------------------------------------------
-- sp_blog_post_create
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_blog_post_create`$$
CREATE PROCEDURE `sp_blog_post_create`(
  IN  p_category_id      BIGINT UNSIGNED,
  IN  p_author_id        BIGINT UNSIGNED,
  IN  p_title            VARCHAR(255),
  IN  p_slug             VARCHAR(255),
  IN  p_excerpt          TEXT,
  IN  p_content          LONGTEXT,
  IN  p_featured_image   VARCHAR(500),
  IN  p_meta_title       VARCHAR(255),
  IN  p_meta_description VARCHAR(500),
  OUT p_post_id          BIGINT UNSIGNED
)
BEGIN
  INSERT INTO `blog_posts` (
    `category_id`, `author_id`, `title`, `slug`, `excerpt`,
    `content`, `featured_image`, `status`, `meta_title`, `meta_description`
  ) VALUES (
    p_category_id, p_author_id, p_title, p_slug, p_excerpt,
    p_content, p_featured_image, 'DRAFT', p_meta_title, p_meta_description
  );

  SET p_post_id = LAST_INSERT_ID();
END$$


-- ----------------------------------------------------------------
-- sp_blog_post_publish
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_blog_post_publish`$$
CREATE PROCEDURE `sp_blog_post_publish`(
  IN p_post_id BIGINT UNSIGNED
)
BEGIN
  UPDATE `blog_posts`
  SET `status` = 'PUBLISHED', `published_at` = UTC_TIMESTAMP()
  WHERE `id` = p_post_id AND `status` = 'DRAFT';
END$$


-- ----------------------------------------------------------------
-- sp_blog_post_archive
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_blog_post_archive`$$
CREATE PROCEDURE `sp_blog_post_archive`(
  IN p_post_id BIGINT UNSIGNED
)
BEGIN
  UPDATE `blog_posts`
  SET `status` = 'ARCHIVED'
  WHERE `id` = p_post_id;
END$$


-- ----------------------------------------------------------------
-- sp_blog_posts_list
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_blog_posts_list`$$
CREATE PROCEDURE `sp_blog_posts_list`(
  IN p_category_id BIGINT UNSIGNED,
  IN p_status      VARCHAR(20),
  IN p_page        INT UNSIGNED,
  IN p_page_size   INT UNSIGNED
)
BEGIN
  DECLARE v_offset INT UNSIGNED;
  SET v_offset = (COALESCE(p_page, 1) - 1) * COALESCE(p_page_size, 10);

  SELECT SQL_CALC_FOUND_ROWS
    bp.`id`, bp.`title`, bp.`slug`, bp.`excerpt`, bp.`featured_image`,
    bp.`status`, bp.`published_at`, bp.`meta_title`, bp.`meta_description`, bp.`created_at`,
    bc.`name` AS `category_name`, bc.`slug` AS `category_slug`,
    u.`first_name` AS `author_first_name`, u.`last_name` AS `author_last_name`
  FROM `blog_posts` bp
  INNER JOIN `blog_categories` bc ON bc.`id` = bp.`category_id`
  INNER JOIN `users` u ON u.`id` = bp.`author_id`
  WHERE (p_category_id IS NULL OR bp.`category_id` = p_category_id)
    AND (p_status IS NULL      OR bp.`status` = p_status)
  ORDER BY bp.`published_at` DESC, bp.`created_at` DESC
  LIMIT p_page_size OFFSET v_offset;

  SELECT FOUND_ROWS() AS `total_count`;
END$$


-- ================================================================
-- ================================================================
--  SECTION 14 — AUDIT LOGGING
-- ================================================================
-- ================================================================

-- ----------------------------------------------------------------
-- sp_audit_log
-- Inserts an immutable audit record. Called by the backend after
-- every important action. Never stores secrets.
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_audit_log`$$
CREATE PROCEDURE `sp_audit_log`(
  IN p_user_id     BIGINT UNSIGNED,
  IN p_action      VARCHAR(50),
  IN p_entity_type VARCHAR(50),
  IN p_entity_id   BIGINT UNSIGNED,
  IN p_old_values  JSON,
  IN p_new_values  JSON,
  IN p_ip_address  VARCHAR(45),
  IN p_user_agent  VARCHAR(500)
)
BEGIN
  INSERT INTO `audit_logs` (
    `user_id`, `action`, `entity_type`, `entity_id`,
    `old_values`, `new_values`, `ip_address`, `user_agent`
  ) VALUES (
    p_user_id, p_action, p_entity_type, p_entity_id,
    p_old_values, p_new_values, p_ip_address, p_user_agent
  );
END$$


-- ----------------------------------------------------------------
-- sp_audit_logs_by_entity
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_audit_logs_by_entity`$$
CREATE PROCEDURE `sp_audit_logs_by_entity`(
  IN p_entity_type VARCHAR(50),
  IN p_entity_id   BIGINT UNSIGNED,
  IN p_page        INT UNSIGNED,
  IN p_page_size   INT UNSIGNED
)
BEGIN
  DECLARE v_offset INT UNSIGNED;
  SET v_offset = (COALESCE(p_page, 1) - 1) * COALESCE(p_page_size, 50);

  SELECT SQL_CALC_FOUND_ROWS
    al.`id`, al.`action`, al.`entity_type`, al.`entity_id`,
    al.`old_values`, al.`new_values`, al.`ip_address`, al.`created_at`,
    u.`first_name` AS `user_first_name`, u.`last_name` AS `user_last_name`
  FROM `audit_logs` al
  LEFT JOIN `users` u ON u.`id` = al.`user_id`
  WHERE al.`entity_type` = p_entity_type AND al.`entity_id` = p_entity_id
  ORDER BY al.`created_at` DESC
  LIMIT p_page_size OFFSET v_offset;

  SELECT FOUND_ROWS() AS `total_count`;
END$$


-- ----------------------------------------------------------------
-- sp_audit_logs_by_user
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_audit_logs_by_user`$$
CREATE PROCEDURE `sp_audit_logs_by_user`(
  IN p_user_id   BIGINT UNSIGNED,
  IN p_page      INT UNSIGNED,
  IN p_page_size INT UNSIGNED
)
BEGIN
  DECLARE v_offset INT UNSIGNED;
  SET v_offset = (COALESCE(p_page, 1) - 1) * COALESCE(p_page_size, 50);

  SELECT SQL_CALC_FOUND_ROWS
    `id`, `action`, `entity_type`, `entity_id`,
    `old_values`, `new_values`, `ip_address`, `created_at`
  FROM `audit_logs`
  WHERE `user_id` = p_user_id
  ORDER BY `created_at` DESC
  LIMIT p_page_size OFFSET v_offset;

  SELECT FOUND_ROWS() AS `total_count`;
END$$


-- ================================================================
-- ================================================================
--  SECTION 15 — SYSTEM SETTINGS
-- ================================================================
-- ================================================================

-- ----------------------------------------------------------------
-- sp_setting_get
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_setting_get`$$
CREATE PROCEDURE `sp_setting_get`(
  IN p_key VARCHAR(100)
)
BEGIN
  SELECT `setting_key`, `setting_value`, `setting_type`, `description`, `is_public`
  FROM `system_settings`
  WHERE `setting_key` = p_key
  LIMIT 1;
END$$


-- ----------------------------------------------------------------
-- sp_setting_set  (upsert)
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_setting_set`$$
CREATE PROCEDURE `sp_setting_set`(
  IN p_key         VARCHAR(100),
  IN p_value       TEXT,
  IN p_type        VARCHAR(20),
  IN p_description VARCHAR(255),
  IN p_is_public   TINYINT(1)
)
BEGIN
  INSERT INTO `system_settings` (`setting_key`, `setting_value`, `setting_type`, `description`, `is_public`)
  VALUES (p_key, p_value, COALESCE(p_type, 'STRING'), p_description, COALESCE(p_is_public, 0))
  ON DUPLICATE KEY UPDATE
    `setting_value` = p_value,
    `setting_type`  = COALESCE(p_type,        `setting_type`),
    `description`   = COALESCE(p_description, `description`),
    `is_public`     = COALESCE(p_is_public,   `is_public`);
END$$


-- ----------------------------------------------------------------
-- sp_settings_list_public
-- Returns all settings marked as public (safe for frontend).
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_settings_list_public`$$
CREATE PROCEDURE `sp_settings_list_public`()
BEGIN
  SELECT `setting_key`, `setting_value`, `setting_type`, `description`
  FROM `system_settings`
  WHERE `is_public` = 1
  ORDER BY `setting_key`;
END$$


-- ================================================================
-- ================================================================
--  SECTION 16 — DASHBOARD & REPORTS
-- ================================================================
-- ================================================================

-- ----------------------------------------------------------------
-- sp_dashboard_overview
-- Returns key metrics for the admin dashboard.
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_dashboard_overview`$$
CREATE PROCEDURE `sp_dashboard_overview`()
BEGIN
  -- Total counts
  SELECT
    (SELECT COUNT(*) FROM `users`        WHERE `deleted_at` IS NULL AND `status` = 'ACTIVE') AS `active_users`,
    (SELECT COUNT(*) FROM `clients`      WHERE `deleted_at` IS NULL AND `status` = 'ACTIVE') AS `active_clients`,
    (SELECT COUNT(*) FROM `applications` WHERE `status` NOT IN ('COMPLETED','CANCELLED','REJECTED')) AS `open_applications`,
    (SELECT COUNT(*) FROM `applications` WHERE `status` = 'COMPLETED')   AS `completed_applications`,
    (SELECT COUNT(*) FROM `leads`        WHERE `status` = 'NEW')         AS `new_leads`,
    (SELECT COUNT(*) FROM `documents`    WHERE `status` = 'UPLOADED' AND `deleted_at` IS NULL) AS `pending_documents`,
    (SELECT COALESCE(SUM(`amount`), 0) FROM `payments` WHERE `status` = 'SUCCESS') AS `total_revenue`,
    (SELECT COUNT(*) FROM `appointments` WHERE `status` = 'REQUESTED')   AS `pending_appointments`;
END$$


-- ----------------------------------------------------------------
-- sp_report_applications_by_status
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_report_applications_by_status`$$
CREATE PROCEDURE `sp_report_applications_by_status`()
BEGIN
  SELECT `status`, COUNT(*) AS `count`
  FROM `applications`
  GROUP BY `status`
  ORDER BY `count` DESC;
END$$


-- ----------------------------------------------------------------
-- sp_report_revenue_by_month
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_report_revenue_by_month`$$
CREATE PROCEDURE `sp_report_revenue_by_month`(
  IN p_year INT UNSIGNED
)
BEGIN
  SELECT
    MONTH(`paid_at`) AS `month`,
    COUNT(*)         AS `transaction_count`,
    SUM(`amount`)    AS `total_amount`,
    `currency`
  FROM `payments`
  WHERE `status` = 'SUCCESS'
    AND YEAR(`paid_at`) = COALESCE(p_year, YEAR(UTC_TIMESTAMP()))
  GROUP BY MONTH(`paid_at`), `currency`
  ORDER BY `month` ASC;
END$$


-- ----------------------------------------------------------------
-- sp_report_services_ranking
-- Returns services ordered by application count.
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_report_services_ranking`$$
CREATE PROCEDURE `sp_report_services_ranking`()
BEGIN
  SELECT
    s.`id`, s.`name`, sc.`name` AS `category_name`,
    COUNT(a.`id`) AS `application_count`,
    SUM(CASE WHEN a.`status` = 'COMPLETED' THEN 1 ELSE 0 END) AS `completed_count`
  FROM `services` s
  INNER JOIN `service_categories` sc ON sc.`id` = s.`category_id`
  LEFT JOIN `applications` a ON a.`service_id` = s.`id`
  GROUP BY s.`id`, s.`name`, sc.`name`
  ORDER BY `application_count` DESC;
END$$


-- ----------------------------------------------------------------
-- sp_report_consultant_workload
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_report_consultant_workload`$$
CREATE PROCEDURE `sp_report_consultant_workload`()
BEGIN
  SELECT
    u.`id`, u.`first_name`, u.`last_name`,
    COUNT(a.`id`) AS `total_assigned`,
    SUM(CASE WHEN a.`status` NOT IN ('COMPLETED','CANCELLED','REJECTED') THEN 1 ELSE 0 END) AS `active_count`,
    SUM(CASE WHEN a.`status` = 'COMPLETED' THEN 1 ELSE 0 END) AS `completed_count`
  FROM `users` u
  INNER JOIN `user_roles` ur ON ur.`user_id` = u.`id`
  INNER JOIN `roles` r ON r.`id` = ur.`role_id` AND r.`name` = 'CONSULTANT'
  LEFT JOIN `applications` a ON a.`assigned_consultant_id` = u.`id`
  WHERE u.`deleted_at` IS NULL AND u.`status` = 'ACTIVE'
  GROUP BY u.`id`, u.`first_name`, u.`last_name`
  ORDER BY `active_count` DESC;
END$$


-- ================================================================
-- ================================================================
--  SECTION 17 — LOCATION HELPERS
-- ================================================================
-- ================================================================

-- ----------------------------------------------------------------
-- sp_countries_list
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_countries_list`$$
CREATE PROCEDURE `sp_countries_list`()
BEGIN
  SELECT `id`, `name`, `iso_code_2`, `iso_code_3`, `phone_code`, `currency`
  FROM `countries`
  WHERE `is_active` = 1
  ORDER BY `name`;
END$$


-- ----------------------------------------------------------------
-- sp_states_by_country
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_states_by_country`$$
CREATE PROCEDURE `sp_states_by_country`(
  IN p_country_id BIGINT UNSIGNED
)
BEGIN
  SELECT `id`, `name`, `code`
  FROM `states`
  WHERE `country_id` = p_country_id AND `is_active` = 1
  ORDER BY `name`;
END$$


-- ----------------------------------------------------------------
-- sp_cities_by_state
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_cities_by_state`$$
CREATE PROCEDURE `sp_cities_by_state`(
  IN p_state_id BIGINT UNSIGNED
)
BEGIN
  SELECT `id`, `name`
  FROM `cities`
  WHERE `state_id` = p_state_id AND `is_active` = 1
  ORDER BY `name`;
END$$


-- ----------------------------------------------------------------
-- sp_document_types_list
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_document_types_list`$$
CREATE PROCEDURE `sp_document_types_list`(
  IN p_active_only TINYINT(1)
)
BEGIN
  SELECT `id`, `name`, `code`, `description`, `is_required`, `is_active`
  FROM `document_types`
  WHERE (p_active_only = 0 OR `is_active` = 1)
  ORDER BY `name`;
END$$


DELIMITER ;


-- ================================================================
-- END OF MIGRATION 002
-- ================================================================
-- Stored Procedures: 65
-- Stored Functions:   4
--
-- Domains covered:
--   Users (10), RBAC (4+1fn), Clients (8), Services (6),
--   Applications (8), Documents (5), Leads (4), Appointments (3),
--   Payments (3), Messaging (5), Notifications (4), CMS (7),
--   Audit (3), Settings (3), Dashboard/Reports (4), Locations (4)
-- ================================================================
