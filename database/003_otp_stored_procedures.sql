-- ================================================================
-- ANS Tax Consultancy — OTP Stored Procedures & Functions
-- ================================================================
-- Migration:   003_otp_stored_procedures.sql
-- Database:    db_ans_tax_consultancy
-- Requires:    002_otp_authentication.sql (otp_challenges table)
-- Created:     2026-08-25
-- Description: Stored procedures for OTP challenge creation,
--              verification, attempt tracking, resend management,
--              and cleanup routines.
-- ================================================================

USE `db_ans_tax_consultancy`;

DELIMITER $$

-- ----------------------------------------------------------------
-- sp_otp_challenge_create
-- Creates an OTP challenge record and invalidates any previous
-- PENDING challenges for the same destination and purpose.
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_otp_challenge_create`$$
CREATE PROCEDURE `sp_otp_challenge_create`(
  IN  p_public_id           CHAR(36),
  IN  p_user_id             BIGINT UNSIGNED,
  IN  p_channel             VARCHAR(10),
  IN  p_purpose             VARCHAR(30),
  IN  p_destination_hash    VARCHAR(64),
  IN  p_destination_masked  VARCHAR(100),
  IN  p_provider            VARCHAR(50),
  IN  p_provider_request_id VARCHAR(255),
  IN  p_max_attempts        TINYINT UNSIGNED,
  IN  p_expires_at          TIMESTAMP,
  IN  p_ip_address          VARCHAR(45),
  IN  p_user_agent          VARCHAR(500),
  OUT p_challenge_id        BIGINT UNSIGNED
)
BEGIN
  -- Invalidate any prior active pending challenges for this destination & purpose
  UPDATE `otp_challenges`
  SET `status` = 'CANCELLED',
      `updated_at` = UTC_TIMESTAMP()
  WHERE `destination_hash` = p_destination_hash
    AND `purpose` = p_purpose
    AND `status` = 'PENDING';

  -- Insert the new challenge
  INSERT INTO `otp_challenges` (
    `public_id`, `user_id`, `channel`, `purpose`, `destination_hash`,
    `destination_masked`, `provider`, `provider_request_id`, `status`,
    `attempts`, `max_attempts`, `resend_count`, `expires_at`,
    `ip_address`, `user_agent`
  ) VALUES (
    p_public_id, p_user_id, p_channel, p_purpose, p_destination_hash,
    p_destination_masked, COALESCE(p_provider, 'MSG91'), p_provider_request_id,
    'PENDING', 0, COALESCE(p_max_attempts, 5), 0, p_expires_at,
    p_ip_address, p_user_agent
  );

  SET p_challenge_id = LAST_INSERT_ID();
END$$


-- ----------------------------------------------------------------
-- sp_otp_challenge_get_by_public_id
-- Retrieves an active or historical OTP challenge by public_id.
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_otp_challenge_get_by_public_id`$$
CREATE PROCEDURE `sp_otp_challenge_get_by_public_id`(
  IN p_public_id CHAR(36)
)
BEGIN
  SELECT `id`, `public_id`, `user_id`, `channel`, `purpose`,
         `destination_hash`, `destination_masked`, `provider`,
         `provider_request_id`, `status`, `attempts`, `max_attempts`,
         `resend_count`, `last_resend_at`, `expires_at`, `verified_at`,
         `ip_address`, `user_agent`, `created_at`, `updated_at`
  FROM `otp_challenges`
  WHERE `public_id` = p_public_id
  LIMIT 1;
END$$


-- ----------------------------------------------------------------
-- sp_otp_challenge_record_attempt
-- Increments failed attempts and automatically blocks challenge
-- if max_attempts threshold is reached.
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_otp_challenge_record_attempt`$$
CREATE PROCEDURE `sp_otp_challenge_record_attempt`(
  IN  p_challenge_id     BIGINT UNSIGNED,
  OUT p_updated_attempts TINYINT UNSIGNED,
  OUT p_is_blocked       TINYINT(1)
)
BEGIN
  DECLARE v_attempts     TINYINT UNSIGNED;
  DECLARE v_max_attempts TINYINT UNSIGNED;

  UPDATE `otp_challenges`
  SET `attempts` = `attempts` + 1,
      `updated_at` = UTC_TIMESTAMP()
  WHERE `id` = p_challenge_id;

  SELECT `attempts`, `max_attempts`
  INTO v_attempts, v_max_attempts
  FROM `otp_challenges`
  WHERE `id` = p_challenge_id;

  IF v_attempts >= v_max_attempts THEN
    UPDATE `otp_challenges`
    SET `status` = 'BLOCKED',
        `updated_at` = UTC_TIMESTAMP()
    WHERE `id` = p_challenge_id;

    SET p_is_blocked = 1;
  ELSE
    SET p_is_blocked = 0;
  END IF;

  SET p_updated_attempts = v_attempts;
END$$


-- ----------------------------------------------------------------
-- sp_otp_challenge_mark_verified
-- Marks an OTP challenge as verified and updates user verification timestamp.
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_otp_challenge_mark_verified`$$
CREATE PROCEDURE `sp_otp_challenge_mark_verified`(
  IN p_challenge_id BIGINT UNSIGNED
)
BEGIN
  DECLARE v_user_id BIGINT UNSIGNED;
  DECLARE v_channel VARCHAR(10);

  UPDATE `otp_challenges`
  SET `status` = 'VERIFIED',
      `verified_at` = UTC_TIMESTAMP(),
      `updated_at` = UTC_TIMESTAMP()
  WHERE `id` = p_challenge_id;

  SELECT `user_id`, `channel`
  INTO v_user_id, v_channel
  FROM `otp_challenges`
  WHERE `id` = p_challenge_id;

  IF v_user_id IS NOT NULL THEN
    IF v_channel = 'EMAIL' THEN
      UPDATE `users`
      SET `email_verified_at` = COALESCE(`email_verified_at`, UTC_TIMESTAMP()),
          `updated_at` = UTC_TIMESTAMP()
      WHERE `id` = v_user_id;
    ELSEIF v_channel = 'MOBILE' THEN
      UPDATE `users`
      SET `phone_verified_at` = COALESCE(`phone_verified_at`, UTC_TIMESTAMP()),
          `updated_at` = UTC_TIMESTAMP()
      WHERE `id` = v_user_id;
    END IF;
  END IF;
END$$


-- ----------------------------------------------------------------
-- sp_otp_challenge_record_resend
-- Increments resend counter and updates last_resend_at timestamp.
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_otp_challenge_record_resend`$$
CREATE PROCEDURE `sp_otp_challenge_record_resend`(
  IN  p_challenge_id        BIGINT UNSIGNED,
  OUT p_updated_resend_count TINYINT UNSIGNED
)
BEGIN
  UPDATE `otp_challenges`
  SET `resend_count` = `resend_count` + 1,
      `last_resend_at` = UTC_TIMESTAMP(),
      `updated_at` = UTC_TIMESTAMP()
  WHERE `id` = p_challenge_id;

  SELECT `resend_count`
  INTO p_updated_resend_count
  FROM `otp_challenges`
  WHERE `id` = p_challenge_id;
END$$


-- ----------------------------------------------------------------
-- sp_otp_cleanup_expired
-- Purges old expired / cancelled OTP challenges older than p_days_old (e.g. 7 days).
-- ----------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_otp_cleanup_expired`$$
CREATE PROCEDURE `sp_otp_cleanup_expired`(
  IN p_days_old INT UNSIGNED
)
BEGIN
  DELETE FROM `otp_challenges`
  WHERE `created_at` < (UTC_TIMESTAMP() - INTERVAL COALESCE(p_days_old, 7) DAY)
    AND `status` IN ('EXPIRED', 'BLOCKED', 'CANCELLED', 'VERIFIED');
END$$

DELIMITER ;
