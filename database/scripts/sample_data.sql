USE alphaxine_mdg;

-- ============================================================
-- Sample Data: countries
-- ============================================================
DELETE FROM vendors;
DELETE FROM countries;
INSERT INTO countries (id, country_code, country_name, is_active) VALUES 
(1, 'IN', 'India', 1),
(2, 'US', 'USA', 1);

-- ============================================================
-- Sample Data: currencies
-- ============================================================
DELETE FROM currencies;
INSERT INTO currencies (id, currency_code, currency_name, symbol, is_active) VALUES 
(1, 'INR', 'Rupee', '₹', 1),
(2, 'USD', 'US Dollar', '$', 1);

INSERT IGNORE INTO material_types (type_name, description, is_active) VALUES
('Raw Material', 'Basic raw material for production', 1),
('Finished Good', 'Ready-to-ship finished product', 1),
('Spare Part', 'Replacement parts for maintenance', 1),
('Semi-finished Good', 'Intermediate product in production process', 1);

INSERT IGNORE INTO material_groups (group_name, description, is_active) VALUES
('Electronics', 'Electronic components and assemblies', 1),
('Mechanical', 'Mechanical parts and components', 1),
('Packaging', 'Packaging materials and supplies', 1),
('Consumables', 'Single-use consumable materials', 1);

INSERT IGNORE INTO unit_of_measure (uom_code, uom_name, description, is_active) VALUES
('KG', 'Kilogram', 'Weight measurement', 1),
('LTR', 'Liter', 'Volume measurement', 1),
('PCS', 'Pieces', 'Count measurement', 1),
('MTR', 'Meter', 'Length measurement', 1),
('SET', 'Set', 'Bundle or assembly', 1),
('BOX', 'Box', 'Container quantity', 1);
