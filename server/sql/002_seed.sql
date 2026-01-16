-- Mount Vesuvius F&B Ops - Seed Data

-- ============================================================================
-- DEPARTMENTS
-- ============================================================================

INSERT INTO departments (code, name) VALUES
('FNB', 'Food & Beverage');

-- ============================================================================
-- REVENUE CENTERS
-- ============================================================================

INSERT INTO revenue_centers (department_id, code, name, is_active) VALUES
(1, 'PUB', 'The Pub', TRUE),
(1, 'REST', 'The Restaurant', TRUE),
(1, 'CAF', 'The Cafeteria', TRUE);

-- ============================================================================
-- CHART OF ACCOUNTS
-- ============================================================================

INSERT INTO accounts (code, name, type) VALUES
-- Assets
('1000', 'Cash/Clearing', 'asset'),
('1100', 'Card Receivable', 'asset'),

-- Liabilities
('2000', 'Sales Tax Payable', 'liability'),
('2100', 'Tips Payable', 'liability'),

-- Revenue
('4000', 'F&B Sales Revenue', 'revenue'),
('4100', 'Tips Revenue', 'revenue'),

-- Cost of Goods Sold
('5000', 'F&B COGS', 'cogs'),

-- Expenses
('6100', 'F&B Labor', 'expense'),
('6200', 'F&B Supplies', 'expense');

-- ============================================================================
-- F&B MENUS
-- ============================================================================

-- The Pub Menu
INSERT INTO fnb_menus (revenue_center_id, name, is_active, effective_start) VALUES
(1, 'Pub Main Menu', TRUE, '2026-01-01');

SET @pub_menu_id = LAST_INSERT_ID();

INSERT INTO fnb_menu_items (menu_id, sku, name, category, price, taxable, is_active) VALUES
-- Drinks
(@pub_menu_id, 'PUB-BEER-001', 'Craft IPA', 'Beer', 8.50, TRUE, TRUE),
(@pub_menu_id, 'PUB-BEER-002', 'Lager', 'Beer', 7.00, TRUE, TRUE),
(@pub_menu_id, 'PUB-WINE-001', 'House Red Wine', 'Wine', 9.00, TRUE, TRUE),
(@pub_menu_id, 'PUB-WINE-002', 'House White Wine', 'Wine', 9.00, TRUE, TRUE),
(@pub_menu_id, 'PUB-COCK-001', 'Old Fashioned', 'Cocktail', 12.00, TRUE, TRUE),
(@pub_menu_id, 'PUB-COCK-002', 'Margarita', 'Cocktail', 11.00, TRUE, TRUE),
-- Food
(@pub_menu_id, 'PUB-FOOD-001', 'Fish & Chips', 'Entree', 16.50, TRUE, TRUE),
(@pub_menu_id, 'PUB-FOOD-002', 'Burger & Fries', 'Entree', 15.00, TRUE, TRUE),
(@pub_menu_id, 'PUB-FOOD-003', 'Wings (12pc)', 'Appetizer', 14.00, TRUE, TRUE),
(@pub_menu_id, 'PUB-FOOD-004', 'Nachos', 'Appetizer', 12.00, TRUE, TRUE),
(@pub_menu_id, 'PUB-FOOD-005', 'Caesar Salad', 'Salad', 11.00, TRUE, TRUE);

-- The Restaurant Menu
INSERT INTO fnb_menus (revenue_center_id, name, is_active, effective_start) VALUES
(2, 'Restaurant Dinner Menu', TRUE, '2026-01-01');

SET @rest_menu_id = LAST_INSERT_ID();

INSERT INTO fnb_menu_items (menu_id, sku, name, category, price, taxable, is_active) VALUES
-- Appetizers
(@rest_menu_id, 'REST-APP-001', 'Shrimp Cocktail', 'Appetizer', 18.00, TRUE, TRUE),
(@rest_menu_id, 'REST-APP-002', 'Caprese Salad', 'Appetizer', 14.00, TRUE, TRUE),
(@rest_menu_id, 'REST-APP-003', 'French Onion Soup', 'Soup', 12.00, TRUE, TRUE),
-- Entrees
(@rest_menu_id, 'REST-ENT-001', 'Filet Mignon 8oz', 'Entree', 42.00, TRUE, TRUE),
(@rest_menu_id, 'REST-ENT-002', 'Grilled Salmon', 'Entree', 32.00, TRUE, TRUE),
(@rest_menu_id, 'REST-ENT-003', 'Chicken Marsala', 'Entree', 28.00, TRUE, TRUE),
(@rest_menu_id, 'REST-ENT-004', 'Vegetarian Pasta', 'Entree', 24.00, TRUE, TRUE),
(@rest_menu_id, 'REST-ENT-005', 'Ribeye 12oz', 'Entree', 48.00, TRUE, TRUE),
-- Desserts
(@rest_menu_id, 'REST-DES-001', 'Tiramisu', 'Dessert', 10.00, TRUE, TRUE),
(@rest_menu_id, 'REST-DES-002', 'Chocolate Lava Cake', 'Dessert', 11.00, TRUE, TRUE),
-- Beverages
(@rest_menu_id, 'REST-BEV-001', 'Sparkling Water', 'Beverage', 5.00, TRUE, TRUE),
(@rest_menu_id, 'REST-BEV-002', 'Premium Wine (Bottle)', 'Wine', 55.00, TRUE, TRUE);

-- The Cafeteria Menu
INSERT INTO fnb_menus (revenue_center_id, name, is_active, effective_start) VALUES
(3, 'Cafeteria All-Day Menu', TRUE, '2026-01-01');

SET @caf_menu_id = LAST_INSERT_ID();

INSERT INTO fnb_menu_items (menu_id, sku, name, category, price, taxable, is_active) VALUES
-- Breakfast
(@caf_menu_id, 'CAF-BRK-001', 'Breakfast Burrito', 'Breakfast', 8.50, TRUE, TRUE),
(@caf_menu_id, 'CAF-BRK-002', 'Pancake Stack', 'Breakfast', 7.00, TRUE, TRUE),
(@caf_menu_id, 'CAF-BRK-003', 'Omelette Station', 'Breakfast', 9.50, TRUE, TRUE),
-- Lunch
(@caf_menu_id, 'CAF-LUN-001', 'Sandwich Combo', 'Lunch', 11.00, TRUE, TRUE),
(@caf_menu_id, 'CAF-LUN-002', 'Soup & Salad', 'Lunch', 9.50, TRUE, TRUE),
(@caf_menu_id, 'CAF-LUN-003', 'Daily Special', 'Lunch', 12.50, TRUE, TRUE),
(@caf_menu_id, 'CAF-LUN-004', 'Pizza Slice', 'Lunch', 4.50, TRUE, TRUE),
-- Snacks
(@caf_menu_id, 'CAF-SNK-001', 'Pastry', 'Snack', 3.50, TRUE, TRUE),
(@caf_menu_id, 'CAF-SNK-002', 'Fruit Cup', 'Snack', 4.00, TRUE, TRUE),
-- Beverages
(@caf_menu_id, 'CAF-BEV-001', 'Coffee', 'Beverage', 2.50, TRUE, TRUE),
(@caf_menu_id, 'CAF-BEV-002', 'Soft Drink', 'Beverage', 2.00, TRUE, TRUE),
(@caf_menu_id, 'CAF-BEV-003', 'Juice', 'Beverage', 3.00, TRUE, TRUE);
