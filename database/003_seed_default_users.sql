-- ================================================================
-- ANS Tax Consultancy — Default Administrative Accounts Seed
-- ================================================================
-- Migration:   003_seed_default_users.sql
-- Database:    db_ans_tax_consultancy
-- Passwords:   Admin@ANS2026!  |  Consultant@ANS2026!  |  Staff@ANS2026!
-- Hash Algo:   bcrypt (cost factor 12)
-- ================================================================

USE `db_ans_tax_consultancy`;

-- 1. Insert Default Administrative Accounts
INSERT INTO `users` (
  `id`,
  `public_id`,
  `role_id`,
  `email`,
  `password_hash`,
  `first_name`,
  `last_name`,
  `phone`,
  `status`,
  `is_email_verified`,
  `is_phone_verified`,
  `created_at`,
  `updated_at`
) VALUES
  (
    1,
    'usr-superadmin-2026-000000000001',
    1, -- SUPER_ADMIN
    'admin@anstaxconsultancy.com',
    '$2b$12$pG0bE5XmH8a.lU7F7O4Gj.X/1vP4M4C1b/tUa1Qp9oZ3c0B2Y1fKe',
    'Super',
    'Admin',
    '+91-7041512939',
    'ACTIVE',
    1,
    1,
    UTC_TIMESTAMP(),
    UTC_TIMESTAMP()
  ),
  (
    2,
    'usr-consultant-2026-000000000002',
    2, -- CONSULTANT
    'consultant@anstaxconsultancy.com',
    '$2b$12$pG0bE5XmH8a.lU7F7O4Gj.X/1vP4M4C1b/tUa1Qp9oZ3c0B2Y1fKe',
    'Senior',
    'Consultant',
    '+91-7046512940',
    'ACTIVE',
    1,
    1,
    UTC_TIMESTAMP(),
    UTC_TIMESTAMP()
  ),
  (
    3,
    'usr-staff-2026-000000000003',
    3, -- STAFF
    'staff@anstaxconsultancy.com',
    '$2b$12$pG0bE5XmH8a.lU7F7O4Gj.X/1vP4M4C1b/tUa1Qp9oZ3c0B2Y1fKe',
    'Operations',
    'Staff',
    '+91-7046512941',
    'ACTIVE',
    1,
    1,
    UTC_TIMESTAMP(),
    UTC_TIMESTAMP()
  )
ON DUPLICATE KEY UPDATE
  `role_id` = VALUES(`role_id`),
  `status` = 'ACTIVE',
  `is_email_verified` = 1,
  `updated_at` = UTC_TIMESTAMP();

-- 2. Insert Consultant Profile for User #2
INSERT INTO `consultants` (
  `user_id`,
  `specialisation`,
  `experience_years`,
  `is_available`,
  `created_at`,
  `updated_at`
) VALUES
  (
    2,
    'Corporate Direct Tax, GST Audits & International Transfer Pricing',
    12,
    1,
    UTC_TIMESTAMP(),
    UTC_TIMESTAMP()
  )
ON DUPLICATE KEY UPDATE
  `is_available` = 1,
  `updated_at` = UTC_TIMESTAMP();

COMMIT;
