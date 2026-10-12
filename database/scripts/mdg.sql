CREATE DATABASE IF NOT EXISTS alphaxine_mdg;
USE alphaxine_mdg;

-- ============================================================
-- Table: parts
-- ============================================================
CREATE TABLE IF NOT EXISTS parts (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    part_number VARCHAR(255) NOT NULL UNIQUE,
    part_name VARCHAR(255) NOT NULL,
    description LONGTEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_part_number (part_number),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: material_types
-- ============================================================
CREATE TABLE IF NOT EXISTS material_types (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    type_name VARCHAR(255) NOT NULL UNIQUE,
    description LONGTEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_type_name (type_name),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: material_groups
-- ============================================================
CREATE TABLE IF NOT EXISTS material_groups (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    group_name VARCHAR(255) NOT NULL UNIQUE,
    description LONGTEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_group_name (group_name),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: unit_of_measure
-- ============================================================
CREATE TABLE IF NOT EXISTS unit_of_measure (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    uom_code VARCHAR(50) NOT NULL UNIQUE,
    uom_name VARCHAR(255) NOT NULL,
    description LONGTEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_uom_code (uom_code),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: materials
-- ============================================================
CREATE TABLE IF NOT EXISTS materials (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    material_code VARCHAR(255) NOT NULL UNIQUE,
    material_name VARCHAR(255) NOT NULL,
    description LONGTEXT,
    material_type_id BIGINT,
    material_group_id BIGINT,
    unit_of_measure_id BIGINT,
    sap_material_id VARCHAR(50),
    last_sap_sync TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (material_type_id) REFERENCES material_types(id) ON DELETE SET NULL,
    FOREIGN KEY (material_group_id) REFERENCES material_groups(id) ON DELETE SET NULL,
    FOREIGN KEY (unit_of_measure_id) REFERENCES unit_of_measure(id) ON DELETE SET NULL,
    INDEX idx_material_code (material_code),
    INDEX idx_material_name (material_name),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: usages
-- ============================================================
CREATE TABLE IF NOT EXISTS usages (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    usage_code VARCHAR(255) NOT NULL UNIQUE,
    usage_name VARCHAR(255) NOT NULL,
    description LONGTEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_usage_code (usage_code),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: countries
-- ============================================================
CREATE TABLE IF NOT EXISTS countries (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    country_code VARCHAR(10) NOT NULL UNIQUE,
    country_name VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_country_code (country_code),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: currencies
-- ============================================================
CREATE TABLE IF NOT EXISTS currencies (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    currency_code VARCHAR(10) NOT NULL UNIQUE,
    currency_name VARCHAR(255) NOT NULL,
    symbol VARCHAR(10),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_currency_code (currency_code),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: vendor_types
-- ============================================================
CREATE TABLE IF NOT EXISTS vendor_types (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    type_name VARCHAR(255) NOT NULL UNIQUE,
    description LONGTEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_type_name (type_name),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: vendors
-- ============================================================
CREATE TABLE IF NOT EXISTS vendors (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    vendor_number VARCHAR(255) NOT NULL UNIQUE,
    vendor_name VARCHAR(255) NOT NULL,
    vendor_type_id BIGINT,
    country_id BIGINT,
    currency_id BIGINT,
    reason_for_change LONGTEXT,
    status VARCHAR(50) DEFAULT 'PENDING',
    submitted_by VARCHAR(100),
    sap_vendor_id VARCHAR(50),
    last_sap_sync TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (vendor_type_id) REFERENCES vendor_types(id) ON DELETE SET NULL,
    FOREIGN KEY (country_id) REFERENCES countries(id) ON DELETE SET NULL,
    FOREIGN KEY (currency_id) REFERENCES currencies(id) ON DELETE SET NULL,
    INDEX idx_vendor_number (vendor_number),
    INDEX idx_vendor_name (vendor_name),
    INDEX idx_status (status),
    INDEX idx_is_active (is_active),
    INDEX idx_vendor_submitted_by (submitted_by),
    INDEX idx_vendor_updated_at (updated_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: approved_vendors
-- ============================================================
CREATE TABLE IF NOT EXISTS approved_vendors (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    vendor_number VARCHAR(255) NOT NULL UNIQUE,
    vendor_name VARCHAR(255) NOT NULL,
    vendor_type_id BIGINT,
    country_id BIGINT,
    currency_id BIGINT,
    original_request_id BIGINT,
    approved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (vendor_type_id) REFERENCES vendor_types(id) ON DELETE SET NULL,
    FOREIGN KEY (country_id) REFERENCES countries(id) ON DELETE SET NULL,
    FOREIGN KEY (currency_id) REFERENCES currencies(id) ON DELETE SET NULL,
    FOREIGN KEY (original_request_id) REFERENCES vendors(id) ON DELETE SET NULL,
    INDEX idx_vendor_number (vendor_number),
    INDEX idx_vendor_name (vendor_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: bom_change_requests
-- ============================================================
CREATE TABLE IF NOT EXISTS bom_change_requests (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    request_id VARCHAR(255) NOT NULL UNIQUE,
    description LONGTEXT,
    type VARCHAR(100) NOT NULL,
    due_date VARCHAR(50),
    priority VARCHAR(50),
    reason LONGTEXT,
    part_id BIGINT,
    usage_id BIGINT,
    material_id BIGINT,
    change_explanation LONGTEXT,
    status VARCHAR(50) NOT NULL DEFAULT 'SUBMITTED',
    submitted_by VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (part_id) REFERENCES parts(id) ON DELETE SET NULL,
    FOREIGN KEY (usage_id) REFERENCES usages(id) ON DELETE SET NULL,
    FOREIGN KEY (material_id) REFERENCES materials(id) ON DELETE SET NULL,
    INDEX idx_request_id (request_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at),
    INDEX idx_bcr_submitted_by (submitted_by),
    INDEX idx_bcr_mat_stat (material_id, status),
    INDEX idx_bcr_part_id (part_id),
    INDEX idx_bcr_updated_at (updated_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: bom_components
-- ============================================================
CREATE TABLE IF NOT EXISTS bom_components (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    bom_change_request_id BIGINT NOT NULL,
    component_number VARCHAR(255),
    description LONGTEXT,
    quantity INT,
    unit_of_measure VARCHAR(50),
    FOREIGN KEY (bom_change_request_id) REFERENCES bom_change_requests(id) ON DELETE CASCADE,
    INDEX idx_bom_change_request_id (bom_change_request_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: material_change_requests
-- ============================================================
CREATE TABLE IF NOT EXISTS material_change_requests (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    request_id VARCHAR(255) NOT NULL UNIQUE,
    material_id BIGINT,
    material_number VARCHAR(255) NOT NULL,
    material_name VARCHAR(255) NOT NULL,
    material_type_id BIGINT,
    material_group_id BIGINT,
    unit_of_measure_id BIGINT,
    description LONGTEXT,
    reason_for_change LONGTEXT,
    status VARCHAR(50) NOT NULL DEFAULT 'SUBMITTED',
    submitted_by VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (material_id) REFERENCES materials(id) ON DELETE SET NULL,
    FOREIGN KEY (material_type_id) REFERENCES material_types(id) ON DELETE SET NULL,
    FOREIGN KEY (material_group_id) REFERENCES material_groups(id) ON DELETE SET NULL,
    FOREIGN KEY (unit_of_measure_id) REFERENCES unit_of_measure(id) ON DELETE SET NULL,
    INDEX idx_request_id (request_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at),
    INDEX idx_mcr_submitted_by (submitted_by),
    INDEX idx_mcr_material_id (material_id),
    INDEX idx_mcr_updated_at (updated_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: governance_rules
-- ============================================================
CREATE TABLE IF NOT EXISTS governance_rules (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    rule_id VARCHAR(50) NOT NULL UNIQUE,
    rule_name VARCHAR(255) NOT NULL,
    domain VARCHAR(100) NOT NULL,
    rule_type VARCHAR(100) NOT NULL,
    severity VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL,
    last_modified TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_rule_id (rule_id),
    INDEX idx_status (status),
    INDEX idx_domain (domain)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: governance_domains
-- ============================================================
CREATE TABLE IF NOT EXISTS governance_domains (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    domain_name VARCHAR(100) NOT NULL UNIQUE,
    description LONGTEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_domain_name (domain_name),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: governance_rule_types
-- ============================================================
CREATE TABLE IF NOT EXISTS governance_rule_types (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    type_name VARCHAR(100) NOT NULL UNIQUE,
    description LONGTEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_type_name (type_name),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: governance_severities
-- ============================================================
CREATE TABLE IF NOT EXISTS governance_severities (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    severity_name VARCHAR(50) NOT NULL UNIQUE,
    description LONGTEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_severity_name (severity_name),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: governance_statuses
-- ============================================================
CREATE TABLE IF NOT EXISTS governance_statuses (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    status_name VARCHAR(50) NOT NULL UNIQUE,
    description LONGTEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_status_name (status_name),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- ============================================================
-- Table: bom_upload_requests
-- ============================================================
CREATE TABLE IF NOT EXISTS bom_upload_requests (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    request_id VARCHAR(255) NOT NULL UNIQUE,
    description LONGTEXT,
    requested_by VARCHAR(255),
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    approval_notes LONGTEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_request_id (request_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: bom_file_uploads
-- ============================================================
CREATE TABLE IF NOT EXISTS bom_file_uploads (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    upload_request_id BIGINT NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_type VARCHAR(50),
    file_size BIGINT,
    redmine_file_id BIGINT,
    redmine_url LONGTEXT,
    uploaded_by VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    FOREIGN KEY (upload_request_id) REFERENCES bom_upload_requests(id) ON DELETE CASCADE,
    INDEX idx_upload_request_id (upload_request_id),
    INDEX idx_file_name (file_name),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: app_user
-- ============================================================
CREATE TABLE IF NOT EXISTS app_user (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL DEFAULT 'Admin@123',
    role VARCHAR(50) NOT NULL DEFAULT 'USER',
    must_change_password BOOLEAN DEFAULT TRUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO app_user (username, full_name, password_hash, role, must_change_password) 
VALUES ('SuperAdmin', 'System Administrator', 'Admin@123', 'SUPER_ADMIN', FALSE);

-- ============================================================
-- Table: user_page_permission
-- ============================================================
CREATE TABLE IF NOT EXISTS user_page_permission (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    page_name VARCHAR(100) NOT NULL,
    access_level VARCHAR(20) NOT NULL,
    FOREIGN KEY (user_id) REFERENCES app_user(id),
    UNIQUE KEY uk_user_page (user_id, page_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: audit_trails
-- ============================================================
CREATE TABLE IF NOT EXISTS audit_trails (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    request_id VARCHAR(255) NOT NULL,
    request_type VARCHAR(50) NOT NULL,
    current_stage VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_request_id (request_id),
    INDEX idx_request_type (request_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: audit_trail_deltas
-- ============================================================
CREATE TABLE IF NOT EXISTS audit_trail_deltas (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    audit_trail_id BIGINT NOT NULL,
    field_name VARCHAR(255) NOT NULL,
    before_value LONGTEXT,
    after_value LONGTEXT,
    impact VARCHAR(255),
    FOREIGN KEY (audit_trail_id) REFERENCES audit_trails(id) ON DELETE CASCADE,
    INDEX idx_audit_trail_id (audit_trail_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: audit_trail_comments
-- ============================================================
CREATE TABLE IF NOT EXISTS audit_trail_comments (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    audit_trail_id BIGINT NOT NULL,
    comment_text LONGTEXT NOT NULL,
    author_name VARCHAR(100) NOT NULL,
    author_initials VARCHAR(10),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    FOREIGN KEY (audit_trail_id) REFERENCES audit_trails(id) ON DELETE CASCADE,
    INDEX idx_audit_trail_id (audit_trail_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: erp_sync_log
-- ============================================================
CREATE TABLE IF NOT EXISTS erp_sync_log (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    entity_type VARCHAR(50) NOT NULL,
    entity_id BIGINT NOT NULL,
    sync_direction VARCHAR(20) NOT NULL,
    status VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_erp_status (status),
    INDEX idx_erp_entity_status_dir (entity_type, status, sync_direction),
    INDEX idx_erp_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
