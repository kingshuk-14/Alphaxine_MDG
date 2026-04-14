-- Initial Database Setup for AlphaXine
-- This file will be executed automatically by Docker on container startup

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

