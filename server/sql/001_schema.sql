-- Mount Vesuvius F&B Ops - Database Schema
-- MySQL 8.0+

-- ============================================================================
-- SHARED LAYER: Core tables for multi-department system
-- ============================================================================

CREATE TABLE IF NOT EXISTS departments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(10) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS revenue_centers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  department_id INT NOT NULL,
  code VARCHAR(10) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (department_id) REFERENCES departments(id),
  INDEX idx_department (department_id),
  INDEX idx_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS accounts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(20) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  type ENUM('asset', 'liability', 'equity', 'revenue', 'cogs', 'expense') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_code (code),
  INDEX idx_type (type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS journal_entries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  entry_date DATE NOT NULL,
  memo TEXT,
  source_module VARCHAR(50),
  source_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_entry_date (entry_date),
  INDEX idx_source (source_module, source_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS journal_lines (
  id INT AUTO_INCREMENT PRIMARY KEY,
  journal_entry_id INT NOT NULL,
  department_id INT,
  revenue_center_id INT,
  account_id INT NOT NULL,
  debit DECIMAL(12, 2) DEFAULT 0.00,
  credit DECIMAL(12, 2) DEFAULT 0.00,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (journal_entry_id) REFERENCES journal_entries(id),
  FOREIGN KEY (department_id) REFERENCES departments(id),
  FOREIGN KEY (revenue_center_id) REFERENCES revenue_centers(id),
  FOREIGN KEY (account_id) REFERENCES accounts(id),
  INDEX idx_journal_entry (journal_entry_id),
  INDEX idx_department (department_id),
  INDEX idx_revenue_center (revenue_center_id),
  INDEX idx_account (account_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- F&B OPERATIONAL LAYER
-- ============================================================================

CREATE TABLE IF NOT EXISTS fnb_menus (
  id INT AUTO_INCREMENT PRIMARY KEY,
  revenue_center_id INT NOT NULL,
  name VARCHAR(100) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  effective_start DATE,
  effective_end DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (revenue_center_id) REFERENCES revenue_centers(id),
  INDEX idx_revenue_center (revenue_center_id),
  INDEX idx_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS fnb_menu_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  menu_id INT NOT NULL,
  sku VARCHAR(50) NOT NULL,
  name VARCHAR(100) NOT NULL,
  category VARCHAR(50),
  price DECIMAL(10, 2) NOT NULL,
  taxable BOOLEAN DEFAULT TRUE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (menu_id) REFERENCES fnb_menus(id),
  INDEX idx_menu (menu_id),
  INDEX idx_sku (sku),
  INDEX idx_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS fnb_orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  revenue_center_id INT NOT NULL,
  order_number VARCHAR(50) NOT NULL UNIQUE,
  order_type ENUM('dine_in', 'takeout', 'bar', 'counter') NOT NULL,
  status ENUM('open', 'paid', 'voided', 'refunded') DEFAULT 'open',
  opened_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  closed_at TIMESTAMP NULL,
  subtotal DECIMAL(12, 2) DEFAULT 0.00,
  tax DECIMAL(12, 2) DEFAULT 0.00,
  tip DECIMAL(12, 2) DEFAULT 0.00,
  total DECIMAL(12, 2) DEFAULT 0.00,
  notes TEXT,
  FOREIGN KEY (revenue_center_id) REFERENCES revenue_centers(id),
  INDEX idx_revenue_center (revenue_center_id),
  INDEX idx_order_number (order_number),
  INDEX idx_status (status),
  INDEX idx_opened_at (opened_at),
  INDEX idx_closed_at (closed_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS fnb_order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  menu_item_id INT NOT NULL,
  qty INT NOT NULL DEFAULT 1,
  unit_price DECIMAL(10, 2) NOT NULL,
  line_total DECIMAL(12, 2) NOT NULL,
  status ENUM('active', 'voided', 'comped', 'refunded') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES fnb_orders(id),
  FOREIGN KEY (menu_item_id) REFERENCES fnb_menu_items(id),
  INDEX idx_order (order_id),
  INDEX idx_menu_item (menu_item_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS fnb_payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  method ENUM('cash', 'card', 'gift_card', 'comp', 'house_charge') NOT NULL,
  amount DECIMAL(12, 2) NOT NULL,
  paid_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  ref_code VARCHAR(100),
  FOREIGN KEY (order_id) REFERENCES fnb_orders(id),
  INDEX idx_order (order_id),
  INDEX idx_paid_at (paid_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- ORDER NUMBER SEQUENCE TRACKING
-- ============================================================================

CREATE TABLE IF NOT EXISTS fnb_order_sequences (
  revenue_center_id INT NOT NULL,
  year INT NOT NULL,
  last_sequence INT NOT NULL DEFAULT 0,
  PRIMARY KEY (revenue_center_id, year),
  FOREIGN KEY (revenue_center_id) REFERENCES revenue_centers(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
