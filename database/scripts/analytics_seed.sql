USE alphaxine_mdg;

-- ============================================================
-- ANALYTICS SEED DATA
-- Populates dashboard graphs without touching existing records.
-- Safe to re-run (INSERT IGNORE throughout).
-- Week buckets relative to 2026-09-10:
--   W1 = Jul 30 - Aug 06
--   W2 = Aug 06 - Aug 13
--   W3 = Aug 13 - Aug 20
--   W4 = Aug 20 - Aug 27
--   W5 = Aug 27 - Sep 03
--   W6 = Sep 03 - Sep 10
-- All FKs resolved via subqueries (no hardcoded IDs).
-- ============================================================


-- ============================================================
-- 1. Governance Rules by Domain  (powers "Rule Violations" donut chart)
-- ============================================================
INSERT IGNORE INTO governance_rules (rule_id, rule_name, domain, rule_type, severity, status) VALUES
('RULE-B01', 'BOM Structure Integrity Check',        'BOM',         'DRL', 'HIGH',   'ACTIVE'),
('RULE-B02', 'BOM Duplicate Component Detection',    'BOM',         'DRL', 'MEDIUM', 'ACTIVE'),
('RULE-B03', 'BOM Revision Level Enforcement',       'BOM',         'DRL', 'LOW',    'ACTIVE'),
('RULE-B04', 'Material Code Uniqueness Validation',  'MATERIAL',    'DRL', 'HIGH',   'ACTIVE'),
('RULE-B05', 'Material Group Assignment Required',   'MATERIAL',    'DRL', 'MEDIUM', 'ACTIVE'),
('RULE-B06', 'Material UOM Compliance Check',        'MATERIAL',    'DRL', 'LOW',    'ACTIVE'),
('RULE-B07', 'Vendor Tax ID Validation',             'VENDOR',      'DRL', 'HIGH',   'ACTIVE'),
('RULE-B08', 'Vendor Compliance Status Check',       'VENDOR',      'DRL', 'MEDIUM', 'ACTIVE'),
('RULE-B09', 'Vendor Bank Details Completeness',     'VENDOR',      'DRL', 'LOW',    'ACTIVE'),
('RULE-B10', 'Routing Operation Sequence Integrity', 'ROUTING',     'DRL', 'HIGH',   'ACTIVE'),
('RULE-B11', 'Effectivity Date Overlap Prevention',  'EFFECTIVITY', 'DRL', 'MEDIUM', 'ACTIVE');


-- ============================================================
-- 2. BOM Change Requests  (BOM Trends + CR Throughput + Top Modified)
--    ~60% APPROVED, ~20% REJECTED, ~20% SUBMITTED
--    created_at spread Apr-Sep 2026; APPROVED/REJECTED rows have
--    updated_at a few days after created_at (simulates approval workflow)
-- ============================================================
INSERT IGNORE INTO bom_change_requests
    (request_id, description, type, due_date, priority, reason,
     part_id, usage_id, material_id, change_explanation,
     submitted_by, status, created_at, updated_at)
VALUES

-- ===== April 2026 =====
('BOM-CR-A01', 'Revise BOM header for engineering change', 'Major Change', '2026-04-20', 'High',
    'Engineering Change Order ECO-101',
    (SELECT id FROM parts WHERE part_number='P-001'),
    (SELECT id FROM usages WHERE usage_name='Usage A'),
    (SELECT id FROM materials WHERE material_code='M-001'),
    'Header fields updated per ECO-101', 'SuperAdmin', 'APPROVED',
    '2026-04-05 09:15:00', '2026-04-08 14:30:00'),

('BOM-CR-A02', 'Add alternative component for supply resilience', 'BOM Change Request', '2026-04-25', 'Medium',
    'Supply chain risk mitigation',
    (SELECT id FROM parts WHERE part_number='P-002'),
    (SELECT id FROM usages WHERE usage_name='Usage B'),
    (SELECT id FROM materials WHERE material_code='M-002'),
    'Alternative component approved from backup supplier', 'user1', 'APPROVED',
    '2026-04-10 11:00:00', '2026-04-14 10:00:00'),

('BOM-CR-A03', 'Adjust quantity factor after yield study', 'Minor Change', '2026-04-30', 'Low',
    'Yield improvement programme',
    (SELECT id FROM parts WHERE part_number='P-001'),
    (SELECT id FROM usages WHERE usage_name='Usage A'),
    (SELECT id FROM materials WHERE material_code='M-003'),
    'Quantity factor reduced by 5% based on yield data', 'SuperAdmin', 'APPROVED',
    '2026-04-15 08:45:00', '2026-04-18 11:00:00'),

('BOM-CR-A04', 'Replace EOL sub-component with M-004', 'Major Change', '2026-05-05', 'High',
    'End-of-life part replacement',
    (SELECT id FROM parts WHERE part_number='P-002'),
    (SELECT id FROM usages WHERE usage_name='Usage B'),
    (SELECT id FROM materials WHERE material_code='M-004'),
    'Obsolete sub-component swapped to M-004', 'user1', 'SUBMITTED',
    '2026-04-22 13:30:00', '2026-04-22 13:30:00'),

-- ===== May 2026 =====
('BOM-CR-A05', 'New BOM level for product variant A', 'BOM Change Request', '2026-05-20', 'High',
    'New product variant launch',
    (SELECT id FROM parts WHERE part_number='P-001'),
    (SELECT id FROM usages WHERE usage_name='Usage A'),
    (SELECT id FROM materials WHERE material_code='M-005'),
    'New BOM level 2 created for Variant-A build', 'SuperAdmin', 'APPROVED',
    '2026-05-03 10:00:00', '2026-05-07 11:30:00'),

('BOM-CR-A06', 'Reduce scrap factor from 5% to 3%', 'Minor Change', '2026-05-25', 'Low',
    'Waste reduction programme',
    (SELECT id FROM parts WHERE part_number='P-002'),
    (SELECT id FROM usages WHERE usage_name='Usage B'),
    (SELECT id FROM materials WHERE material_code='M-006'),
    'Scrap factor lowered after process improvement', 'user1', 'APPROVED',
    '2026-05-08 09:00:00', '2026-05-11 15:00:00'),

('BOM-CR-A07', 'Update reference designators to PCB Rev-C', 'Minor Change', '2026-05-28', 'Low',
    'Documentation alignment',
    (SELECT id FROM parts WHERE part_number='P-001'),
    (SELECT id FROM usages WHERE usage_name='Usage A'),
    (SELECT id FROM materials WHERE material_code='M-007'),
    'All designators updated to match PCB revision C', 'SuperAdmin', 'APPROVED',
    '2026-05-13 14:00:00', '2026-05-16 10:30:00'),

('BOM-CR-A08', 'Extend procurement lead time on M-008', 'Major Change', '2026-06-05', 'Medium',
    'Procurement calendar adjustment',
    (SELECT id FROM parts WHERE part_number='P-002'),
    (SELECT id FROM usages WHERE usage_name='Usage B'),
    (SELECT id FROM materials WHERE material_code='M-008'),
    'Lead time updated from 30 to 45 days in BOM', 'user1', 'REJECTED',
    '2026-05-22 11:15:00', '2026-05-26 09:45:00'),

('BOM-CR-A09', 'Set make-to-order flag for custom builds', 'BOM Change Request', '2026-06-10', 'High',
    'Order policy standardisation',
    (SELECT id FROM parts WHERE part_number='P-001'),
    (SELECT id FROM usages WHERE usage_name='Usage A'),
    (SELECT id FROM materials WHERE material_code='M-009'),
    'MTO flag enabled for custom-order BOM lines', 'SuperAdmin', 'SUBMITTED',
    '2026-05-28 08:30:00', '2026-05-28 08:30:00'),

-- ===== June 2026 =====
('BOM-CR-A10', 'Cost rollup revision post supplier renegotiation', 'Major Change', '2026-06-20', 'High',
    'Cost reduction initiative Q2',
    (SELECT id FROM parts WHERE part_number='P-002'),
    (SELECT id FROM usages WHERE usage_name='Usage B'),
    (SELECT id FROM materials WHERE material_code='M-010'),
    'Standard cost rolled up after new supplier pricing', 'user1', 'APPROVED',
    '2026-06-02 10:30:00', '2026-06-05 14:00:00'),

('BOM-CR-A11', 'Reorder assembly sequence per manufacturing feedback', 'BOM Change Request', '2026-06-25', 'Medium',
    'Process optimisation',
    (SELECT id FROM parts WHERE part_number='P-001'),
    (SELECT id FROM usages WHERE usage_name='Usage A'),
    (SELECT id FROM materials WHERE material_code='M-011'),
    'Assembly steps resequenced for cycle-time reduction', 'SuperAdmin', 'APPROVED',
    '2026-06-08 09:00:00', '2026-06-11 16:30:00'),

('BOM-CR-A12', 'Remove duplicate BOM line item', 'Minor Change', '2026-06-28', 'Low',
    'Data quality remediation',
    (SELECT id FROM parts WHERE part_number='P-002'),
    (SELECT id FROM usages WHERE usage_name='Usage B'),
    (SELECT id FROM materials WHERE material_code='M-012'),
    'Duplicate line removed from BOM revision 3', 'user1', 'APPROVED',
    '2026-06-14 13:00:00', '2026-06-17 10:00:00'),

('BOM-CR-A13', 'Reassign plant from 1000 to 2000', 'Major Change', '2026-07-05', 'High',
    'Plant rationalisation programme',
    (SELECT id FROM parts WHERE part_number='P-001'),
    (SELECT id FROM usages WHERE usage_name='Usage A'),
    (SELECT id FROM materials WHERE material_code='M-001'),
    'Manufacturing plant changed following capacity review', 'SuperAdmin', 'REJECTED',
    '2026-06-22 10:00:00', '2026-06-24 15:00:00'),

('BOM-CR-A14', 'Add phantom assembly for kit BOM', 'BOM Change Request', '2026-07-10', 'Medium',
    'Kitting and packaging requirement',
    (SELECT id FROM parts WHERE part_number='P-002'),
    (SELECT id FROM usages WHERE usage_name='Usage B'),
    (SELECT id FROM materials WHERE material_code='M-002'),
    'Phantom assembly introduced for kit order processing', 'user1', 'SUBMITTED',
    '2026-06-28 11:30:00', '2026-06-28 11:30:00'),

-- ===== July 2026 =====
('BOM-CR-A15', 'Add M-003 substitution rule to BOM', 'Major Change', '2026-07-20', 'High',
    'Supply flexibility improvement',
    (SELECT id FROM parts WHERE part_number='P-001'),
    (SELECT id FROM usages WHERE usage_name='Usage A'),
    (SELECT id FROM materials WHERE material_code='M-003'),
    'Substitution M-003 to M-004 added with priority 2', 'SuperAdmin', 'APPROVED',
    '2026-07-05 09:00:00', '2026-07-08 14:30:00'),

('BOM-CR-A16', 'Update item category from ROH to HALB', 'Minor Change', '2026-07-22', 'Low',
    'Material classification update',
    (SELECT id FROM parts WHERE part_number='P-002'),
    (SELECT id FROM usages WHERE usage_name='Usage B'),
    (SELECT id FROM materials WHERE material_code='M-004'),
    'Item category corrected in BOM line', 'user1', 'APPROVED',
    '2026-07-10 10:30:00', '2026-07-13 09:00:00'),

('BOM-CR-A17', 'Register co-product M-005 on BOM', 'BOM Change Request', '2026-07-25', 'Medium',
    'By-product capture requirement',
    (SELECT id FROM parts WHERE part_number='P-001'),
    (SELECT id FROM usages WHERE usage_name='Usage A'),
    (SELECT id FROM materials WHERE material_code='M-005'),
    'Co-product M-005 added with negative quantity -10', 'SuperAdmin', 'APPROVED',
    '2026-07-15 13:00:00', '2026-07-18 11:00:00'),

('BOM-CR-A18', 'Extend BOM validity to fiscal year end', 'Minor Change', '2026-07-28', 'Low',
    'Fiscal calendar alignment',
    (SELECT id FROM parts WHERE part_number='P-002'),
    (SELECT id FROM usages WHERE usage_name='Usage B'),
    (SELECT id FROM materials WHERE material_code='M-006'),
    'Validity extended from Sep to Dec 2026', 'user1', 'REJECTED',
    '2026-07-22 08:45:00', '2026-07-24 16:00:00'),

('BOM-CR-A19', 'Correct BOM explosion indicator', 'Major Change', '2026-08-05', 'High',
    'MRP accuracy correction',
    (SELECT id FROM parts WHERE part_number='P-001'),
    (SELECT id FROM usages WHERE usage_name='Usage A'),
    (SELECT id FROM materials WHERE material_code='M-007'),
    'Explosion indicator changed from blank to X', 'SuperAdmin', 'APPROVED',
    '2026-07-28 11:00:00', '2026-07-31 10:00:00'),

('BOM-CR-A20', 'Link inspection plan QP-2026-07 to BOM', 'BOM Change Request', '2026-08-08', 'Medium',
    'Quality management integration',
    (SELECT id FROM parts WHERE part_number='P-002'),
    (SELECT id FROM usages WHERE usage_name='Usage B'),
    (SELECT id FROM materials WHERE material_code='M-008'),
    'Inspection plan linked to BOM header', 'user1', 'SUBMITTED',
    '2026-07-31 14:00:00', '2026-07-31 14:00:00'),

-- ===== W1: Jul 30 - Aug 06 =====
('BOM-CR-A21', 'Adjust batch size for M-009 to 150 units', 'Minor Change', '2026-08-12', 'Low',
    'Production lot-size optimisation',
    (SELECT id FROM parts WHERE part_number='P-001'),
    (SELECT id FROM usages WHERE usage_name='Usage A'),
    (SELECT id FROM materials WHERE material_code='M-009'),
    'Batch size increased after capacity analysis', 'SuperAdmin', 'APPROVED',
    '2026-08-01 09:30:00', '2026-08-04 13:00:00'),

('BOM-CR-A22', 'Update BOM version note to Rev-D', 'Minor Change', '2026-08-14', 'Low',
    'Version control update',
    (SELECT id FROM parts WHERE part_number='P-002'),
    (SELECT id FROM usages WHERE usage_name='Usage B'),
    (SELECT id FROM materials WHERE material_code='M-010'),
    'Internal revision note updated from Rev-C to Rev-D', 'user1', 'APPROVED',
    '2026-08-03 11:00:00', '2026-08-05 10:00:00'),

-- ===== W2: Aug 06 - Aug 13 =====
('BOM-CR-A23', 'Add regulatory long-text per ISO 9001', 'BOM Change Request', '2026-08-20', 'Medium',
    'Regulatory compliance requirement',
    (SELECT id FROM parts WHERE part_number='P-001'),
    (SELECT id FROM usages WHERE usage_name='Usage A'),
    (SELECT id FROM materials WHERE material_code='M-011'),
    'Long-text added to BOM header for ISO 9001 audit', 'SuperAdmin', 'APPROVED',
    '2026-08-07 10:00:00', '2026-08-11 15:30:00'),

('BOM-CR-A24', 'Sync operation link to work centre WC-200', 'Major Change', '2026-08-22', 'High',
    'Routing and BOM synchronisation',
    (SELECT id FROM parts WHERE part_number='P-002'),
    (SELECT id FROM usages WHERE usage_name='Usage B'),
    (SELECT id FROM materials WHERE material_code='M-012'),
    'Operation linked to correct work centre WC-200', 'user1', 'SUBMITTED',
    '2026-08-10 09:00:00', '2026-08-10 09:00:00'),

('BOM-CR-A25', 'Remove inactive legacy component', 'Minor Change', '2026-08-25', 'Low',
    'Periodic data hygiene',
    (SELECT id FROM parts WHERE part_number='P-001'),
    (SELECT id FROM usages WHERE usage_name='Usage A'),
    (SELECT id FROM materials WHERE material_code='M-001'),
    'Inactive component flagged in last audit removed', 'SuperAdmin', 'APPROVED',
    '2026-08-12 13:30:00', '2026-08-13 11:00:00'),

-- ===== W3: Aug 13 - Aug 20 =====
('BOM-CR-A26', 'Add temperature specification as custom field', 'BOM Change Request', '2026-08-28', 'Medium',
    'Technical specification update',
    (SELECT id FROM parts WHERE part_number='P-002'),
    (SELECT id FROM usages WHERE usage_name='Usage B'),
    (SELECT id FROM materials WHERE material_code='M-002'),
    'Temperature range -20 to 85 Celsius recorded as BOM attribute', 'user1', 'APPROVED',
    '2026-08-14 08:30:00', '2026-08-17 14:00:00'),

('BOM-CR-A27', 'Update purchase info record reference', 'Major Change', '2026-09-01', 'High',
    'Procurement contract alignment',
    (SELECT id FROM parts WHERE part_number='P-001'),
    (SELECT id FROM usages WHERE usage_name='Usage A'),
    (SELECT id FROM materials WHERE material_code='M-003'),
    'PIR updated to reflect 2026 framework agreement', 'SuperAdmin', 'REJECTED',
    '2026-08-18 11:00:00', '2026-08-19 16:00:00'),

-- ===== W4: Aug 20 - Aug 27 =====
('BOM-CR-A28', 'Enable fixed-price indicator for standard costing', 'Minor Change', '2026-09-03', 'Low',
    'Standard costing policy update',
    (SELECT id FROM parts WHERE part_number='P-002'),
    (SELECT id FROM usages WHERE usage_name='Usage B'),
    (SELECT id FROM materials WHERE material_code='M-004'),
    'Fixed-price flag set for quarterly standard cost run', 'user1', 'APPROVED',
    '2026-08-21 09:00:00', '2026-08-25 12:00:00'),

('BOM-CR-A29', 'Add classification characteristic COLOUR', 'BOM Change Request', '2026-09-05', 'Medium',
    'Product search optimisation',
    (SELECT id FROM parts WHERE part_number='P-001'),
    (SELECT id FROM usages WHERE usage_name='Usage A'),
    (SELECT id FROM materials WHERE material_code='M-005'),
    'COLOUR classification characteristic added to BOM header', 'SuperAdmin', 'SUBMITTED',
    '2026-08-24 13:00:00', '2026-08-24 13:00:00'),

-- ===== W5: Aug 27 - Sep 03 =====
('BOM-CR-A30', 'Change issue storage location to SLoc-0003', 'Minor Change', '2026-09-08', 'Low',
    'Warehouse restructuring Q3',
    (SELECT id FROM parts WHERE part_number='P-002'),
    (SELECT id FROM usages WHERE usage_name='Usage B'),
    (SELECT id FROM materials WHERE material_code='M-006'),
    'Issue SLoc changed from 0001 to 0003 post warehouse move', 'user1', 'APPROVED',
    '2026-08-28 10:00:00', '2026-08-30 15:00:00'),

('BOM-CR-A31', 'Sort BOM components alphabetically', 'BOM Change Request', '2026-09-10', 'Medium',
    'Readability and maintainability improvement',
    (SELECT id FROM parts WHERE part_number='P-001'),
    (SELECT id FROM usages WHERE usage_name='Usage A'),
    (SELECT id FROM materials WHERE material_code='M-007'),
    'All BOM line items re-sorted alphabetically', 'SuperAdmin', 'SUBMITTED',
    '2026-08-31 09:30:00', '2026-08-31 09:30:00'),

-- ===== W6: Sep 03 - Sep 10 =====
('BOM-CR-A32', 'Create production version 02 for new campaign', 'Major Change', '2026-09-15', 'High',
    'New production campaign setup',
    (SELECT id FROM parts WHERE part_number='P-002'),
    (SELECT id FROM usages WHERE usage_name='Usage B'),
    (SELECT id FROM materials WHERE material_code='M-008'),
    'Production version 02 activated for Sep-Dec campaign', 'user1', 'APPROVED',
    '2026-09-04 09:00:00', '2026-09-07 11:00:00'),

('BOM-CR-A33', 'Delete superseded BOM revision', 'Minor Change', '2026-09-18', 'Low',
    'Version control housekeeping',
    (SELECT id FROM parts WHERE part_number='P-001'),
    (SELECT id FROM usages WHERE usage_name='Usage A'),
    (SELECT id FROM materials WHERE material_code='M-009'),
    'Superseded BOM revision archived and deleted', 'SuperAdmin', 'REJECTED',
    '2026-09-05 11:00:00', '2026-09-08 14:00:00'),

('BOM-CR-A34', 'Flag bulk materials on selected BOM lines', 'BOM Change Request', '2026-09-20', 'Medium',
    'MRP net-requirements optimisation',
    (SELECT id FROM parts WHERE part_number='P-002'),
    (SELECT id FROM usages WHERE usage_name='Usage B'),
    (SELECT id FROM materials WHERE material_code='M-010'),
    'Bulk material flag set on consumable line items', 'user1', 'SUBMITTED',
    '2026-09-08 10:30:00', '2026-09-08 10:30:00');


-- ============================================================
-- 3. Material Change Requests  (Material Trends + CR Throughput)
-- ============================================================
INSERT IGNORE INTO material_change_requests
    (request_id, material_id, material_number, material_name,
     material_type_id, material_group_id, unit_of_measure_id,
     description, reason_for_change, submitted_by, status,
     created_at, updated_at)
VALUES

-- April
('MAT-CR-B01',
    (SELECT id FROM materials WHERE material_code='M-001'), 'M-001', 'Material One',
    (SELECT id FROM material_types  WHERE type_name='Raw Material'),
    (SELECT id FROM material_groups WHERE group_name='Electronics'),
    (SELECT id FROM unit_of_measure WHERE uom_code='KG'),
    'Upgrade material grade to Class A', 'Supplier quality audit finding',
    'SuperAdmin', 'APPROVED', '2026-04-06 09:00:00', '2026-04-09 14:00:00'),

('MAT-CR-B02',
    (SELECT id FROM materials WHERE material_code='M-002'), 'M-002', 'Material Two',
    (SELECT id FROM material_types  WHERE type_name='Finished Good'),
    (SELECT id FROM material_groups WHERE group_name='Mechanical'),
    (SELECT id FROM unit_of_measure WHERE uom_code='PCS'),
    'Redesign packaging for new market requirements', 'Customer feedback Q1',
    'user1', 'APPROVED', '2026-04-12 10:30:00', '2026-04-16 11:00:00'),

('MAT-CR-B03',
    (SELECT id FROM materials WHERE material_code='M-003'), 'M-003', 'Material Three',
    (SELECT id FROM material_types  WHERE type_name='Spare Part'),
    (SELECT id FROM material_groups WHERE group_name='Packaging'),
    (SELECT id FROM unit_of_measure WHERE uom_code='LTR'),
    'Reduce minimum order quantity from 500 to 250', 'Inventory optimisation',
    'SuperAdmin', 'SUBMITTED', '2026-04-20 13:00:00', '2026-04-20 13:00:00'),

-- May
('MAT-CR-B04',
    (SELECT id FROM materials WHERE material_code='M-004'), 'M-004', 'Material Four',
    (SELECT id FROM material_types  WHERE type_name='Semi-finished Good'),
    (SELECT id FROM material_groups WHERE group_name='Consumables'),
    (SELECT id FROM unit_of_measure WHERE uom_code='MTR'),
    'Update safety data sheet reference', 'Annual SDS review',
    'user1', 'APPROVED', '2026-05-05 09:00:00', '2026-05-09 15:30:00'),

('MAT-CR-B05',
    (SELECT id FROM materials WHERE material_code='M-005'), 'M-005', 'Material Five',
    (SELECT id FROM material_types  WHERE type_name='Raw Material'),
    (SELECT id FROM material_groups WHERE group_name='Mechanical'),
    (SELECT id FROM unit_of_measure WHERE uom_code='SET'),
    'Change storage conditions to temperature-controlled', 'Quality requirement',
    'SuperAdmin', 'APPROVED', '2026-05-12 11:00:00', '2026-05-15 10:00:00'),

('MAT-CR-B06',
    (SELECT id FROM materials WHERE material_code='M-006'), 'M-006', 'Material Six',
    (SELECT id FROM material_types  WHERE type_name='Finished Good'),
    (SELECT id FROM material_groups WHERE group_name='Electronics'),
    (SELECT id FROM unit_of_measure WHERE uom_code='BOX'),
    'Add hazardous goods classification', 'Transport regulation update',
    'user1', 'REJECTED', '2026-05-20 14:00:00', '2026-05-23 16:00:00'),

('MAT-CR-B07',
    (SELECT id FROM materials WHERE material_code='M-007'), 'M-007', 'Material Seven',
    (SELECT id FROM material_types  WHERE type_name='Spare Part'),
    (SELECT id FROM material_groups WHERE group_name='Packaging'),
    (SELECT id FROM unit_of_measure WHERE uom_code='KG'),
    'Update country of origin to Vietnam', 'Supply base change',
    'SuperAdmin', 'SUBMITTED', '2026-05-27 08:30:00', '2026-05-27 08:30:00'),

-- June
('MAT-CR-B08',
    (SELECT id FROM materials WHERE material_code='M-008'), 'M-008', 'Material Eight',
    (SELECT id FROM material_types  WHERE type_name='Semi-finished Good'),
    (SELECT id FROM material_groups WHERE group_name='Electronics'),
    (SELECT id FROM unit_of_measure WHERE uom_code='PCS'),
    'Reclassify material group from Electronics to Mechanical', 'Product line restructuring',
    'user1', 'APPROVED', '2026-06-03 10:00:00', '2026-06-06 13:00:00'),

('MAT-CR-B09',
    (SELECT id FROM materials WHERE material_code='M-009'), 'M-009', 'Material Nine',
    (SELECT id FROM material_types  WHERE type_name='Raw Material'),
    (SELECT id FROM material_groups WHERE group_name='Consumables'),
    (SELECT id FROM unit_of_measure WHERE uom_code='LTR'),
    'Add RoHS compliance flag', 'Environmental compliance drive',
    'SuperAdmin', 'APPROVED', '2026-06-10 09:30:00', '2026-06-13 14:30:00'),

('MAT-CR-B10',
    (SELECT id FROM materials WHERE material_code='M-010'), 'M-010', 'Material Ten',
    (SELECT id FROM material_types  WHERE type_name='Finished Good'),
    (SELECT id FROM material_groups WHERE group_name='Mechanical'),
    (SELECT id FROM unit_of_measure WHERE uom_code='MTR'),
    'Update standard price after BOM cost rollup', 'Quarterly cost review',
    'user1', 'SUBMITTED', '2026-06-25 11:00:00', '2026-06-25 11:00:00'),

-- July
('MAT-CR-B11',
    (SELECT id FROM materials WHERE material_code='M-011'), 'M-011', 'Material Eleven',
    (SELECT id FROM material_types  WHERE type_name='Spare Part'),
    (SELECT id FROM material_groups WHERE group_name='Electronics'),
    (SELECT id FROM unit_of_measure WHERE uom_code='SET'),
    'Extend material validity to December 2026', 'Long-term contract renewal',
    'SuperAdmin', 'APPROVED', '2026-07-07 10:00:00', '2026-07-10 15:00:00'),

('MAT-CR-B12',
    (SELECT id FROM materials WHERE material_code='M-012'), 'M-012', 'Material Twelve',
    (SELECT id FROM material_types  WHERE type_name='Semi-finished Good'),
    (SELECT id FROM material_groups WHERE group_name='Packaging'),
    (SELECT id FROM unit_of_measure WHERE uom_code='BOX'),
    'Add alternate UOM conversion factor', 'Logistics packaging change',
    'user1', 'APPROVED', '2026-07-16 09:00:00', '2026-07-19 12:00:00'),

-- W2
('MAT-CR-B13',
    (SELECT id FROM materials WHERE material_code='M-001'), 'M-001', 'Material One',
    (SELECT id FROM material_types  WHERE type_name='Raw Material'),
    (SELECT id FROM material_groups WHERE group_name='Electronics'),
    (SELECT id FROM unit_of_measure WHERE uom_code='KG'),
    'Update inspection level to enhanced', 'Supplier corrective action',
    'SuperAdmin', 'APPROVED', '2026-08-07 09:00:00', '2026-08-11 10:00:00'),

-- W4
('MAT-CR-B14',
    (SELECT id FROM materials WHERE material_code='M-002'), 'M-002', 'Material Two',
    (SELECT id FROM material_types  WHERE type_name='Finished Good'),
    (SELECT id FROM material_groups WHERE group_name='Mechanical'),
    (SELECT id FROM unit_of_measure WHERE uom_code='PCS'),
    'Add batch management requirement', 'Traceability compliance',
    'user1', 'REJECTED', '2026-08-21 10:30:00', '2026-08-24 14:00:00'),

-- W6
('MAT-CR-B15',
    (SELECT id FROM materials WHERE material_code='M-003'), 'M-003', 'Material Three',
    (SELECT id FROM material_types  WHERE type_name='Spare Part'),
    (SELECT id FROM material_groups WHERE group_name='Packaging'),
    (SELECT id FROM unit_of_measure WHERE uom_code='LTR'),
    'Update supplier evaluation score threshold', 'Annual vendor review',
    'SuperAdmin', 'SUBMITTED', '2026-09-06 09:00:00', '2026-09-06 09:00:00');


-- ============================================================
-- 4. Vendors  (Vendor Onboarding Trends + CR Throughput)
--    APPROVED = counts on the approved trend line
--    PENDING  = counts on the created/submitted line
--    REJECTED = counts on the rejected bars
-- ============================================================
INSERT IGNORE INTO vendors
    (vendor_number, vendor_name, vendor_short_name, region, address, language,
     tax_id, reconciliation_account, payment_terms, bank_key, bank_account_number,
     iban, purchasing_organization, order_currency, incoterms, minimum_order_value,
     vendor_evaluation_score, compliance_status,
     vendor_type_id, country_id, currency_id,
     reason_for_change, submitted_by, status, is_active,
     created_at, updated_at)
VALUES
-- April
('V-B01','TechSource Global',    'TSG',  'APAC','12 Industrial Park, Chennai',   'EN','TAX-B01','REC-B01','NET30','BK-B01','ACC-B01','IBAN-B01','PO-B01','USD','FOB', 8000, 87.5,'Compliant',
    (SELECT id FROM vendor_types WHERE type_name='International'),
    (SELECT id FROM countries WHERE country_code='IN'),
    (SELECT id FROM currencies WHERE currency_code='INR'),
    'Initial onboarding','SuperAdmin','APPROVED',true,
    '2026-04-07 10:00:00','2026-04-10 14:00:00'),

('V-B02','PrimeParts Ltd',       'PPL',  'EMEA','88 Commerce Lane, London',      'EN','TAX-B02','REC-B02','NET45','BK-B02','ACC-B02','IBAN-B02','PO-B02','GBP','CIF',12000, 91.0,'Compliant',
    (SELECT id FROM vendor_types WHERE type_name='International'),
    (SELECT id FROM countries WHERE country_code='US'),
    (SELECT id FROM currencies WHERE currency_code='USD'),
    'New preferred supplier','user1','APPROVED',true,
    '2026-04-15 09:30:00','2026-04-18 11:00:00'),

-- May
('V-B03','EcoMaterials Co',      'EMC',  'APAC','45 Green Ave, Pune',            'EN','TAX-B03','REC-B03','NET30','BK-B03','ACC-B03','IBAN-B03','PO-B03','INR','DDP', 5000, 82.0,'Compliant',
    (SELECT id FROM vendor_types WHERE type_name='Local'),
    (SELECT id FROM countries WHERE country_code='IN'),
    (SELECT id FROM currencies WHERE currency_code='INR'),
    'Sustainability programme vendor','SuperAdmin','APPROVED',true,
    '2026-05-06 10:00:00','2026-05-09 15:00:00'),

('V-B04','GlobalCast Inc',       'GCI',  'EMEA','200 Trade Blvd, Frankfurt',     'EN','TAX-B04','REC-B04','NET60','BK-B04','ACC-B04','IBAN-B04','PO-B04','EUR','EXW',20000, 88.5,'Compliant',
    (SELECT id FROM vendor_types WHERE type_name='International'),
    (SELECT id FROM countries WHERE country_code='US'),
    (SELECT id FROM currencies WHERE currency_code='USD'),
    'Strategic partnership agreement','user1','REJECTED',true,
    '2026-05-20 11:00:00','2026-05-23 16:00:00'),

-- June
('V-B05','Alloy Dynamics',       'ADyn', 'APAC','30 Metallurgy Rd, Jamshedpur',  'EN','TAX-B05','REC-B05','NET30','BK-B05','ACC-B05','IBAN-B05','PO-B05','INR','FOB', 9000, 79.0,'Non-Compliant',
    (SELECT id FROM vendor_types WHERE type_name='Local'),
    (SELECT id FROM countries WHERE country_code='IN'),
    (SELECT id FROM currencies WHERE currency_code='INR'),
    'Conditional approval pending compliance','SuperAdmin','PENDING',true,
    '2026-06-04 09:00:00','2026-06-04 09:00:00'),

('V-B06','NovaPack Solutions',   'NPS',  'EMEA','17 Packaging St, Rotterdam',    'EN','TAX-B06','REC-B06','NET45','BK-B06','ACC-B06','IBAN-B06','PO-B06','EUR','DAP',15000, 93.5,'Compliant',
    (SELECT id FROM vendor_types WHERE type_name='International'),
    (SELECT id FROM countries WHERE country_code='US'),
    (SELECT id FROM currencies WHERE currency_code='USD'),
    'Packaging specialist Q3 project','user1','APPROVED',true,
    '2026-06-12 10:30:00','2026-06-16 14:00:00'),

-- July
('V-B07','SwiftLogistics Corp',  'SLC',  'APAC','55 Freight Nagar, Nhava Sheva', 'EN','TAX-B07','REC-B07','NET30','BK-B07','ACC-B07','IBAN-B07','PO-B07','USD','CFR', 7000, 85.0,'Compliant',
    (SELECT id FROM vendor_types WHERE type_name='Local'),
    (SELECT id FROM countries WHERE country_code='IN'),
    (SELECT id FROM currencies WHERE currency_code='INR'),
    'Freight consolidation partner','SuperAdmin','APPROVED',true,
    '2026-07-08 09:30:00','2026-07-11 13:00:00'),

('V-B08','Precision Forge Ltd',  'PFL',  'EMEA','101 Industrial Blvd, Stuttgart','EN','TAX-B08','REC-B08','NET60','BK-B08','ACC-B08','IBAN-B08','PO-B08','EUR','FCA',25000, 96.0,'Compliant',
    (SELECT id FROM vendor_types WHERE type_name='International'),
    (SELECT id FROM countries WHERE country_code='US'),
    (SELECT id FROM currencies WHERE currency_code='USD'),
    'Tier-1 precision parts supplier','user1','APPROVED',true,
    '2026-07-22 10:00:00','2026-07-25 15:30:00'),

-- W2
('V-B09','GreenChem Pvt Ltd',    'GCP',  'APAC','22 Chemical Zone, Vapi',        'EN','TAX-B09','REC-B09','NET30','BK-B09','ACC-B09','IBAN-B09','PO-B09','INR','DDP', 4000, 77.0,'Non-Compliant',
    (SELECT id FROM vendor_types WHERE type_name='Local'),
    (SELECT id FROM countries WHERE country_code='IN'),
    (SELECT id FROM currencies WHERE currency_code='INR'),
    'Chemical supplier compliance under review','SuperAdmin','PENDING',true,
    '2026-08-08 09:00:00','2026-08-08 09:00:00'),

('V-B10','FastFix Components',   'FFC',  'EMEA','66 Parts Ave, Warsaw',          'EN','TAX-B10','REC-B10','NET45','BK-B10','ACC-B10','IBAN-B10','PO-B10','EUR','CIP',11000, 89.0,'Compliant',
    (SELECT id FROM vendor_types WHERE type_name='International'),
    (SELECT id FROM countries WHERE country_code='US'),
    (SELECT id FROM currencies WHERE currency_code='USD'),
    'New approved supplier for fasteners','user1','APPROVED',true,
    '2026-08-11 10:00:00','2026-08-13 12:00:00'),

-- W4
('V-B11','SmartSeal Industries', 'SSI',  'APAC','9 Seal Park, Coimbatore',       'EN','TAX-B11','REC-B11','NET30','BK-B11','ACC-B11','IBAN-B11','PO-B11','INR','FOB', 6500, 84.0,'Compliant',
    (SELECT id FROM vendor_types WHERE type_name='Local'),
    (SELECT id FROM countries WHERE country_code='IN'),
    (SELECT id FROM currencies WHERE currency_code='INR'),
    'Sealing components annual review','SuperAdmin','APPROVED',true,
    '2026-08-22 09:00:00','2026-08-25 14:00:00'),

-- W6
('V-B12','Atlas Hardware GmbH',  'AHG',  'EMEA','33 Hardware Str, Munich',       'EN','TAX-B12','REC-B12','NET60','BK-B12','ACC-B12','IBAN-B12','PO-B12','EUR','EXW',18000, 91.5,'Compliant',
    (SELECT id FROM vendor_types WHERE type_name='International'),
    (SELECT id FROM countries WHERE country_code='US'),
    (SELECT id FROM currencies WHERE currency_code='USD'),
    'New preferred hardware supplier EMEA','user1','PENDING',true,
    '2026-09-05 10:00:00','2026-09-05 10:00:00');
