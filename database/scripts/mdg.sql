-- Initial Database Setup for AlphaXine
-- This file will be executed automatically by Docker on container startup

/*CREATE DATABASE IF NOT EXISTS alphaxine_mdg;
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
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (vendor_type_id) REFERENCES vendor_types(id) ON DELETE SET NULL,
    FOREIGN KEY (country_id) REFERENCES countries(id) ON DELETE SET NULL,
    FOREIGN KEY (currency_id) REFERENCES currencies(id) ON DELETE SET NULL,
    INDEX idx_vendor_number (vendor_number),
    INDEX idx_vendor_name (vendor_name),
    INDEX idx_status (status),
    INDEX idx_is_active (is_active)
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
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (part_id) REFERENCES parts(id) ON DELETE SET NULL,
    FOREIGN KEY (usage_id) REFERENCES usages(id) ON DELETE SET NULL,
    FOREIGN KEY (material_id) REFERENCES materials(id) ON DELETE SET NULL,
    INDEX idx_request_id (request_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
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
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (material_id) REFERENCES materials(id) ON DELETE SET NULL,
    FOREIGN KEY (material_type_id) REFERENCES material_types(id) ON DELETE SET NULL,
    FOREIGN KEY (material_group_id) REFERENCES material_groups(id) ON DELETE SET NULL,
    FOREIGN KEY (unit_of_measure_id) REFERENCES unit_of_measure(id) ON DELETE SET NULL,
    INDEX idx_request_id (request_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;*/



--new 

-- SQL Server 2022 Schema for AlphaXine MDG

USE alphaxine_mdg;
GO

-- =====================================================
-- Document Upload and Parse Tables (from CR-UPL-05, CR-UPL-06)
-- =====================================================

-- Document uploads tracking
CREATE TABLE mdg_document_uploads (
    document_id UNIQUEIDENTIFIER DEFAULT NEWID() PRIMARY KEY,
    original_filename NVARCHAR(255) NOT NULL,
    stored_filename NVARCHAR(255) NOT NULL,
    file_size BIGINT NOT NULL,
    mime_type NVARCHAR(100) NOT NULL,
    domain NVARCHAR(50) NOT NULL, -- 'BOM', 'MATERIAL', 'VENDOR'
    upload_status NVARCHAR(50) DEFAULT 'PENDING',
    uploaded_by NVARCHAR(100) NOT NULL,
    uploaded_at DATETIME2 DEFAULT GETUTCDATE(),
    processed_at DATETIME2 NULL,
    error_message NVARCHAR(MAX) NULL
);
GO

-- Parse results storage (CR-UPL-05)
CREATE TABLE mdg_upload_parse_result (
    parse_id UNIQUEIDENTIFIER DEFAULT NEWID() PRIMARY KEY,
    document_id UNIQUEIDENTIFIER NOT NULL,
    domain NVARCHAR(50) NOT NULL,
    template_id NVARCHAR(100) NULL,
    fields_extracted INT DEFAULT 0,
    fields_mapped INT DEFAULT 0,
    fields_manual INT DEFAULT 0,
    ocr_confidence DECIMAL(5,4) NULL,
    parsed_at DATETIME2 DEFAULT GETUTCDATE(),
    parse_status NVARCHAR(50) DEFAULT 'PARSING',
    raw_extracted_data NVARCHAR(MAX) NULL, -- JSON storage
    error_details NVARCHAR(MAX) NULL,
    FOREIGN KEY (document_id) REFERENCES mdg_document_uploads(document_id)
);
GO

-- Field mapping templates (CR-UPL-06)
CREATE TABLE mdg_field_mapping_template (
    template_id UNIQUEIDENTIFIER DEFAULT NEWID() PRIMARY KEY,
    template_name NVARCHAR(100) NOT NULL,
    domain NVARCHAR(50) NOT NULL,
    document_format NVARCHAR(20) NOT NULL, -- 'PDF', 'DOCX', 'CSV', 'XLSX'
    field_mappings NVARCHAR(MAX) NOT NULL, -- JSON mapping configuration
    created_by NVARCHAR(100) NOT NULL,
    created_at DATETIME2 DEFAULT GETUTCDATE(),
    is_active BIT DEFAULT 1,
    version INT DEFAULT 1
);
GO

-- Auto-fill session tracking (CR-UPL-06)
CREATE TABLE mdg_autofill_session (
    session_id UNIQUEIDENTIFIER DEFAULT NEWID() PRIMARY KEY,
    parse_id UNIQUEIDENTIFIER NOT NULL,
    wizard_type NVARCHAR(50) NOT NULL,
    record_id BIGINT NULL,
    user_id NVARCHAR(100) NOT NULL,
    initiated_at DATETIME2 DEFAULT GETUTCDATE(),
    completed_at DATETIME2 NULL,
    session_status NVARCHAR(50) DEFAULT 'ACTIVE',
    mapped_data NVARCHAR(MAX) NULL, -- JSON of mapped field values
    user_modifications NVARCHAR(MAX) NULL, -- Track what user changed
    FOREIGN KEY (parse_id) REFERENCES mdg_upload_parse_result(parse_id)
);
GO

-- =====================================================
-- BOM Change Request Tables (Enhanced for SQL Server)
-- =====================================================

-- BOM Change Requests main table
CREATE TABLE bom_change_requests (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    request_id NVARCHAR(50) UNIQUE NOT NULL,
    description NVARCHAR(500) NOT NULL,
    type NVARCHAR(100) NOT NULL,
    due_date DATE NULL,
    priority NVARCHAR(20) DEFAULT 'MEDIUM',
    reason NVARCHAR(MAX) NULL,
    part_id BIGINT NULL,
    usage_id BIGINT NULL,
    material_id BIGINT NULL,
    change_explanation NVARCHAR(MAX) NULL,
    status NVARCHAR(50) DEFAULT 'SUBMITTED',
    document_id UNIQUEIDENTIFIER NULL, -- Link to uploaded document
    parse_id UNIQUEIDENTIFIER NULL, -- Link to parse result
    autofill_session_id UNIQUEIDENTIFIER NULL, -- Link to auto-fill session
    created_by NVARCHAR(100) NOT NULL,
    created_at DATETIME2 DEFAULT GETUTCDATE(),
    updated_by NVARCHAR(100) NULL,
    updated_at DATETIME2 NULL,
    FOREIGN KEY (document_id) REFERENCES mdg_document_uploads(document_id),
    FOREIGN KEY (parse_id) REFERENCES mdg_upload_parse_result(parse_id),
    FOREIGN KEY (autofill_session_id) REFERENCES mdg_autofill_session(session_id)
);
GO

-- BOM Components
CREATE TABLE bom_components (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    bom_change_request_id BIGINT NOT NULL,
    component_number NVARCHAR(100) NOT NULL,
    description NVARCHAR(500) NULL,
    quantity DECIMAL(15,6) DEFAULT 1,
    unit_of_measure NVARCHAR(10) DEFAULT 'EA',
    created_at DATETIME2 DEFAULT GETUTCDATE(),
    FOREIGN KEY (bom_change_request_id) REFERENCES bom_change_requests(id) ON DELETE CASCADE
);
GO

-- Reference tables
CREATE TABLE parts (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    part_number NVARCHAR(100) UNIQUE NOT NULL,
    part_name NVARCHAR(200) NOT NULL,
    description NVARCHAR(500) NULL,
    is_active BIT DEFAULT 1,
    created_at DATETIME2 DEFAULT GETUTCDATE()
);
GO

CREATE TABLE materials (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    material_code NVARCHAR(100) UNIQUE NOT NULL,
    material_name NVARCHAR(200) NOT NULL,
    description NVARCHAR(500) NULL,
    material_type NVARCHAR(100) NULL,
    is_active BIT DEFAULT 1,
    created_at DATETIME2 DEFAULT GETUTCDATE()
);
GO

CREATE TABLE usages (
    id BIGINT IDENTITY(1,1) PRIMARY KEY,
    usage_code NVARCHAR(100) UNIQUE NOT NULL,
    usage_name NVARCHAR(200) NOT NULL,
    description NVARCHAR(500) NULL,
    is_active BIT DEFAULT 1,
    created_at DATETIME2 DEFAULT GETUTCDATE()
);
GO

-- Audit log for auto-fill actions (CR-UPL-07)
CREATE TABLE mdg_autofill_audit (
    audit_id BIGINT IDENTITY(1,1) PRIMARY KEY,
    document_id UNIQUEIDENTIFIER NOT NULL,
    parse_id UNIQUEIDENTIFIER NOT NULL,
    action NVARCHAR(50) NOT NULL,
    field_name NVARCHAR(100) NULL,
    old_value NVARCHAR(MAX) NULL,
    new_value NVARCHAR(MAX) NULL,
    confidence_score DECIMAL(5,4) NULL,
    source NVARCHAR(50) DEFAULT 'Document Auto-Parse',
    changed_by NVARCHAR(100) NOT NULL,
    changed_at DATETIME2 DEFAULT GETUTCDATE()
);
GO

-- Create indexes for performance
CREATE INDEX idx_bom_requests_status ON bom_change_requests(status);
CREATE INDEX idx_bom_requests_created_at ON bom_change_requests(created_at);
CREATE INDEX idx_document_uploads_domain ON mdg_document_uploads(domain);
CREATE INDEX idx_parse_result_document ON mdg_upload_parse_result(document_id);
CREATE INDEX idx_autofill_session_parse ON mdg_autofill_session(parse_id);
CREATE INDEX idx_autofill_audit_document ON mdg_autofill_audit(document_id);
GO
