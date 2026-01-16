import { Router, Request, Response, NextFunction } from 'express';
import pool from '../db';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { dailyCloseSchema, profitQuerySchema } from '../validators';

const router = Router();

// POST /api/daily-close
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  const connection = await pool.getConnection();
  try {
    const data = dailyCloseSchema.parse(req.body);

    await connection.beginTransaction();

    // Get revenue center and department info
    const [rcRows] = await connection.query<RowDataPacket[]>(
      `SELECT rc.*, d.id as department_id, d.code as department_code
       FROM revenue_centers rc
       JOIN departments d ON rc.department_id = d.id
       WHERE rc.id = ?`,
      [data.revenueCenterId]
    );

    if (rcRows.length === 0) {
      return res.status(404).json({ error: 'Revenue center not found' });
    }

    const rc = rcRows[0];

    // Get paid orders for the date
    const [orderRows] = await connection.query<RowDataPacket[]>(
      `SELECT subtotal, tax, tip, total
       FROM fnb_orders
       WHERE revenue_center_id = ?
         AND status = 'paid'
         AND DATE(closed_at) = ?`,
      [data.revenueCenterId, data.date]
    );

    if (orderRows.length === 0) {
      return res.status(400).json({ error: 'No paid orders found for this date and revenue center' });
    }

    // Summarize totals
    let totalSubtotal = 0;
    let totalTax = 0;
    let totalTip = 0;
    let totalTotal = 0;

    for (const order of orderRows) {
      totalSubtotal += parseFloat(order.subtotal);
      totalTax += parseFloat(order.tax);
      totalTip += parseFloat(order.tip);
      totalTotal += parseFloat(order.total);
    }

    // Get account IDs
    const [accountRows] = await connection.query<RowDataPacket[]>(
      `SELECT id, code FROM accounts WHERE code IN ('1000', '4000', '2000', '4100')`
    );

    const accounts: Record<string, number> = {};
    for (const acc of accountRows) {
      accounts[acc.code] = acc.id;
    }

    // Create journal entry
    const memo = `F&B Daily Close - ${rc.name} - ${data.date}`;
    const [jeResult] = await connection.query<ResultSetHeader>(
      `INSERT INTO journal_entries (entry_date, memo, source_module, source_id)
       VALUES (?, ?, ?, ?)`,
      [data.date, memo, 'fnb', data.revenueCenterId]
    );

    const journalEntryId = jeResult.insertId;

    // Create journal lines
    // Debit Cash/Clearing for total collected
    await connection.query(
      `INSERT INTO journal_lines (journal_entry_id, department_id, revenue_center_id, account_id, debit, credit, description)
       VALUES (?, ?, ?, ?, ?, 0, ?)`,
      [journalEntryId, rc.department_id, data.revenueCenterId, accounts['1000'], totalTotal, 'Daily sales deposit']
    );

    // Credit F&B Sales Revenue for subtotal
    await connection.query(
      `INSERT INTO journal_lines (journal_entry_id, department_id, revenue_center_id, account_id, debit, credit, description)
       VALUES (?, ?, ?, ?, 0, ?, ?)`,
      [journalEntryId, rc.department_id, data.revenueCenterId, accounts['4000'], totalSubtotal, 'Daily sales revenue']
    );

    // Credit Sales Tax Payable for tax
    await connection.query(
      `INSERT INTO journal_lines (journal_entry_id, department_id, revenue_center_id, account_id, debit, credit, description)
       VALUES (?, ?, ?, ?, 0, ?, ?)`,
      [journalEntryId, rc.department_id, data.revenueCenterId, accounts['2000'], totalTax, 'Sales tax collected']
    );

    // Credit Tips Revenue for tips
    if (totalTip > 0) {
      await connection.query(
        `INSERT INTO journal_lines (journal_entry_id, department_id, revenue_center_id, account_id, debit, credit, description)
         VALUES (?, ?, ?, ?, 0, ?, ?)`,
        [journalEntryId, rc.department_id, data.revenueCenterId, accounts['4100'], totalTip, 'Tips collected']
      );
    }

    await connection.commit();

    res.json({
      success: true,
      journalEntryId,
      summary: {
        date: data.date,
        revenueCenterId: data.revenueCenterId,
        revenueCenter: rc.name,
        ordersCount: orderRows.length,
        subtotal: totalSubtotal,
        tax: totalTax,
        tip: totalTip,
        total: totalTotal,
      },
    });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
});

// GET /api/profit?start=YYYY-MM-DD&end=YYYY-MM-DD
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = profitQuerySchema.parse(req.query);

    // Get profit by revenue center
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
         rc.id as revenue_center_id,
         rc.code as revenue_center_code,
         rc.name as revenue_center_name,
         SUM(CASE WHEN a.type = 'revenue' THEN jl.credit - jl.debit ELSE 0 END) as revenue,
         SUM(CASE WHEN a.type = 'cogs' THEN jl.debit - jl.credit ELSE 0 END) as cogs,
         SUM(CASE WHEN a.type = 'expense' THEN jl.debit - jl.credit ELSE 0 END) as expenses,
         SUM(CASE WHEN a.type = 'revenue' THEN jl.credit - jl.debit ELSE 0 END) -
         SUM(CASE WHEN a.type = 'cogs' THEN jl.debit - jl.credit ELSE 0 END) -
         SUM(CASE WHEN a.type = 'expense' THEN jl.debit - jl.credit ELSE 0 END) as profit
       FROM journal_lines jl
       JOIN journal_entries je ON jl.journal_entry_id = je.id
       JOIN accounts a ON jl.account_id = a.id
       JOIN revenue_centers rc ON jl.revenue_center_id = rc.id
       WHERE je.entry_date BETWEEN ? AND ?
       GROUP BY rc.id, rc.code, rc.name
       ORDER BY rc.code`,
      [data.start, data.end]
    );

    res.json({
      startDate: data.start,
      endDate: data.end,
      revenueCenters: rows,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
