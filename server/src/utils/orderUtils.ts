/**
 * Order utility functions
 * Extracted from routes/orders.ts for better maintainability
 */

import pool from '../db';
import { RowDataPacket } from 'mysql2/promise';

const TAX_RATE = parseFloat(process.env.TAX_RATE || '0.08');

/**
 * Recalculates order totals from order items
 * Updates subtotal, tax, and total in fnb_orders table
 * 
 * @param orderId - The order ID to recalculate
 */
export async function recalculateOrderTotals(orderId: number): Promise<void> {
  // Get all active order items with taxable info
  const [itemRows] = await pool.query<RowDataPacket[]>(
    `SELECT oi.line_total, mi.taxable
     FROM fnb_order_items oi
     JOIN fnb_menu_items mi ON oi.menu_item_id = mi.id
     WHERE oi.order_id = ? AND oi.status = 'active'`,
    [orderId]
  );

  let subtotal = 0;
  let taxableAmount = 0;

  for (const item of itemRows) {
    const lineTotal = parseFloat(item.line_total);
    subtotal += lineTotal;
    if (item.taxable) {
      taxableAmount += lineTotal;
    }
  }

  const tax = taxableAmount * TAX_RATE;
  const total = subtotal + tax;

  // Update order totals
  await pool.query(
    `UPDATE fnb_orders SET subtotal = ?, tax = ?, total = ? WHERE id = ?`,
    [subtotal, tax, total, orderId]
  );
}

/**
 * Generates unique order number in format: RC_CODE-YYYY-NNNNNN
 * Uses fnb_order_sequences table to maintain per-RC per-year sequences
 * 
 * @param revenueCenterId - The revenue center ID
 * @returns Promise<string> - Generated order number
 * 
 * @example
 * // Returns: "PUB-2026-000001"
 * const orderNum = await generateOrderNumber(1);
 */
export async function generateOrderNumber(revenueCenterId: number): Promise<string> {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // Get revenue center code
    const [rcRows] = await connection.query<RowDataPacket[]>(
      `SELECT code FROM revenue_centers WHERE id = ?`,
      [revenueCenterId]
    );

    if (rcRows.length === 0) {
      throw new Error('Revenue center not found');
    }

    const rcCode = rcRows[0].code;
    const year = new Date().getFullYear();

    // Get or create sequence
    const [seqRows] = await connection.query<RowDataPacket[]>(
      `SELECT last_sequence FROM fnb_order_sequences 
       WHERE revenue_center_id = ? AND year = ? 
       FOR UPDATE`,
      [revenueCenterId, year]
    );

    let nextSeq: number;
    if (seqRows.length === 0) {
      // First order of the year for this RC
      nextSeq = 1;
      await connection.query(
        `INSERT INTO fnb_order_sequences (revenue_center_id, year, last_sequence) 
         VALUES (?, ?, ?)`,
        [revenueCenterId, year, nextSeq]
      );
    } else {
      // Increment existing sequence
      nextSeq = seqRows[0].last_sequence + 1;
      await connection.query(
        `UPDATE fnb_order_sequences 
         SET last_sequence = ? 
         WHERE revenue_center_id = ? AND year = ?`,
        [nextSeq, revenueCenterId, year]
      );
    }

    await connection.commit();

    const orderNumber = `${rcCode}-${year}-${String(nextSeq).padStart(6, '0')}`;
    return orderNumber;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
