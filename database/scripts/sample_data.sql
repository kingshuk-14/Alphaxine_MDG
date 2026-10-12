USE alphaxine_mdg;

-- ============================================================
-- Sample Data: countries
-- ============================================================
INSERT IGNORE INTO countries (country_code, country_name, is_active) VALUES
('IN', 'India', 1),
('US', 'USA', 1);

-- ============================================================
-- Sample Data: currencies
-- ============================================================
INSERT IGNORE INTO currencies (currency_code, currency_name, symbol, is_active) VALUES
('INR', 'Rupee', '₹', 1),
('USD', 'US Dollar', '$', 1);

-- ============================================================
-- Sample Data: material_types
-- ============================================================
INSERT IGNORE INTO material_types (type_name, description, is_active) VALUES
('Raw Material', 'Basic raw material for production', 1),
('Finished Good', 'Ready-to-ship finished product', 1),
('Spare Part', 'Replacement parts for maintenance', 1),
('Semi-finished Good', 'Intermediate product in production process', 1);

-- ============================================================
-- Sample Data: material_groups
-- ============================================================
INSERT IGNORE INTO material_groups (group_name, description, is_active) VALUES
('Electronics', 'Electronic components and assemblies', 1),
('Mechanical', 'Mechanical parts and components', 1),
('Packaging', 'Packaging materials and supplies', 1),
('Consumables', 'Single-use consumable materials', 1);

-- ============================================================
-- Sample Data: unit_of_measure
-- ============================================================
INSERT IGNORE INTO unit_of_measure (uom_code, uom_name, description, is_active) VALUES
('KG',  'Kilogram', 'Weight measurement', 1),
('LTR', 'Liter',    'Volume measurement', 1),
('PCS', 'Pieces',   'Count measurement',  1),
('MTR', 'Meter',    'Length measurement', 1),
('SET', 'Set',      'Bundle or assembly', 1),
('BOX', 'Box',      'Container quantity', 1);

-- ============================================================
-- Sample Data: vendor_types
-- ============================================================
INSERT IGNORE INTO vendor_types (type_name, description, is_active) VALUES
('Local',         'Local vendors within the country', 1),
('International', 'International vendors outside the country', 1);

-- ============================================================
-- Sample Data: parts
-- ============================================================
INSERT IGNORE INTO parts (part_number, part_name, description, is_active) VALUES
('P-001', 'Part One', 'Demo part one', 1),
('P-002', 'Part Two', 'Demo part two', 1);

-- ============================================================
-- Sample Data: usages  (table name is 'usages'; usage_code is required & unique)
-- ============================================================
INSERT IGNORE INTO usages (usage_code, usage_name, description, is_active) VALUES
('USAGE-A', 'Usage A', 'Demo usage A', 1),
('USAGE-B', 'Usage B', 'Demo usage B', 1);

-- ============================================================
-- Sample Data: materials  (unique key is material_code, not material_number)
-- ============================================================
INSERT IGNORE INTO materials (material_code, material_name, description,
    material_type_id, material_group_id, unit_of_measure_id, is_active) VALUES
('M-001', 'Material One',     'Demo material one',
    (SELECT id FROM material_types  WHERE type_name  = 'Raw Material'),
    (SELECT id FROM material_groups WHERE group_name = 'Electronics'),
    (SELECT id FROM unit_of_measure WHERE uom_code   = 'KG'), 1),
('M-002', 'Material Two',     'Demo material two',
    (SELECT id FROM material_types  WHERE type_name  = 'Finished Good'),
    (SELECT id FROM material_groups WHERE group_name = 'Mechanical'),
    (SELECT id FROM unit_of_measure WHERE uom_code   = 'PCS'), 1),
('M-003', 'Material Three',   'Demo material three',
    (SELECT id FROM material_types  WHERE type_name  = 'Spare Part'),
    (SELECT id FROM material_groups WHERE group_name = 'Packaging'),
    (SELECT id FROM unit_of_measure WHERE uom_code   = 'LTR'), 1),
('M-004', 'Material Four',    'Demo material four',
    (SELECT id FROM material_types  WHERE type_name  = 'Semi-finished Good'),
    (SELECT id FROM material_groups WHERE group_name = 'Consumables'),
    (SELECT id FROM unit_of_measure WHERE uom_code   = 'MTR'), 1),
('M-005', 'Material Five',    'Demo material five',
    (SELECT id FROM material_types  WHERE type_name  = 'Raw Material'),
    (SELECT id FROM material_groups WHERE group_name = 'Mechanical'),
    (SELECT id FROM unit_of_measure WHERE uom_code   = 'SET'), 1),
('M-006', 'Material Six',     'Demo material six',
    (SELECT id FROM material_types  WHERE type_name  = 'Finished Good'),
    (SELECT id FROM material_groups WHERE group_name = 'Electronics'),
    (SELECT id FROM unit_of_measure WHERE uom_code   = 'BOX'), 1),
('M-007', 'Material Seven',   'Demo material seven',
    (SELECT id FROM material_types  WHERE type_name  = 'Spare Part'),
    (SELECT id FROM material_groups WHERE group_name = 'Packaging'),
    (SELECT id FROM unit_of_measure WHERE uom_code   = 'KG'), 1),
('M-008', 'Material Eight',   'Demo material eight',
    (SELECT id FROM material_types  WHERE type_name  = 'Semi-finished Good'),
    (SELECT id FROM material_groups WHERE group_name = 'Electronics'),
    (SELECT id FROM unit_of_measure WHERE uom_code   = 'PCS'), 1),
('M-009', 'Material Nine',    'Demo material nine',
    (SELECT id FROM material_types  WHERE type_name  = 'Raw Material'),
    (SELECT id FROM material_groups WHERE group_name = 'Consumables'),
    (SELECT id FROM unit_of_measure WHERE uom_code   = 'LTR'), 1),
('M-010', 'Material Ten',     'Demo material ten',
    (SELECT id FROM material_types  WHERE type_name  = 'Finished Good'),
    (SELECT id FROM material_groups WHERE group_name = 'Mechanical'),
    (SELECT id FROM unit_of_measure WHERE uom_code   = 'MTR'), 1),
('M-011', 'Material Eleven',  'Demo material eleven',
    (SELECT id FROM material_types  WHERE type_name  = 'Spare Part'),
    (SELECT id FROM material_groups WHERE group_name = 'Electronics'),
    (SELECT id FROM unit_of_measure WHERE uom_code   = 'SET'), 1),
('M-012', 'Material Twelve',  'Demo material twelve',
    (SELECT id FROM material_types  WHERE type_name  = 'Semi-finished Good'),
    (SELECT id FROM material_groups WHERE group_name = 'Packaging'),
    (SELECT id FROM unit_of_measure WHERE uom_code   = 'BOX'), 1);

-- ============================================================
-- Sample Data: BOM Change Requests (submitted_by = username string)
-- ============================================================
INSERT IGNORE INTO bom_change_requests
    (request_id, description, type, due_date, priority, reason,
     part_id, usage_id, material_id, change_explanation, submitted_by, status)
VALUES
-- SuperAdmin (10 rows)
('BOM-CR-001', 'Update part details',   'Major Change', '2023-12-31', 'High',   'Part revision required',
    (SELECT id FROM parts   WHERE part_number  = 'P-001'),
    (SELECT id FROM usages  WHERE usage_name   = 'Usage A'),
    (SELECT id FROM materials WHERE material_code = 'M-001'),
    'Changed part specs',    'SuperAdmin', 'SUBMITTED'),
('BOM-CR-002', 'Add new component',     'BOM Change Request', '2024-01-15', 'Medium', 'New component integration',
    (SELECT id FROM parts   WHERE part_number  = 'P-002'),
    (SELECT id FROM usages  WHERE usage_name   = 'Usage B'),
    (SELECT id FROM materials WHERE material_code = 'M-002'),
    'Added new component',   'user1', 'SUBMITTED'),
('BOM-CR-003', 'Remove obsolete part',  'Minor Change', '2024-02-01', 'Low',    'Obsolete part cleanup',
    (SELECT id FROM parts   WHERE part_number  = 'P-001'),
    (SELECT id FROM usages  WHERE usage_name   = 'Usage A'),
    (SELECT id FROM materials WHERE material_code = 'M-001'),
    'Removed part',          'SuperAdmin', 'SUBMITTED'),
('BOM-CR-004', 'Update spec',           'Major Change', '2024-03-10', 'High',   'Spec update',
    (SELECT id FROM parts   WHERE part_number  = 'P-001'),
    (SELECT id FROM usages  WHERE usage_name   = 'Usage A'),
    (SELECT id FROM materials WHERE material_code = 'M-001'),
    'Spec updated',          'SuperAdmin', 'SUBMITTED'),
('BOM-CR-005', 'Add component X',       'BOM Change Request', '2024-04-05', 'Medium', 'New component X',
    (SELECT id FROM parts   WHERE part_number  = 'P-002'),
    (SELECT id FROM usages  WHERE usage_name   = 'Usage B'),
    (SELECT id FROM materials WHERE material_code = 'M-002'),
    'Component X added',     'SuperAdmin', 'SUBMITTED'),
('BOM-CR-006', 'Remove outdated part',  'Minor Change', '2024-05-20', 'Low',    'Cleanup',
    (SELECT id FROM parts   WHERE part_number  = 'P-001'),
    (SELECT id FROM usages  WHERE usage_name   = 'Usage A'),
    (SELECT id FROM materials WHERE material_code = 'M-001'),
    'Outdated part removed', 'SuperAdmin', 'SUBMITTED'),
('BOM-CR-007', 'Change material grade', 'Major Change', '2024-06-15', 'High',   'Grade change',
    (SELECT id FROM parts   WHERE part_number  = 'P-002'),
    (SELECT id FROM usages  WHERE usage_name   = 'Usage B'),
    (SELECT id FROM materials WHERE material_code = 'M-002'),
    'Material grade upgraded','SuperAdmin', 'SUBMITTED'),
('BOM-CR-008', 'Add spec note',         'BOM Change Request', '2024-07-01', 'Medium', 'Additional note',
    (SELECT id FROM parts   WHERE part_number  = 'P-001'),
    (SELECT id FROM usages  WHERE usage_name   = 'Usage A'),
    (SELECT id FROM materials WHERE material_code = 'M-001'),
    'Spec note added',       'SuperAdmin', 'SUBMITTED'),
('BOM-CR-009', 'Revise priority',       'Minor Change', '2024-08-10', 'Low',    'Priority tweak',
    (SELECT id FROM parts   WHERE part_number  = 'P-002'),
    (SELECT id FROM usages  WHERE usage_name   = 'Usage B'),
    (SELECT id FROM materials WHERE material_code = 'M-002'),
    'Priority revised',      'SuperAdmin', 'SUBMITTED'),
('BOM-CR-010', 'Archive version',       'Major Change', '2024-09-30', 'Low',    'Archival',
    (SELECT id FROM parts   WHERE part_number  = 'P-001'),
    (SELECT id FROM usages  WHERE usage_name   = 'Usage A'),
    (SELECT id FROM materials WHERE material_code = 'M-001'),
    'Version archived',      'SuperAdmin', 'SUBMITTED'),
-- user1 (5 rows)
('BOM-CR-011', 'Add new BOM',           'BOM Change Request', '2024-10-05', 'High',   'New product launch',
    (SELECT id FROM parts   WHERE part_number  = 'P-002'),
    (SELECT id FROM usages  WHERE usage_name   = 'Usage B'),
    (SELECT id FROM materials WHERE material_code = 'M-002'),
    'New BOM created',       'user1', 'SUBMITTED'),
('BOM-CR-012', 'Update description',    'Minor Change', '2024-11-12', 'Medium', 'Clarify details',
    (SELECT id FROM parts   WHERE part_number  = 'P-001'),
    (SELECT id FROM usages  WHERE usage_name   = 'Usage A'),
    (SELECT id FROM materials WHERE material_code = 'M-001'),
    'Description clarified', 'user1', 'SUBMITTED'),
('BOM-CR-013', 'Remove duplicate',      'Major Change', '2024-12-01', 'Low',    'Data cleanup',
    (SELECT id FROM parts   WHERE part_number  = 'P-002'),
    (SELECT id FROM usages  WHERE usage_name   = 'Usage B'),
    (SELECT id FROM materials WHERE material_code = 'M-002'),
    'Duplicate entry removed','user1', 'SUBMITTED'),
('BOM-CR-014', 'Change due date',       'BOM Change Request', '2025-01-15', 'Medium', 'Schedule shift',
    (SELECT id FROM parts   WHERE part_number  = 'P-001'),
    (SELECT id FROM usages  WHERE usage_name   = 'Usage A'),
    (SELECT id FROM materials WHERE material_code = 'M-001'),
    'Due date changed',      'user1', 'SUBMITTED'),
('BOM-CR-015', 'Add compliance note',   'Minor Change', '2025-02-20', 'High',   'Compliance',
    (SELECT id FROM parts   WHERE part_number  = 'P-002'),
    (SELECT id FROM usages  WHERE usage_name   = 'Usage B'),
    (SELECT id FROM materials WHERE material_code = 'M-002'),
    'Compliance note added', 'user1', 'SUBMITTED');

-- ============================================================
-- Sample Data: Material Change Requests
-- ============================================================
INSERT IGNORE INTO material_change_requests
    (request_id, material_id, material_number, material_name,
     material_type_id, material_group_id, unit_of_measure_id,
     description, reason_for_change, submitted_by, status)
VALUES
-- SuperAdmin (7 rows)
('MAT-CR-003',
    (SELECT id FROM materials WHERE material_code='M-001'), 'M-001', 'Material One',
    (SELECT id FROM material_types  WHERE type_name  = 'Raw Material'),
    (SELECT id FROM material_groups WHERE group_name = 'Electronics'),
    (SELECT id FROM unit_of_measure WHERE uom_code   = 'KG'),
    'Quality improvement', 'Upgrade grade', 'SuperAdmin', 'SUBMITTED'),
('MAT-CR-004',
    (SELECT id FROM materials WHERE material_code='M-002'), 'M-002', 'Material Two',
    (SELECT id FROM material_types  WHERE type_name  = 'Finished Good'),
    (SELECT id FROM material_groups WHERE group_name = 'Mechanical'),
    (SELECT id FROM unit_of_measure WHERE uom_code   = 'PCS'),
    'Packaging redesign', 'New packaging', 'SuperAdmin', 'SUBMITTED'),
('MAT-CR-005',
    (SELECT id FROM materials WHERE material_code='M-003'), 'M-003', 'Material Three',
    (SELECT id FROM material_types  WHERE type_name  = 'Spare Part'),
    (SELECT id FROM material_groups WHERE group_name = 'Packaging'),
    (SELECT id FROM unit_of_measure WHERE uom_code   = 'LTR'),
    'Weight adjustment', 'Reduce weight', 'SuperAdmin', 'SUBMITTED'),
('MAT-CR-006',
    (SELECT id FROM materials WHERE material_code='M-004'), 'M-004', 'Material Four',
    (SELECT id FROM material_types  WHERE type_name  = 'Semi-finished Good'),
    (SELECT id FROM material_groups WHERE group_name = 'Consumables'),
    (SELECT id FROM unit_of_measure WHERE uom_code   = 'MTR'),
    'Add variant', 'New variant request', 'SuperAdmin', 'SUBMITTED'),
('MAT-CR-007',
    (SELECT id FROM materials WHERE material_code='M-005'), 'M-005', 'Material Five',
    (SELECT id FROM material_types  WHERE type_name  = 'Raw Material'),
    (SELECT id FROM material_groups WHERE group_name = 'Mechanical'),
    (SELECT id FROM unit_of_measure WHERE uom_code   = 'SET'),
    'Retire material', 'End of life', 'SuperAdmin', 'SUBMITTED'),
('MAT-CR-008',
    (SELECT id FROM materials WHERE material_code='M-006'), 'M-006', 'Material Six',
    (SELECT id FROM material_types  WHERE type_name  = 'Finished Good'),
    (SELECT id FROM material_groups WHERE group_name = 'Electronics'),
    (SELECT id FROM unit_of_measure WHERE uom_code   = 'BOX'),
    'Update spec', 'Specification update', 'SuperAdmin', 'SUBMITTED'),
('MAT-CR-009',
    (SELECT id FROM materials WHERE material_code='M-007'), 'M-007', 'Material Seven',
    (SELECT id FROM material_types  WHERE type_name  = 'Spare Part'),
    (SELECT id FROM material_groups WHERE group_name = 'Packaging'),
    (SELECT id FROM unit_of_measure WHERE uom_code   = 'KG'),
    'Add safety data', 'Safety info added', 'SuperAdmin', 'SUBMITTED'),
-- user1 (5 rows)
('MAT-CR-010',
    (SELECT id FROM materials WHERE material_code='M-008'), 'M-008', 'Material Eight',
    (SELECT id FROM material_types  WHERE type_name  = 'Semi-finished Good'),
    (SELECT id FROM material_groups WHERE group_name = 'Electronics'),
    (SELECT id FROM unit_of_measure WHERE uom_code   = 'PCS'),
    'Cost reduction', 'Reduce cost', 'user1', 'SUBMITTED'),
('MAT-CR-011',
    (SELECT id FROM materials WHERE material_code='M-009'), 'M-009', 'Material Nine',
    (SELECT id FROM material_types  WHERE type_name  = 'Raw Material'),
    (SELECT id FROM material_groups WHERE group_name = 'Consumables'),
    (SELECT id FROM unit_of_measure WHERE uom_code   = 'LTR'),
    'Improve durability', 'Durability upgrade', 'user1', 'SUBMITTED'),
('MAT-CR-012',
    (SELECT id FROM materials WHERE material_code='M-010'), 'M-010', 'Material Ten',
    (SELECT id FROM material_types  WHERE type_name  = 'Finished Good'),
    (SELECT id FROM material_groups WHERE group_name = 'Mechanical'),
    (SELECT id FROM unit_of_measure WHERE uom_code   = 'MTR'),
    'Add label', 'New labeling', 'user1', 'SUBMITTED'),
('MAT-CR-013',
    (SELECT id FROM materials WHERE material_code='M-011'), 'M-011', 'Material Eleven',
    (SELECT id FROM material_types  WHERE type_name  = 'Spare Part'),
    (SELECT id FROM material_groups WHERE group_name = 'Electronics'),
    (SELECT id FROM unit_of_measure WHERE uom_code   = 'SET'),
    'Update compliance', 'Compliance update', 'user1', 'SUBMITTED'),
('MAT-CR-014',
    (SELECT id FROM materials WHERE material_code='M-012'), 'M-012', 'Material Twelve',
    (SELECT id FROM material_types  WHERE type_name  = 'Semi-finished Good'),
    (SELECT id FROM material_groups WHERE group_name = 'Packaging'),
    (SELECT id FROM unit_of_measure WHERE uom_code   = 'BOX'),
    'Add traceability', 'Traceability info', 'user1', 'SUBMITTED');

-- ============================================================
-- Sample Data: Vendors
-- ============================================================
INSERT IGNORE INTO vendors
    (vendor_number, vendor_name, vendor_short_name, region, address, language,
     tax_id, reconciliation_account, payment_terms, bank_key, bank_account_number,
     iban, purchasing_organization, order_currency, incoterms, minimum_order_value,
     vendor_evaluation_score, compliance_status,
     vendor_type_id, country_id, currency_id,
     reason_for_change, submitted_by, status, is_active)
VALUES
-- SuperAdmin (7 rows)
('V-001','Vendor One',      'VOne',      'APAC','123 Demo St',    'EN','TAX001','REC001','NET30','BK001','ACC001','IBAN001','PO001','USD','FOB', 1000,85.5,'Compliant',
    (SELECT id FROM vendor_types WHERE type_name='Local'),
    (SELECT id FROM countries   WHERE country_code='IN'),
    (SELECT id FROM currencies  WHERE currency_code='INR'),
    'Update bank details','SuperAdmin','PENDING',true),
('V-002','Vendor Two',      'VTwo',      'EMEA','456 Sample Ave', 'EN','TAX002','REC002','NET45','BK002','ACC002','IBAN002','PO002','EUR','CIF', 2000,90.0,'Compliant',
    (SELECT id FROM vendor_types WHERE type_name='International'),
    (SELECT id FROM countries   WHERE country_code='US'),
    (SELECT id FROM currencies  WHERE currency_code='USD'),
    'Change payment terms','SuperAdmin','PENDING',true),
('V-003','Vendor Three',    'VThree',    'APAC','789 Example Rd', 'EN','TAX003','REC003','NET60','BK003','ACC003','IBAN003','PO003','USD','EXW', 1500,78.0,'Non-Compliant',
    (SELECT id FROM vendor_types WHERE type_name='Local'),
    (SELECT id FROM countries   WHERE country_code='IN'),
    (SELECT id FROM currencies  WHERE currency_code='INR'),
    'Update address','SuperAdmin','PENDING',true),
('V-004','Vendor Four',     'VFour',     'EMEA','321 Test Blvd',  'EN','TAX004','REC004','NET30','BK004','ACC004','IBAN004','PO004','EUR','DAP', 2500,88.5,'Compliant',
    (SELECT id FROM vendor_types WHERE type_name='International'),
    (SELECT id FROM countries   WHERE country_code='US'),
    (SELECT id FROM currencies  WHERE currency_code='USD'),
    'Change tax ID','SuperAdmin','PENDING',true),
('V-005','Vendor Five',     'VFive',     'APAC','654 Demo Lane',  'EN','TAX005','REC005','NET45','BK005','ACC005','IBAN005','PO005','USD','DDP', 3000,92.0,'Compliant',
    (SELECT id FROM vendor_types WHERE type_name='Local'),
    (SELECT id FROM countries   WHERE country_code='IN'),
    (SELECT id FROM currencies  WHERE currency_code='INR'),
    'Add new contact','SuperAdmin','PENDING',true),
('V-006','Vendor Six',      'VSix',      'EMEA','987 Sample St',  'EN','TAX006','REC006','NET30','BK006','ACC006','IBAN006','PO006','EUR','FCA', 3500,80.0,'Non-Compliant',
    (SELECT id FROM vendor_types WHERE type_name='International'),
    (SELECT id FROM countries   WHERE country_code='US'),
    (SELECT id FROM currencies  WHERE currency_code='USD'),
    'Update compliance status','SuperAdmin','PENDING',true),
('V-007','Vendor Seven',    'VSeven',    'APAC','111 Dummy Rd',   'EN','TAX007','REC007','NET60','BK007','ACC007','IBAN007','PO007','USD','CFR', 4000,95.0,'Compliant',
    (SELECT id FROM vendor_types WHERE type_name='Local'),
    (SELECT id FROM countries   WHERE country_code='IN'),
    (SELECT id FROM currencies  WHERE currency_code='INR'),
    'Add new product line','SuperAdmin','PENDING',true),
-- user1 (7 rows)
('V-008','Vendor Eight',    'VEight',    'EMEA','222 Sample Ave', 'EN','TAX008','REC008','NET30','BK008','ACC008','IBAN008','PO008','EUR','CPT', 4500,85.0,'Compliant',
    (SELECT id FROM vendor_types WHERE type_name='International'),
    (SELECT id FROM countries   WHERE country_code='US'),
    (SELECT id FROM currencies  WHERE currency_code='USD'),
    'Update bank details','user1','PENDING',true),
('V-009','Vendor Nine',     'VNine',     'APAC','333 Test St',    'EN','TAX009','REC009','NET45','BK009','ACC009','IBAN009','PO009','USD','DDP', 5000,88.0,'Compliant',
    (SELECT id FROM vendor_types WHERE type_name='Local'),
    (SELECT id FROM countries   WHERE country_code='IN'),
    (SELECT id FROM currencies  WHERE currency_code='INR'),
    'Add compliance note','user1','PENDING',true),
('V-010','Vendor Ten',      'VTen',      'EMEA','444 Example Rd', 'EN','TAX010','REC010','NET30','BK010','ACC010','IBAN010','PO010','EUR','CIP', 5500,90.5,'Compliant',
    (SELECT id FROM vendor_types WHERE type_name='International'),
    (SELECT id FROM countries   WHERE country_code='US'),
    (SELECT id FROM currencies  WHERE currency_code='USD'),
    'Update address','user1','PENDING',true),
('V-011','Vendor Eleven',   'VEleven',   'APAC','555 Sample Lane','EN','TAX011','REC011','NET45','BK011','ACC011','IBAN011','PO011','USD','FOB', 6000,92.5,'Compliant',
    (SELECT id FROM vendor_types WHERE type_name='Local'),
    (SELECT id FROM countries   WHERE country_code='IN'),
    (SELECT id FROM currencies  WHERE currency_code='INR'),
    'Add new bank account','user1','PENDING',true),
('V-012','Vendor Twelve',   'VTwelve',   'EMEA','666 Demo St',    'EN','TAX012','REC012','NET60','BK012','ACC012','IBAN012','PO012','EUR','CIP', 6500,85.0,'Non-Compliant',
    (SELECT id FROM vendor_types WHERE type_name='International'),
    (SELECT id FROM countries   WHERE country_code='US'),
    (SELECT id FROM currencies  WHERE currency_code='USD'),
    'Change payment terms','user1','PENDING',true),
('V-013','Vendor Thirteen', 'VThirteen', 'APAC','777 Test Blvd',  'EN','TAX013','REC013','NET30','BK013','ACC013','IBAN013','PO013','USD','EXW', 7000,87.5,'Compliant',
    (SELECT id FROM vendor_types WHERE type_name='Local'),
    (SELECT id FROM countries   WHERE country_code='IN'),
    (SELECT id FROM currencies  WHERE currency_code='INR'),
    'Add compliance status','user1','PENDING',true),
('V-014','Vendor Fourteen', 'VFourteen', 'EMEA','888 Sample Rd',  'EN','TAX014','REC014','NET45','BK014','ACC014','IBAN014','PO014','EUR','CIP', 7500,89.0,'Compliant',
    (SELECT id FROM vendor_types WHERE type_name='International'),
    (SELECT id FROM countries   WHERE country_code='US'),
    (SELECT id FROM currencies  WHERE currency_code='USD'),
    'Update tax ID','user1','PENDING',true),
-- user4 (10 rows)
('V-015','Procurement Vendor A', 'PV-A', 'APAC','100 Procure St', 'EN','TAX015','REC015','NET30','BK015','ACC015','IBAN015','PO015','USD','FOB', 1000,85.5,'Compliant',
    (SELECT id FROM vendor_types WHERE type_name='Local'),
    (SELECT id FROM countries   WHERE country_code='IN'),
    (SELECT id FROM currencies  WHERE currency_code='INR'),
    'New vendor onboarding','user4','PENDING',true),
('V-016','Procurement Vendor B', 'PV-B', 'EMEA','101 Procure Ave', 'EN','TAX016','REC016','NET45','BK016','ACC016','IBAN016','PO016','EUR','CIF', 2000,90.0,'Compliant',
    (SELECT id FROM vendor_types WHERE type_name='International'),
    (SELECT id FROM countries   WHERE country_code='US'),
    (SELECT id FROM currencies  WHERE currency_code='USD'),
    'New vendor onboarding','user4','PENDING',true),
('V-017','Procurement Vendor C', 'PV-C', 'APAC','102 Procure Rd', 'EN','TAX017','REC017','NET60','BK017','ACC017','IBAN017','PO017','USD','EXW', 1500,78.0,'Non-Compliant',
    (SELECT id FROM vendor_types WHERE type_name='Local'),
    (SELECT id FROM countries   WHERE country_code='IN'),
    (SELECT id FROM currencies  WHERE currency_code='INR'),
    'New vendor onboarding','user4','PENDING',true),
('V-018','Procurement Vendor D', 'PV-D', 'EMEA','103 Procure Blvd',  'EN','TAX018','REC018','NET30','BK018','ACC018','IBAN018','PO018','EUR','DAP', 2500,88.5,'Compliant',
    (SELECT id FROM vendor_types WHERE type_name='International'),
    (SELECT id FROM countries   WHERE country_code='US'),
    (SELECT id FROM currencies  WHERE currency_code='USD'),
    'New vendor onboarding','user4','PENDING',true),
('V-019','Procurement Vendor E', 'PV-E', 'APAC','104 Procure Lane',  'EN','TAX019','REC019','NET45','BK019','ACC019','IBAN019','PO019','USD','DDP', 3000,92.0,'Compliant',
    (SELECT id FROM vendor_types WHERE type_name='Local'),
    (SELECT id FROM countries   WHERE country_code='IN'),
    (SELECT id FROM currencies  WHERE currency_code='INR'),
    'New vendor onboarding','user4','PENDING',true),
('V-020','Procurement Vendor F', 'PV-F', 'EMEA','105 Procure St',  'EN','TAX020','REC020','NET30','BK020','ACC020','IBAN020','PO020','EUR','FCA', 3500,80.0,'Non-Compliant',
    (SELECT id FROM vendor_types WHERE type_name='International'),
    (SELECT id FROM countries   WHERE country_code='US'),
    (SELECT id FROM currencies  WHERE currency_code='USD'),
    'New vendor onboarding','user4','PENDING',true),
('V-021','Procurement Vendor G', 'PV-G', 'APAC','106 Procure Rd',   'EN','TAX021','REC021','NET60','BK021','ACC021','IBAN021','PO021','USD','CFR', 4000,95.0,'Compliant',
    (SELECT id FROM vendor_types WHERE type_name='Local'),
    (SELECT id FROM countries   WHERE country_code='IN'),
    (SELECT id FROM currencies  WHERE currency_code='INR'),
    'New vendor onboarding','user4','PENDING',true),
('V-022','Procurement Vendor H', 'PV-H', 'EMEA','107 Procure Ave', 'EN','TAX022','REC022','NET30','BK022','ACC022','IBAN022','PO022','EUR','CPT', 4500,85.0,'Compliant',
    (SELECT id FROM vendor_types WHERE type_name='International'),
    (SELECT id FROM countries   WHERE country_code='US'),
    (SELECT id FROM currencies  WHERE currency_code='USD'),
    'New vendor onboarding','user4','PENDING',true),
('V-023','Procurement Vendor I', 'PV-I', 'APAC','108 Procure St',    'EN','TAX023','REC023','NET45','BK023','ACC023','IBAN023','PO023','USD','DDP', 5000,88.0,'Compliant',
    (SELECT id FROM vendor_types WHERE type_name='Local'),
    (SELECT id FROM countries   WHERE country_code='IN'),
    (SELECT id FROM currencies  WHERE currency_code='INR'),
    'New vendor onboarding','user4','PENDING',true),
('V-024','Procurement Vendor J', 'PV-J', 'EMEA','109 Procure Rd', 'EN','TAX024','REC024','NET30','BK024','ACC024','IBAN024','PO024','EUR','CIP', 5500,90.5,'Compliant',
    (SELECT id FROM vendor_types WHERE type_name='International'),
    (SELECT id FROM countries   WHERE country_code='US'),
    (SELECT id FROM currencies  WHERE currency_code='USD'),
    'New vendor onboarding','user4','PENDING',true);

-- ============================================================
-- Sample Data: Governance Rules
-- ============================================================
INSERT IGNORE INTO governance_rules (rule_id, rule_name, domain, rule_type, severity, status, created_at, last_modified) VALUES
('RULE-001', 'Superadmin Rule One',   'MDM', 'DRL', 'High', 'Active', NOW(), NOW()),
('RULE-002', 'Superadmin Rule Two',   'MDM', 'DRL', 'High', 'Active', NOW(), NOW()),
('RULE-003', 'Superadmin Rule Three', 'MDM', 'DRL', 'High', 'Active', NOW(), NOW()),
('RULE-004', 'Superadmin Rule Four',  'MDM', 'DRL', 'High', 'Active', NOW(), NOW()),
('RULE-005', 'Superadmin Rule Five',  'MDM', 'DRL', 'High', 'Active', NOW(), NOW());
