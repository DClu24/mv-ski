const API_BASE = '/api';

export interface RevenueCenter {
  id: number;
  department_id: number;
  code: string;
  name: string;
  is_active: boolean;
  department_code: string;
  department_name: string;
}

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
  items?: OrderItem[];
  payments?: Payment[];
}

export interface OrderItem {
  id: number;
  order_id: number;
  menu_item_id: number;
  qty: number;
  unit_price: number;
  line_total: number;
  status: 'active' | 'voided' | 'comped' | 'refunded';
  created_at: string;
  item_name?: string;
  sku?: string;
  category?: string;
  taxable?: boolean;
}

export interface Payment {
  id: number;
  order_id: number;
  method: 'cash' | 'card' | 'gift_card' | 'comp' | 'house_charge';
  amount: number;
  paid_at: string;
  ref_code: string | null;
}

export interface DailyCloseSummary {
  success: boolean;
  journalEntryId: number;
  summary: {
    date: string;
    revenueCenterId: number;
    revenueCenter: string;
    ordersCount: number;
    subtotal: number;
    tax: number;
    tip: number;
    total: number;
  };
}

export interface ProfitData {
  startDate: string;
  endDate: string;
  revenueCenters: {
    revenue_center_id: number;
    revenue_center_code: string;
    revenue_center_name: string;
    revenue: number;
    cogs: number;
    expenses: number;
    profit: number;
  }[];
}

class ApiError extends Error {
  constructor(public status: number, message: string, public details?: any) {
    super(message);
    this.name = 'ApiError';
  }
}

async function fetchApi<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new ApiError(response.status, error.error || 'Request failed', error.details);
  }

  return response.json();
}

// Revenue Centers
export const getRevenueCenters = () =>
  fetchApi<RevenueCenter[]>('/revenue-centers');

// Menus
export const getMenusByRevenueCenter = (rcId: number) =>
  fetchApi<Menu[]>(`/revenue-centers/${rcId}/menus`);

export const createMenu = (rcId: number, data: Partial<Menu>) =>
  fetchApi<Menu>(`/revenue-centers/${rcId}/menus`, {
    method: 'POST',
    body: JSON.stringify(data),
  });

export const updateMenu = (menuId: number, data: Partial<Menu>) =>
  fetchApi<Menu>(`/menus/${menuId}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });

export const getMenuItems = (menuId: number) =>
  fetchApi<MenuItem[]>(`/menus/${menuId}/items`);

export const createMenuItem = (menuId: number, data: Partial<MenuItem>) =>
  fetchApi<MenuItem>(`/menus/${menuId}/items`, {
    method: 'POST',
    body: JSON.stringify(data),
  });

export const updateMenuItem = (itemId: number, data: Partial<MenuItem>) =>
  fetchApi<MenuItem>(`/menu-items/${itemId}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });

export const deleteMenuItem = (itemId: number) =>
  fetchApi<void>(`/menu-items/${itemId}`, { method: 'DELETE' });

// Orders
export const createOrder = (data: { revenueCenterId: number; orderType: string; notes?: string }) =>
  fetchApi<Order>('/orders', {
    method: 'POST',
    body: JSON.stringify(data),
  });

export const getOrders = (params: { revenueCenterId?: number; status?: string }) => {
  const query = new URLSearchParams();
  if (params.revenueCenterId) query.set('revenueCenterId', params.revenueCenterId.toString());
  if (params.status) query.set('status', params.status);
  return fetchApi<Order[]>(`/orders?${query}`);
};

export const getOrder = (orderId: number) =>
  fetchApi<Order>(`/orders/${orderId}`);

export const addOrderItem = (orderId: number, data: { menuItemId: number; qty: number }) =>
  fetchApi<OrderItem>(`/orders/${orderId}/items`, {
    method: 'POST',
    body: JSON.stringify(data),
  });

export const updateOrderItem = (orderId: number, itemId: number, data: { qty: number }) =>
  fetchApi<OrderItem>(`/orders/${orderId}/items/${itemId}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });

export const createPayment = (orderId: number, data: { method: string; amount: number; tip?: number; refCode?: string }) =>
  fetchApi<Order>(`/orders/${orderId}/payments`, {
    method: 'POST',
    body: JSON.stringify(data),
  });

// Reporting
export const runDailyClose = (data: { date: string; revenueCenterId: number }) =>
  fetchApi<DailyCloseSummary>('/daily-close', {
    method: 'POST',
    body: JSON.stringify(data),
  });

export const getProfit = (start: string, end: string) =>
  fetchApi<ProfitData>(`/profit?start=${start}&end=${end}`);
