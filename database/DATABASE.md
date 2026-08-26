# ANS Tax Consultancy — Database Architecture

> Comprehensive technical reference for the `ans_tax_consultancy` MySQL database.

---

## 1. Architecture Overview

```
┌──────────────────┐     ┌──────────────────┐
│  ans-tax-website │     │  ans-tax-admin   │
│  (Public + Portal│     │  (Internal Admin) │
└────────┬─────────┘     └────────┬─────────┘
         │    HTTPS / REST         │
         └───────────┬─────────────┘
                     ▼
           ┌──────────────────┐
           │  ans-tax-backend │
           │  (Node.js/Express│
           │   REST API)      │
           └────────┬─────────┘
                    │  mysql2 / knex / prisma
                    ▼
           ┌──────────────────┐
           │    MySQL 8+      │
           │  ans_tax_         │
           │  consultancy     │
           └──────────────────┘
```

**Only the backend API connects to MySQL.** Neither frontend application may establish a direct database connection.

### Engine & Encoding

| Property   | Value                        |
|------------|------------------------------|
| Engine     | InnoDB (every table)         |
| Charset    | `utf8mb4`                    |
| Collation  | `utf8mb4_0900_ai_ci`         |
| Timestamps | UTC (`TIMESTAMP` columns)    |
| SQL Mode   | `STRICT_TRANS_TABLES` + safe defaults |

### ID Strategy

- **Internal:** `BIGINT UNSIGNED AUTO_INCREMENT` on every table.
- **External:** `CHAR(36) UUID` (`public_id`) on user-facing entities (users, clients, applications, documents, leads, appointments, payments). The backend generates UUID v4 values and never exposes internal auto-increment IDs through the REST API.

---

## 2. Table Purpose & Responsibilities

### 2.1 Location Tables

| Table       | Purpose |
|-------------|---------|
| `countries` | ISO-coded country reference (India, UAE seeded) |
| `states`    | States/UTs/Emirates linked to a country |
| `cities`    | Cities linked to a state |

### 2.2 Users & RBAC

| Table              | Purpose |
|--------------------|---------|
| `users`            | All human accounts — admins, consultants, staff, and clients |
| `roles`            | Named role definitions (SUPER_ADMIN → CLIENT) |
| `permissions`      | Granular capability tokens (34 defined) |
| `user_roles`       | Many-to-many assignment of roles to users |
| `role_permissions` | Many-to-many mapping of permissions to roles |

### 2.3 Client Management

| Table              | Purpose |
|--------------------|---------|
| `clients`          | Registered client profile (INDIVIDUAL or BUSINESS), linked 1:1 with a `users` record |
| `client_addresses` | Multiple typed addresses per client (residential, business, billing, etc.) |

### 2.4 Service Catalogue

| Table                | Purpose |
|----------------------|---------|
| `service_categories` | Top-level groupings (Income Tax, GST, Accounting, etc. — 9 seeded) |
| `services`           | Individual services within categories (31 seeded) |

### 2.5 Application Workflow

| Table                        | Purpose |
|------------------------------|---------|
| `applications`               | A client's request for a specific service, with 13 lifecycle statuses |
| `application_status_history` | Immutable audit trail of every status transition |
| `application_assignments`    | Historical record of consultant assignments (never overwritten) |

### 2.6 Document Management

| Table            | Purpose |
|------------------|---------|
| `document_types` | Categorisation codes (PAN, Aadhaar, Form 16, etc. — 10 seeded) |
| `documents`      | **Metadata only.** File bytes reside in external object storage (S3/GCS/Azure). The database stores the `storage_provider`, `storage_object_key`, MIME type, size, and SHA-256 checksum. The backend generates pre-signed URLs at runtime. |

### 2.7 CRM & Leads

| Table   | Purpose |
|---------|---------|
| `leads` | Website and referral enquiries, tracked through a NEW → CONVERTED pipeline with optional conversion to a `clients` record |

### 2.8 Scheduling

| Table          | Purpose |
|----------------|---------|
| `appointments` | In-person, phone, or video consultations between clients and consultants |

### 2.9 Payments

| Table      | Purpose |
|------------|---------|
| `payments` | Payment records linked to applications. Stores gateway references and statuses only — **never** card numbers, CVV, OTP, or bank credentials |

### 2.10 Messaging

| Table                       | Purpose |
|-----------------------------|---------|
| `conversations`             | Threaded conversation containers linked to a client and optionally an application |
| `conversation_participants` | Junction table tracking which users are part of each conversation |
| `messages`                  | Individual messages within conversations, with optional document attachment |

### 2.11 Content Management

| Table              | Purpose |
|--------------------|---------|
| `faqs`             | Frequently asked questions, optionally scoped to a specific service |
| `blog_categories`  | Blog category taxonomy |
| `blog_posts`       | Blog articles with SEO metadata, authorship, and DRAFT/PUBLISHED/ARCHIVED workflow |

### 2.12 Platform Infrastructure

| Table             | Purpose |
|-------------------|---------|
| `notifications`   | In-app, email, SMS, and WhatsApp notification records per user |
| `audit_logs`      | Immutable event log tracking LOGIN, CREATE, UPDATE, STATUS_CHANGE, DOCUMENT_VERIFY, and other important actions with JSON snapshots of old/new values |
| `system_settings` | Key-value configuration store for runtime settings. **Never stores secrets.** |

---

## 3. RBAC Architecture

### Roles

| Role          | Intended User           | Permission Count |
|---------------|-------------------------|------------------|
| `SUPER_ADMIN` | Platform owner          | 34 (all)         |
| `ADMIN`       | Operations manager      | 34 (all)         |
| `CONSULTANT`  | Tax/audit professional  | 19               |
| `STAFF`       | Back-office coordinator | 15               |
| `CLIENT`      | Registered client       | 12               |

### Permission Hierarchy

```
SUPER_ADMIN ⊇ ADMIN ⊇ CONSULTANT ⊇ STAFF ⊇ CLIENT
```

SUPER_ADMIN and ADMIN are distinguished by business policy in the backend (e.g., SUPER_ADMIN can manage other admins), not by schema-level permission differences.

### Authorization Flow

```
Request → Backend Middleware → Load user roles → Aggregate permissions → Check required permission → Allow / Deny
```

The backend should:
1. Look up `user_roles` for the authenticated user.
2. Aggregate `role_permissions` for all assigned roles.
3. Check whether the required permission exists in the aggregated set.
4. Optionally apply row-level ownership checks (e.g., a CLIENT can only view their own applications).

---

## 4. Application Workflow

```
DRAFT → SUBMITTED → DOCUMENTS_PENDING → DOCUMENTS_RECEIVED
     → UNDER_REVIEW → ASSIGNED → IN_PROGRESS
     → PAYMENT_PENDING → FILED → COMPLETED

Side paths:
  Any status → ON_HOLD → resume to previous status
  Any status → CANCELLED
  Any status → REJECTED
```

Every transition is recorded in `application_status_history` with the previous status, new status, the user who made the change, and an optional reason.

Consultant assignments are tracked independently in `application_assignments` so that reassignment history is preserved — old records are never deleted, only marked as `COMPLETED` or `REMOVED`.

---

## 5. Document Storage Architecture

```
Client/Consultant                 Backend API                Object Storage
      │                               │                          │
      │  Upload multipart form  ──►   │                          │
      │                               │  PUT object   ──────►    │
      │                               │  ◄──────  object key     │
      │                               │                          │
      │                               │  INSERT metadata         │
      │                               │  into documents table    │
      │                               │                          │
      │  ◄── upload confirmation      │                          │
      │                               │                          │
      │  Request download      ──►    │                          │
      │                               │  Generate pre-signed URL │
      │  ◄── signed URL (expires)     │                          │
      │                               │                          │
      │  GET signed URL ─────────────────────────────────────►   │
      │  ◄───────────────────────────────────── file bytes       │
```

**Key rules:**
- MySQL stores only metadata (`storage_provider`, `storage_object_key`, `mime_type`, `file_size`, `checksum`).
- Actual files reside in S3, GCS, Azure Blob, or another object store.
- The backend generates time-limited pre-signed URLs for secure downloads.
- Documents support versioning (`version` column) and soft deletion (`deleted_at`).
- SHA-256 checksums enable integrity verification.

---

## 6. Payment Architecture

- All monetary values use `DECIMAL(14,2)` — never `FLOAT` or `DOUBLE`.
- Currencies are stored as ISO 4217 3-letter codes (`CHAR(3)`).
- The database stores only the **payment gateway reference** and **transaction ID** — never card numbers, CVV, OTP, or bank credentials.
- Payment status lifecycle: `CREATED → PENDING → SUCCESS / FAILED / REFUNDED / CANCELLED`.
- Each payment is linked to exactly one application and one client.

---

## 7. Audit Logging

The `audit_logs` table is an **append-only** event journal. Records are never updated or deleted.

### Tracked Actions

| Action             | Entity Type   | Description |
|--------------------|---------------|-------------|
| `LOGIN`            | `USER`        | Successful user authentication |
| `LOGOUT`           | `USER`        | User session termination |
| `CREATE_CLIENT`    | `CLIENT`      | New client record created |
| `UPDATE_CLIENT`    | `CLIENT`      | Client profile modified |
| `CREATE_APPLICATION` | `APPLICATION` | New service application submitted |
| `UPDATE_APPLICATION` | `APPLICATION` | Application details modified |
| `STATUS_CHANGE`    | `APPLICATION` | Application status transition |
| `DOCUMENT_UPLOAD`  | `DOCUMENT`    | New document uploaded |
| `DOCUMENT_VERIFY`  | `DOCUMENT`    | Document marked as verified |
| `DOCUMENT_REJECT`  | `DOCUMENT`    | Document rejected |
| `PAYMENT_UPDATE`   | `PAYMENT`     | Payment status or amount changed |
| `ROLE_CHANGE`      | `USER`        | User role assigned or removed |
| `USER_UPDATE`      | `USER`        | User account details modified |

### What is NEVER stored in audit logs

- Passwords or password hashes
- Authentication tokens or refresh tokens
- OTPs, API keys, or secrets
- Full credit card or bank account numbers

### JSON Snapshots

`old_values` and `new_values` columns use MySQL's native `JSON` type to store before/after snapshots of changed fields. The backend should selectively include only non-sensitive fields.

---

## 8. Security Considerations

### Data Protection

| Rule | Implementation |
|------|----------------|
| No plaintext passwords | `users.password_hash` stores bcrypt/argon2 hashes only |
| No card/CVV/OTP storage | `payments` stores gateway references only |
| No API keys in DB | Secrets live in environment variables / secret managers |
| No files in MySQL | `documents` stores metadata; files in object storage |
| Soft deletion | Users, clients, and documents use `deleted_at` for recoverability |
| No cascading deletes on business data | All business-table FKs use `ON DELETE RESTRICT` |

### Access Control

- The backend enforces RBAC using `user_roles` + `role_permissions`.
- Row-level security (e.g., "clients can only see their own data") is enforced in backend middleware, not in the database.
- `public_id` (UUID) is used in all API responses and URLs instead of internal auto-increment IDs.

---

## 9. Indexing Strategy

Indexes are placed based on expected query patterns:

| Index Target | Query Pattern |
|-------------|---------------|
| `users.email` | Login, duplicate check |
| `users.phone` | Phone-based lookup |
| `users.status` | Active user filtering |
| `clients.user_id` | User → client resolution |
| `clients.email/phone` | Client search |
| `services.slug` | URL-based service lookup |
| `services.category_id` | Category → services listing |
| `applications.application_number` | Application lookup by ref |
| `applications.client_id` | Client's applications |
| `applications.service_id` | Service-based filtering |
| `applications.status` | Dashboard status filtering |
| `applications.assigned_consultant_id` | Consultant workload |
| `documents.client_id` | Client's documents |
| `documents.application_id` | Application's documents |
| `documents.status` | Verification queue |
| `leads.status` | Lead pipeline |
| `appointments.scheduled_start` | Calendar queries |
| `payments.payment_reference` | Payment lookup |
| `notifications.user_id + read_at` | Unread notification badge |
| `messages.conversation_id` | Conversation thread |
| `blog_posts.slug` | URL-based post lookup |
| `blog_posts.status` | Published posts listing |
| `audit_logs.entity_type + entity_id` | Entity history lookup |
| `audit_logs.created_at` | Time-range audit queries |

Composite indexes are used where query patterns naturally combine columns (e.g., `audit_logs.entity_type + entity_id`).

---

## 10. Backup Strategy

### Recommended Approach

| Method | Frequency | Purpose |
|--------|-----------|---------|
| `mysqldump --single-transaction` | Daily | Logical backup for point-in-time recovery |
| Binary log replication | Continuous | Real-time replication to standby |
| Managed DB snapshots (RDS/Cloud SQL) | Daily | Infrastructure-level backup |
| Object storage versioning | Continuous | Document file protection (separate from MySQL) |

### Retention Policy

- Daily backups: retain 30 days
- Weekly backups: retain 90 days
- Monthly backups: retain 1 year
- Audit logs: retain indefinitely (compliance requirement)

### Recovery Testing

- Test restore from backup monthly.
- Validate referential integrity after restore (`FOREIGN_KEY_CHECKS`).
- Verify row counts against monitoring baselines.

---

## 11. Migration Strategy

### File Naming Convention

```
database/
├── 001_initial_schema.sql
├── 002_add_invoice_table.sql
├── 003_add_client_notes.sql
└── ...
```

### Rules

1. Migrations are **numbered sequentially** and **never modified** after deployment.
2. Each migration runs exactly once (track execution in a migrations log table or via a tool like `knex`, `prisma migrate`, or `flyway`).
3. New migrations must be **additive** — never drop columns or tables with production data.
4. Schema changes that require data transformation should include both the DDL and DML in the same migration file.
5. Always test migrations against a copy of production data before deploying.

---

## 12. Scaling Considerations

| Concern | Strategy |
|---------|----------|
| Read-heavy queries | Read replicas for dashboard/report queries |
| Large audit_logs table | Table partitioning by `created_at` (monthly) |
| Document metadata growth | Archive old `EXPIRED` documents to cold storage |
| Full-text search | Consider Elasticsearch for blog/FAQ search rather than MySQL `FULLTEXT` |
| Connection pooling | Use `mysql2` connection pool in Node.js (10-25 connections typical) |

---

## 13. Stored Procedures & Functions API

The database includes a complete procedural API in `002_stored_procedures.sql` containing **55 Stored Procedures** and **4 Stored Functions**.

### 13.1 Utility Functions

| Function | Return Type | Description |
|----------|-------------|-------------|
| `fn_generate_uuid()` | `CHAR(36)` | Generates a UUID v4 string |
| `fn_generate_application_number()` | `VARCHAR(30)` | Generates sequential `ANS-YYYYMM-NNNNN` |
| `fn_generate_payment_reference()` | `VARCHAR(30)` | Generates sequential `PAY-YYYYMM-NNNNN` |
| `fn_user_has_permission(p_user_id, p_perm_name)` | `TINYINT(1)` | Checks if a user has a specific permission |

### 13.2 Procedures by Domain

| Domain | Procedures | Key Features |
|--------|------------|--------------|
| **Users** | `sp_user_create`, `sp_user_update`, `sp_user_soft_delete`, `sp_user_get_by_email`, `sp_user_get_by_public_id`, `sp_user_update_last_login`, `sp_user_verify_email`, `sp_user_verify_phone`, `sp_user_change_password`, `sp_user_list` | UUID generation, paginated search, soft delete |
| **RBAC** | `sp_role_assign`, `sp_role_remove`, `sp_user_get_roles`, `sp_user_get_permissions` | Role assignment & aggregate permission lookups |
| **Clients** | `sp_client_create`, `sp_client_update`, `sp_client_soft_delete`, `sp_client_get_by_public_id`, `sp_client_list`, `sp_client_address_add`, `sp_client_address_update`, `sp_client_addresses_get` | Profile management & multi-type addresses |
| **Services** | `sp_service_category_create`, `sp_service_category_update`, `sp_service_categories_list`, `sp_service_create`, `sp_service_update`, `sp_services_list_by_category`, `sp_service_get_by_slug` | Category & service catalog management |
| **Applications** | `sp_application_create`, `sp_application_update_status`, `sp_application_update_amounts`, `sp_application_assign_consultant`, `sp_application_get_by_public_id`, `sp_application_list`, `sp_application_get_status_history`, `sp_application_get_assignments` | Full transactional status transitions & assignment history |
| **Documents** | `sp_document_register`, `sp_document_update_status`, `sp_document_soft_delete`, `sp_documents_list_by_client`, `sp_documents_list_by_application` | Metadata management for object storage references |
| **Leads** | `sp_lead_create`, `sp_lead_update_status`, `sp_lead_convert_to_client`, `sp_lead_list` | Pipeline tracking & lead-to-client conversion |
| **Appointments** | `sp_appointment_create`, `sp_appointment_update_status`, `sp_appointments_list` | Consultation scheduling & calendar filtering |
| **Payments** | `sp_payment_create`, `sp_payment_update_status`, `sp_payments_list_by_client` | Transaction tracking & gateway callback handling |
| **Messaging** | `sp_conversation_create`, `sp_conversation_add_participant`, `sp_message_send`, `sp_conversation_get_messages`, `sp_conversations_list_by_client` | Threaded messaging with optional document attachment |
| **Notifications** | `sp_notification_create`, `sp_notification_mark_read`, `sp_notification_mark_all_read`, `sp_notifications_get_unread` | Multi-channel user notification center |
| **CMS** | `sp_faq_create`, `sp_faq_update`, `sp_faqs_list`, `sp_blog_post_create`, `sp_blog_post_publish`, `sp_blog_post_archive`, `sp_blog_posts_list` | FAQs and blog content management |
| **Audit** | `sp_audit_log`, `sp_audit_logs_by_entity`, `sp_audit_logs_by_user` | Immutable audit journal recording |
| **Settings** | `sp_setting_get`, `sp_setting_set`, `sp_settings_list_public` | Runtime configuration management |
| **Dashboard & Reports** | `sp_dashboard_overview`, `sp_report_applications_by_status`, `sp_report_revenue_by_month`, `sp_report_services_ranking`, `sp_report_consultant_workload` | Executive KPIs and operational analytics |
| **Locations** | `sp_countries_list`, `sp_states_by_country`, `sp_cities_by_state`, `sp_document_types_list` | Geographical reference queries |

