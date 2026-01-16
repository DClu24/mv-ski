import { Router, Request, Response, NextFunction } from 'express';
import pool from '../db';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import {
  createOrderSchema,
  addOrderItemSchema,
  updateOrderItemSchema,
  createPaymentSchema,
} from '../validators';
import { recalculateOrderTotals, generateOrderNumber } from '../utils/orderUtils';

const router = Router();
const TAX_RATE = parseFloat(process.env.TAX_RATE || '0.08');

// POST /api/orders
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = createOrderSchema.parse(req.body);
    const orderNumber = await generateOrderNumber(data.revenueCenterId);

    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO fnb_orders (revenue_center_id, order_number, order_type, notes)
       VALUES (?, ?, ?, ?)`,
      [data.revenueCenterId, orderNumber, data.orderType, data.notes || null]
    );

    const [newOrder] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM fnb_orders WHERE id = ?`,
      [result.insertId]
    );

    res.status(201).json(newOrder[0]);
  } catch (error) {
    next(error);
  }
});

// GET /api/orders?revenueCenterId=&status=open
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { revenueCenterId, status } = req.query;

    let query = `SELECT * FROM fnb_orders WHERE 1=1`;
    const params: any[] = [];

    if (revenueCenterId) {
      query += ` AND revenue_center_id = ?`;
      params.push(parseInt(revenueCenterId as string));
    }

    if (status) {
      query += ` AND status = ?`;
      params.push(status);
    }

    query += ` ORDER BY opened_at DESC`;

    const [rows] = await pool.query<RowDataPacket[]>(query, params);
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

// GET /api/orders/:orderId
router.get('/:orderId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const orderId = parseInt(req.params.orderId);

    const [orderRows] = await pool.query<RowDataPacket[]>(
      `SELECT o.*, rc.code as revenue_center_code, rc.name as revenue_center_name
       FROM fnb_orders o
       JOIN revenue_centers rc ON o.revenue_center_id = rc.id
       WHERE o.id = ?`,
      [orderId]
    );

    if (orderRows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const [itemRows] = await pool.query<RowDataPacket[]>(
      `SELECT oi.*, mi.name as item_name, mi.sku, mi.category, mi.taxable
       FROM fnb_order_items oi
       JOIN fnb_menu_items mi ON oi.menu_item_id = mi.id
       WHERE oi.order_id = ?
       ORDER BY oi.created_at`,
      [orderId]
    );

    const [paymentRows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM fnb_payments WHERE order_id = ? ORDER BY paid_at`,
      [orderId]
    );

    res.json({
      ...orderRows[0],
      items: itemRows,
      payments: paymentRows,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/orders/:orderId/items
router.post('/:orderId/items', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const orderId = parseInt(req.params.orderId);
    const data = addOrderItemSchema.parse(req.body);

    // Check order status
    const [orderRows] = await pool.query<RowDataPacket[]>(
      `SELECT status FROM fnb_orders WHERE id = ?`,
      [orderId]
    );

    if (orderRows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (orderRows[0].status !== 'open') {
      return res.status(400).json({ error: 'Order is not open' });
    }

    // Get menu item price
    const [itemRows] = await pool.query<RowDataPacket[]>(
      `SELECT price FROM fnb_menu_items WHERE id = ? AND is_active = TRUE`,
      [data.menuItemId]
    );

    if (itemRows.length === 0) {
      return res.status(404).json({ error: 'Menu item not found or inactive' });
    }

    const unitPrice = itemRows[0].price;
    const lineTotal = unitPrice * data.qty;

    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO fnb_order_items (order_id, menu_item_id, qty, unit_price, line_total)
       VALUES (?, ?, ?, ?, ?)`,
      [orderId, data.menuItemId, data.qty, unitPrice, lineTotal]
    );

    const [newItem] = await pool.query<RowDataPacket[]>(
      `SELECT oi.*, mi.name as item_name, mi.sku, mi.category, mi.taxable
       FROM fnb_order_items oi
       JOIN fnb_menu_items mi ON oi.menu_item_id = mi.id
       WHERE oi.id = ?`,
      [result.insertId]
    );

    // Recalculate order totals
    await recalculateOrderTotals(orderId);

    res.status(201).json(newItem[0]);
  } catch (error) {
    next(error);
  }
});

// PATCH /api/orders/:orderId/items/:orderItemId
router.patch('/:orderId/items/:orderItemId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const orderId = parseInt(req.params.orderId);
    const orderItemId = parseInt(req.params.orderItemId);
    const data = updateOrderItemSchema.parse(req.body);

    // Get current item
    const [itemRows] = await pool.query<RowDataPacket[]>(
      `SELECT unit_price FROM fnb_order_items WHERE id = ? AND order_id = ?`,
      [orderItemId, orderId]
    );

    if (itemRows.length === 0) {
      return res.status(404).json({ error: 'Order item not found' });
    }

    const unitPrice = itemRows[0].unit_price;
    const lineTotal = unitPrice * data.qty;

    await pool.query(
      `UPDATE fnb_order_items SET qty = ?, line_total = ? WHERE id = ?`,
      [data.qty, lineTotal, orderItemId]
    );

    const [updatedItem] = await pool.query<RowDataPacket[]>(
      `SELECT oi.*, mi.name as item_name, mi.sku, mi.category, mi.taxable
       FROM fnb_order_items oi
       JOIN fnb_menu_items mi ON oi.menu_item_id = mi.id
       WHERE oi.id = ?`,
      [orderItemId]
    );

    // Recalculate order totals
    await recalculateOrderTotals(orderId);

    res.json(updatedItem[0]);
  } catch (error) {
    next(error);
  }
});

// POST /api/orders/:orderId/payments
router.post('/:orderId/payments', async (req: Request, res: Response, next: NextFunction) => {
  const connection = await pool.getConnection();
  try {
    const orderId = parseInt(req.params.orderId);
    const data = createPaymentSchema.parse(req.body);

    await connection.beginTransaction();

    // Check order status
    const [orderRows] = await connection.query<RowDataPacket[]>(
      `SELECT status FROM fnb_orders WHERE id = ?`,
      [orderId]
    );

    if (orderRows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (orderRows[0].status !== 'open') {
      return res.status(400).json({ error: 'Order is not open' });
    }

    // Get active order items
    const [itemRows] = await connection.query<RowDataPacket[]>(
      `SELECT oi.line_total, mi.taxable
       FROM fnb_order_items oi
       JOIN fnb_menu_items mi ON oi.menu_item_id = mi.id
       WHERE oi.order_id = ? AND oi.status = 'active'`,
      [orderId]
    );

    // Compute totals
    let subtotal = 0;
    let taxableAmount = 0;

    for (const item of itemRows) {
      subtotal += parseFloat(item.line_total);
      if (item.taxable) {
        taxableAmount += parseFloat(item.line_total);
      }
    }

    const tax = Math.round(taxableAmount * TAX_RATE * 100) / 100;
    const tip = data.tip || 0;
    const total = subtotal + tax + tip;

    // Save payment
    await connection.query<ResultSetHeader>(
      `INSERT INTO fnb_payments (order_id, method, amount, ref_code)
       VALUES (?, ?, ?, ?)`,
      [orderId, data.method, data.amount, data.refCode || null]
    );

    // Update order
    await connection.query(
      `UPDATE fnb_orders 
       SET status = 'paid', closed_at = NOW(), subtotal = ?, tax = ?, tip = ?, total = ?
       WHERE id = ?`,
      [subtotal, tax, tip, total, orderId]
    );

    await connection.commit();

    const [updatedOrder] = await connection.query<RowDataPacket[]>(
      `SELECT * FROM fnb_orders WHERE id = ?`,
      [orderId]
    );

    res.json(updatedOrder[0]);
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
});

export default router;
