# ANS Tax Consultancy — Database Setup Guide

> Instructions for setting up, running, and maintaining the MySQL database for the ANS Tax Consultancy platform.

---

## Prerequisites

| Requirement | Minimum Version |
|-------------|-----------------|
| MySQL Server | 8.0+ |
| MySQL Client | 8.0+ (or compatible: `mysql`, DBeaver, DataGrip, HeidiSQL) |
| Node.js | 18+ (for the backend API) |
| npm | 9+ |

Ensure MySQL is running with:
- InnoDB as the default storage engine
- `utf8mb4` character set support
- `time_zone` tables loaded (required for UTC timestamp handling)

---

## 1. Create the Database

### Option A: Run the migration directly

```bash
# Step 1: Create database, tables, and seed reference data
mysql -u root -p < database/001_initial_schema.sql

# Step 2: Install stored procedures and functions library
mysql -u root -p < database/002_stored_procedures.sql
```

The migration scripts will:
1. Create the `ans_tax_consultancy` database if it doesn't exist.
2. Create all 29 tables in correct dependency order.
3. Seed reference data (roles, permissions, service categories, services, document types, locations).
4. Install 55 Stored Procedures and 4 Stored Functions for the backend API.

### Option B: Create database first, then run migration

```bash
# Step 1: Create database
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS ans_tax_consultancy CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;"

# Step 2: Run schema migration
mysql -u root -p ans_tax_consultancy < database/001_initial_schema.sql

# Step 3: Run stored procedures migration
mysql -u root -p ans_tax_consultancy < database/002_stored_procedures.sql
```

### Option C: Using a GUI client

1. Open your MySQL GUI (DBeaver, DataGrip, HeidiSQL, MySQL Workbench).
2. Connect to your MySQL 8+ server.
3. Open and execute `database/001_initial_schema.sql`.
4. Open and execute `database/002_stored_procedures.sql`.

---

## 2. Create a Dedicated Application User

**Never connect your backend API as root.** Create a dedicated user with least-privilege access:

```sql
-- Create the application user
CREATE USER 'ans_api'@'%' IDENTIFIED BY 'YOUR_STRONG_PASSWORD_HERE';

-- Grant DML and Stored Procedure execution privileges
GRANT SELECT, INSERT, UPDATE, DELETE, EXECUTE ON ans_tax_consultancy.* TO 'ans_api'@'%';

-- Flush privileges
FLUSH PRIVILEGES;
```

> **Security:** Replace `YOUR_STRONG_PASSWORD_HERE` with a cryptographically strong password. Store it in environment variables or a secret manager — never in source code.

---

## 3. Backend Connection Configuration

The backend API (`ans-tax-backend`) connects to MySQL using a connection pool. Example `.env` configuration:

```env
# Database
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=ans_tax_consultancy
DB_USER=ans_api
DB_PASSWORD=YOUR_STRONG_PASSWORD_HERE
DB_CONNECTION_LIMIT=20
DB_TIMEZONE=+00:00
```

Example Node.js connection using `mysql2`:

```javascript
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host:     process.env.DB_HOST,
  port:     parseInt(process.env.DB_PORT, 10),
  database: process.env.DB_NAME,
  user:     process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT, 10) || 20,
  timezone: '+00:00',
  charset:  'utf8mb4',
  supportBigNumbers: true,
  bigNumberStrings:  true,
});
```

---

## 4. Seed Data

The migration file includes all necessary seed data within a transaction. After running `001_initial_schema.sql`, the following reference data will be available:

| Table | Records | Description |
|-------|---------|-------------|
| `roles` | 5 | SUPER_ADMIN, ADMIN, CONSULTANT, STAFF, CLIENT |
| `permissions` | 34 | Granular capability tokens |
| `role_permissions` | 117 | Complete role → permission mappings |
| `service_categories` | 9 | Income Tax, GST, Accounting, etc. |
| `services` | 31 | ITR Filing, GST Registration, Company Registration, etc. |
| `document_types` | 10 | PAN, Aadhaar, Form 16, Bank Statement, etc. |
| `countries` | 2 | India, United Arab Emirates |
| `states` | 43 | 28 Indian states + 8 UTs + 7 UAE emirates |
| `cities` | 68 | Major cities across India and UAE |

### What is NOT seeded

- ❌ User accounts (create via API/admin panel)
- ❌ Passwords (never stored in seed files)
- ❌ Client records
- ❌ Applications, documents, payments
- ❌ Fake/test data of any kind

---

## 5. Verify the Installation

After running the migration, verify everything is in order:

```sql
-- Check table count (should be 29)
SELECT COUNT(*) AS table_count
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = 'ans_tax_consultancy';

-- Check seed data
SELECT 'roles' AS tbl, COUNT(*) AS cnt FROM roles
UNION ALL SELECT 'permissions', COUNT(*) FROM permissions
UNION ALL SELECT 'role_permissions', COUNT(*) FROM role_permissions
UNION ALL SELECT 'service_categories', COUNT(*) FROM service_categories
UNION ALL SELECT 'services', COUNT(*) FROM services
UNION ALL SELECT 'document_types', COUNT(*) FROM document_types
UNION ALL SELECT 'countries', COUNT(*) FROM countries
UNION ALL SELECT 'states', COUNT(*) FROM states
UNION ALL SELECT 'cities', COUNT(*) FROM cities;

-- Check foreign key integrity
SELECT
  TABLE_NAME,
  CONSTRAINT_NAME,
  REFERENCED_TABLE_NAME
FROM information_schema.KEY_COLUMN_USAGE
WHERE TABLE_SCHEMA = 'ans_tax_consultancy'
  AND REFERENCED_TABLE_NAME IS NOT NULL
ORDER BY TABLE_NAME;
```

---

## 6. Future Migrations

### Naming Convention

```
database/
├── 001_initial_schema.sql       ← You are here
├── 002_add_invoice_table.sql
├── 003_add_client_notes.sql
├── 004_add_fulltext_indexes.sql
└── ...
```

### Rules for New Migrations

1. **Sequential numbering:** Always increment the number prefix.
2. **Immutable once deployed:** Never modify a migration file after it has run in production.
3. **Additive changes:** Prefer `ALTER TABLE ADD COLUMN` over `DROP COLUMN`.
4. **Include rollback comments:** Document how to reverse the migration if needed.
5. **Test on staging first:** Always test against a copy of production data.
6. **Wrap DML in transactions:** Use `START TRANSACTION` / `COMMIT` for data changes.

### Migration Template

```sql
-- ================================================================
-- Migration: NNN_description.sql
-- Date:      YYYY-MM-DD
-- Author:    [name]
-- Description: [what this migration does]
-- ================================================================

-- Forward migration
ALTER TABLE `table_name` ADD COLUMN `new_column` VARCHAR(100) NULL DEFAULT NULL AFTER `existing_column`;

-- Seed / data migration (if any)
START TRANSACTION;
UPDATE `table_name` SET `new_column` = 'default_value' WHERE `condition`;
COMMIT;

-- Rollback (document only, do not auto-execute)
-- ALTER TABLE `table_name` DROP COLUMN `new_column`;
```

---

## 7. Backup & Restore

### Create a Backup

```bash
# Logical backup (recommended for most cases)
mysqldump --single-transaction --routines --triggers \
  -u root -p ans_tax_consultancy > backup_$(date +%Y%m%d_%H%M%S).sql

# Compressed backup
mysqldump --single-transaction -u root -p ans_tax_consultancy | gzip > backup_$(date +%Y%m%d).sql.gz
```

### Restore from Backup

```bash
mysql -u root -p ans_tax_consultancy < backup_20260824.sql
```

---

## 8. Database Files Reference

| File | Purpose |
|------|---------|
| [`database/001_initial_schema.sql`](001_initial_schema.sql) | Complete initial migration — 29 tables, indexes, FKs, and seed data |
| [`database/002_stored_procedures.sql`](002_stored_procedures.sql) | Complete stored procedures library — 55 procedures and 4 functions |
| [`database/DATABASE.md`](DATABASE.md) | Architecture reference — table purposes, RBAC, workflow, security, indexing, backup |
| [`database/ERD.md`](ERD.md) | Visual entity-relationship diagram (Mermaid format) |
| [`database/README.md`](README.md) | Setup and operational guide |

---

## 9. Troubleshooting

### "Access denied" when running migration

Ensure the MySQL user has `CREATE DATABASE`, `CREATE TABLE`, and `INSERT` privileges.

### "Cannot add foreign key constraint"

This usually means:
- The referenced table doesn't exist yet (check migration order — the SQL file handles this).
- Column types don't match exactly (both sides must be `BIGINT UNSIGNED`).
- Character set or collation mismatch.

Run this to debug:

```sql
SHOW ENGINE INNODB STATUS;
```

### "Table already exists"

The migration uses `CREATE TABLE` without `IF NOT EXISTS` to catch accidental re-runs. If you need to re-run from scratch:

```sql
DROP DATABASE ans_tax_consultancy;
-- Then re-run the migration
```

> **Warning:** This destroys all data. Only use on development/staging environments.
