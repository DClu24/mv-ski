import { z } from 'zod';

// Revenue Center validators
export const createRevenueCenterSchema = z.object({
  departmentId: z.number(),
  code: z.string().max(10),
  name: z.string().max(100),
  isActive: z.boolean().optional(),
});

// Menu validators
export const createMenuSchema = z.object({
  name: z.string().max(100),
  isActive: z.boolean().optional(),
  effectiveStart: z.string().optional(),
  effectiveEnd: z.string().optional(),
});

export const updateMenuSchema = z.object({
  name: z.string().max(100).optional(),
  isActive: z.boolean().optional(),
  effectiveStart: z.string().optional(),
  effectiveEnd: z.string().optional(),
});

// Menu Item validators
export const createMenuItemSchema = z.object({
  sku: z.string().max(50),
  name: z.string().max(100),
  category: z.string().max(50).optional(),
  price: z.number().positive(),
  taxable: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export const updateMenuItemSchema = z.object({
  sku: z.string().max(50).optional(),
  name: z.string().max(100).optional(),
  category: z.string().max(50).optional(),
  price: z.number().positive().optional(),
  taxable: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

// Order validators
export const createOrderSchema = z.object({
  revenueCenterId: z.number(),
  orderType: z.enum(['dine_in', 'takeout', 'bar', 'counter']),
  notes: z.string().optional(),
});

export const addOrderItemSchema = z.object({
  menuItemId: z.number(),
  qty: z.number().int().positive(),
});

export const updateOrderItemSchema = z.object({
  qty: z.number().int().positive(),
});

// Payment validators
export const createPaymentSchema = z.object({
  method: z.enum(['cash', 'card', 'gift_card', 'comp', 'house_charge']),
  amount: z.number().nonnegative(), // Changed from .positive() to allow $0 comp payments
  tip: z.number().nonnegative().optional(),
  refCode: z.string().max(100).optional(),
});

// Daily Close validators
export const dailyCloseSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  revenueCenterId: z.number(),
});

// Profit Dashboard validators
export const profitQuerySchema = z.object({
  start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  end: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
