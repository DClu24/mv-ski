/**
 * Shared TypeScript types for the server
 * These match the database schema and API contracts
 */

// Revenue Center Types
export interface RevenueCenter {
  id: number;
  department_id: number;
  code: string;
  name: string;
  is_active: boolean;
  department_code?: string;
  department_name?: string;
}

// Menu Types
export interface Menu {
  id: number;
  revenue_center_id: number;
  name: string;
  is_active: boolean;
  effective_start: string | null;
  effective_end: string | null;
  created_at: string;
}

export interface MenuItem {
  id: number;
  menu_id: number;
  sku: string;
  name: string;
  category: string | null;
  price: number;
  taxable: boolean;
  is_active: boolean;
  created_at: string;
}

// Order Types
export interface Order {
  id: number;
  revenue_center_id: number;
  order_number: string;
  order_type: 'dine_in' | 'takeout' | 'bar' | 'counter';
  status: 'open' | 'paid' | 'voided' | 'refunded';
  opened_at: string;
  closed_at: string | null;
  subtotal: number;
  tax: number;
  tip: number;
  total: number;
  notes: string | null;
  revenue_center_code?: string;
  revenue_center_name?: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  menu_item_id: number;
  qty: number;
  unit_price: number;
  line_total: number;
  status: 'active' | 'voided';
  item_name?: string;
  category?: string | null;
}

export interface Payment {
  id: number;
  order_id: number;
  method: 'cash' | 'card' | 'gift_card' | 'comp' | 'house_charge';
  amount: number;
  tip: number;
  ref_code: string | null;
  processed_at: string;
}

// Financial Types
export interface JournalEntry {
  id: number;
  entry_date: string;
  description: string;
  source_type: 'daily_close' | 'adjustment' | 'correction';
  source_id: number | null;
  created_at: string;
}

export interface JournalEntryLine {
  id: number;
  journal_entry_id: number;
  account_id: number;
  debit: number;
  credit: number;
  description: string | null;
}

// Reporting Types
export interface ProfitByRevenueCenter {
  revenue_center_id: number;
  revenue_center_code: string;
  revenue_center_name: string;
  revenue: number;
  cogs: number;
  expenses: number;
  profit: number;
}

export interface ProfitReport {
  startDate: string;
  endDate: string;
  revenueCenters: ProfitByRevenueCenter[];
}

export interface DailyCloseSummary {
  date: string;
  revenue_center_id: number;
  revenue_center_name: string;
  total_revenue: number;
  total_tax: number;
  total_tips: number;
  order_count: number;
  journal_entry_id: number;
}
