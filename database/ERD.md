# ANS Tax Consultancy — Entity Relationship Diagram

> Mermaid ER diagram of the `ans_tax_consultancy` database (29 tables).

---

```mermaid
erDiagram

    %% ════════════════════════════════════════
    %% LOCATION
    %% ════════════════════════════════════════

    countries {
        BIGINT_UNSIGNED id PK
        VARCHAR name
        CHAR iso_code_2 UK
        CHAR iso_code_3 UK
        VARCHAR phone_code
        CHAR currency
        TINYINT is_active
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    states {
        BIGINT_UNSIGNED id PK
        BIGINT_UNSIGNED country_id FK
        VARCHAR name
        VARCHAR code
        TINYINT is_active
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    cities {
        BIGINT_UNSIGNED id PK
        BIGINT_UNSIGNED state_id FK
        VARCHAR name
        TINYINT is_active
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    countries ||--o{ states : "has"
    states ||--o{ cities : "has"

    %% ════════════════════════════════════════
    %% USERS & RBAC
    %% ════════════════════════════════════════

    users {
        BIGINT_UNSIGNED id PK
        CHAR public_id UK
        VARCHAR first_name
        VARCHAR last_name
        VARCHAR email UK
        VARCHAR phone
        VARCHAR password_hash
        ENUM status
        TIMESTAMP email_verified_at
        TIMESTAMP phone_verified_at
        TIMESTAMP last_login_at
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
    }

    roles {
        BIGINT_UNSIGNED id PK
        VARCHAR name UK
        VARCHAR description
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    permissions {
        BIGINT_UNSIGNED id PK
        VARCHAR name UK
        VARCHAR description
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    user_roles {
        BIGINT_UNSIGNED id PK
        BIGINT_UNSIGNED user_id FK
        BIGINT_UNSIGNED role_id FK
        BIGINT_UNSIGNED assigned_by FK
        TIMESTAMP created_at
    }

    role_permissions {
        BIGINT_UNSIGNED id PK
        BIGINT_UNSIGNED role_id FK
        BIGINT_UNSIGNED permission_id FK
        TIMESTAMP created_at
    }

    users ||--o{ user_roles : "assigned"
    roles ||--o{ user_roles : "assigned to"
    roles ||--o{ role_permissions : "grants"
    permissions ||--o{ role_permissions : "granted by"

    %% ════════════════════════════════════════
    %% CLIENTS
    %% ════════════════════════════════════════

    clients {
        BIGINT_UNSIGNED id PK
        CHAR public_id UK
        BIGINT_UNSIGNED user_id FK
        ENUM client_type
        VARCHAR legal_name
        VARCHAR display_name
        VARCHAR email
        VARCHAR phone
        VARCHAR alternate_phone
        VARCHAR business_type
        VARCHAR gstin
        VARCHAR pan_reference
        ENUM status
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
    }

    client_addresses {
        BIGINT_UNSIGNED id PK
        BIGINT_UNSIGNED client_id FK
        ENUM address_type
        VARCHAR address_line_1
        VARCHAR address_line_2
        VARCHAR city
        VARCHAR state
        VARCHAR country
        VARCHAR postal_code
        TINYINT is_primary
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    users ||--o{ clients : "registered as"
    clients ||--o{ client_addresses : "has"

    %% ════════════════════════════════════════
    %% SERVICES
    %% ════════════════════════════════════════

    service_categories {
        BIGINT_UNSIGNED id PK
        VARCHAR name
        VARCHAR slug UK
        TEXT description
        VARCHAR icon
        INT display_order
        TINYINT is_active
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    services {
        BIGINT_UNSIGNED id PK
        BIGINT_UNSIGNED category_id FK
        VARCHAR name
        VARCHAR slug UK
        VARCHAR short_description
        TEXT description
        TEXT eligibility
        TEXT documents_required_description
        VARCHAR processing_time
        DECIMAL base_price
        CHAR currency
        TINYINT is_active
        INT display_order
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    service_categories ||--o{ services : "contains"

    %% ════════════════════════════════════════
    %% APPLICATIONS
    %% ════════════════════════════════════════

    applications {
        BIGINT_UNSIGNED id PK
        CHAR public_id UK
        VARCHAR application_number UK
        BIGINT_UNSIGNED client_id FK
        BIGINT_UNSIGNED service_id FK
        BIGINT_UNSIGNED assigned_consultant_id FK
        VARCHAR title
        TEXT description
        ENUM status
        ENUM priority
        DECIMAL quoted_amount
        DECIMAL final_amount
        CHAR currency
        TIMESTAMP submitted_at
        TIMESTAMP started_at
        TIMESTAMP completed_at
        TIMESTAMP cancelled_at
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    application_status_history {
        BIGINT_UNSIGNED id PK
        BIGINT_UNSIGNED application_id FK
        VARCHAR old_status
        VARCHAR new_status
        BIGINT_UNSIGNED changed_by FK
        TEXT reason
        TIMESTAMP created_at
    }

    application_assignments {
        BIGINT_UNSIGNED id PK
        BIGINT_UNSIGNED application_id FK
        BIGINT_UNSIGNED consultant_id FK
        BIGINT_UNSIGNED assigned_by FK
        TIMESTAMP assigned_at
        TIMESTAMP unassigned_at
        ENUM status
        TEXT notes
        TIMESTAMP created_at
    }

    clients ||--o{ applications : "submits"
    services ||--o{ applications : "requested via"
    users ||--o{ applications : "assigned to"
    applications ||--o{ application_status_history : "tracks"
    applications ||--o{ application_assignments : "assigned via"
    users ||--o{ application_assignments : "assigned as"

    %% ════════════════════════════════════════
    %% DOCUMENTS
    %% ════════════════════════════════════════

    document_types {
        BIGINT_UNSIGNED id PK
        VARCHAR name
        VARCHAR code UK
        VARCHAR description
        TINYINT is_required
        TINYINT is_active
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    documents {
        BIGINT_UNSIGNED id PK
        CHAR public_id UK
        BIGINT_UNSIGNED client_id FK
        BIGINT_UNSIGNED application_id FK
        BIGINT_UNSIGNED document_type_id FK
        VARCHAR original_file_name
        VARCHAR storage_provider
        VARCHAR storage_object_key
        VARCHAR mime_type
        BIGINT file_size
        VARCHAR checksum
        INT version
        BIGINT_UNSIGNED uploaded_by FK
        ENUM status
        TIMESTAMP uploaded_at
        TIMESTAMP expires_at
        TIMESTAMP created_at
        TIMESTAMP updated_at
        TIMESTAMP deleted_at
    }

    clients ||--o{ documents : "owns"
    applications ||--o{ documents : "attached to"
    document_types ||--o{ documents : "categorised as"
    users ||--o{ documents : "uploaded by"

    %% ════════════════════════════════════════
    %% LEADS
    %% ════════════════════════════════════════

    leads {
        BIGINT_UNSIGNED id PK
        CHAR public_id UK
        VARCHAR name
        VARCHAR email
        VARCHAR phone
        BIGINT_UNSIGNED service_id FK
        VARCHAR business_type
        VARCHAR city
        TEXT message
        VARCHAR source
        ENUM status
        BIGINT_UNSIGNED assigned_to FK
        BIGINT_UNSIGNED converted_client_id FK
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    services ||--o{ leads : "interested in"
    users ||--o{ leads : "follows up"
    clients ||--o{ leads : "converted to"

    %% ════════════════════════════════════════
    %% APPOINTMENTS
    %% ════════════════════════════════════════

    appointments {
        BIGINT_UNSIGNED id PK
        CHAR public_id UK
        BIGINT_UNSIGNED client_id FK
        BIGINT_UNSIGNED consultant_id FK
        BIGINT_UNSIGNED application_id FK
        ENUM appointment_type
        TIMESTAMP scheduled_start
        TIMESTAMP scheduled_end
        ENUM status
        VARCHAR meeting_url
        TEXT notes
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    clients ||--o{ appointments : "books"
    users ||--o{ appointments : "attends"
    applications ||--o{ appointments : "related to"

    %% ════════════════════════════════════════
    %% PAYMENTS
    %% ════════════════════════════════════════

    payments {
        BIGINT_UNSIGNED id PK
        CHAR public_id UK
        BIGINT_UNSIGNED client_id FK
        BIGINT_UNSIGNED application_id FK
        VARCHAR payment_reference UK
        DECIMAL amount
        CHAR currency
        VARCHAR payment_gateway
        VARCHAR gateway_transaction_id
        VARCHAR payment_method
        ENUM status
        TIMESTAMP paid_at
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    clients ||--o{ payments : "pays"
    applications ||--o{ payments : "paid for"

    %% ════════════════════════════════════════
    %% NOTIFICATIONS
    %% ════════════════════════════════════════

    notifications {
        BIGINT_UNSIGNED id PK
        BIGINT_UNSIGNED user_id FK
        ENUM type
        VARCHAR title
        TEXT message
        JSON data_json
        TIMESTAMP read_at
        TIMESTAMP created_at
    }

    users ||--o{ notifications : "receives"

    %% ════════════════════════════════════════
    %% MESSAGING
    %% ════════════════════════════════════════

    conversations {
        BIGINT_UNSIGNED id PK
        BIGINT_UNSIGNED client_id FK
        BIGINT_UNSIGNED application_id FK
        ENUM status
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    conversation_participants {
        BIGINT_UNSIGNED conversation_id PK
        BIGINT_UNSIGNED user_id PK
        TIMESTAMP joined_at
    }

    messages {
        BIGINT_UNSIGNED id PK
        BIGINT_UNSIGNED conversation_id FK
        BIGINT_UNSIGNED sender_id FK
        TEXT message
        BIGINT_UNSIGNED document_id FK
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    clients ||--o{ conversations : "participates in"
    applications ||--o{ conversations : "discussed in"
    conversations ||--o{ conversation_participants : "includes"
    users ||--o{ conversation_participants : "joined"
    conversations ||--o{ messages : "contains"
    users ||--o{ messages : "sends"
    documents ||--o{ messages : "attached to"

    %% ════════════════════════════════════════
    %% CMS
    %% ════════════════════════════════════════

    faqs {
        BIGINT_UNSIGNED id PK
        BIGINT_UNSIGNED service_id FK
        TEXT question
        TEXT answer
        INT display_order
        TINYINT is_active
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    blog_categories {
        BIGINT_UNSIGNED id PK
        VARCHAR name
        VARCHAR slug UK
        TEXT description
        TINYINT is_active
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    blog_posts {
        BIGINT_UNSIGNED id PK
        BIGINT_UNSIGNED category_id FK
        BIGINT_UNSIGNED author_id FK
        VARCHAR title
        VARCHAR slug UK
        TEXT excerpt
        LONGTEXT content
        VARCHAR featured_image
        ENUM status
        TIMESTAMP published_at
        VARCHAR meta_title
        VARCHAR meta_description
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    services ||--o{ faqs : "has"
    blog_categories ||--o{ blog_posts : "contains"
    users ||--o{ blog_posts : "authored by"

    %% ════════════════════════════════════════
    %% AUDIT & SETTINGS
    %% ════════════════════════════════════════

    audit_logs {
        BIGINT_UNSIGNED id PK
        BIGINT_UNSIGNED user_id FK
        VARCHAR action
        VARCHAR entity_type
        BIGINT_UNSIGNED entity_id
        JSON old_values
        JSON new_values
        VARCHAR ip_address
        VARCHAR user_agent
        TIMESTAMP created_at
    }

    system_settings {
        BIGINT_UNSIGNED id PK
        VARCHAR setting_key UK
        TEXT setting_value
        ENUM setting_type
        VARCHAR description
        TINYINT is_public
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    users ||--o{ audit_logs : "performed by"
```

---

## Relationship Summary

| From | To | Cardinality | Description |
|------|----|-------------|-------------|
| `countries` | `states` | 1:N | Country contains states/emirates |
| `states` | `cities` | 1:N | State contains cities |
| `users` | `user_roles` | 1:N | User has role assignments |
| `roles` | `user_roles` | 1:N | Role assigned to users |
| `roles` | `role_permissions` | 1:N | Role grants permissions |
| `permissions` | `role_permissions` | 1:N | Permission granted by roles |
| `users` | `clients` | 1:N | User registered as client |
| `clients` | `client_addresses` | 1:N | Client has addresses |
| `service_categories` | `services` | 1:N | Category contains services |
| `clients` | `applications` | 1:N | Client submits applications |
| `services` | `applications` | 1:N | Service requested via application |
| `users` | `applications` | 1:N | Consultant assigned to application |
| `applications` | `application_status_history` | 1:N | Status changes tracked |
| `applications` | `application_assignments` | 1:N | Consultant assignments tracked |
| `clients` | `documents` | 1:N | Client owns documents |
| `applications` | `documents` | 1:N | Documents attached to application |
| `document_types` | `documents` | 1:N | Document categorised by type |
| `users` | `documents` | 1:N | Document uploaded by user |
| `services` | `leads` | 1:N | Lead interested in service |
| `clients` | `appointments` | 1:N | Client books appointments |
| `users` | `appointments` | 1:N | Consultant attends appointment |
| `applications` | `appointments` | 1:N | Appointment related to application |
| `clients` | `payments` | 1:N | Client makes payments |
| `applications` | `payments` | 1:N | Payment for application |
| `users` | `notifications` | 1:N | User receives notifications |
| `clients` | `conversations` | 1:N | Client in conversations |
| `conversations` | `conversation_participants` | 1:N | Participants in conversation |
| `conversations` | `messages` | 1:N | Messages in conversation |
| `users` | `messages` | 1:N | User sends messages |
| `services` | `faqs` | 1:N | Service has FAQs |
| `blog_categories` | `blog_posts` | 1:N | Category contains posts |
| `users` | `blog_posts` | 1:N | User authors posts |
| `users` | `audit_logs` | 1:N | User's actions logged |
