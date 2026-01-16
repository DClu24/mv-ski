import { Router, Request, Response, NextFunction } from 'express';
import pool from '../db';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import {
  createMenuSchema,
  updateMenuSchema,
  createMenuItemSchema,
  updateMenuItemSchema,
} from '../validators';

const router = Router();

// GET /api/revenue-centers/:rcId/menus
router.get('/:rcId/menus', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const rcId = parseInt(req.params.rcId);
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM fnb_menus WHERE revenue_center_id = ? ORDER BY created_at DESC`,
      [rcId]
    );
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

// POST /api/revenue-centers/:rcId/menus
router.post('/:rcId/menus', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const rcId = parseInt(req.params.rcId);
    const data = createMenuSchema.parse(req.body);

    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO fnb_menus (revenue_center_id, name, is_active, effective_start, effective_end)
       VALUES (?, ?, ?, ?, ?)`,
      [
        rcId,
        data.name,
        data.isActive ?? true,
        data.effectiveStart || null,
        data.effectiveEnd || null,
      ]
    );

    const [newMenu] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM fnb_menus WHERE id = ?`,
      [result.insertId]
    );

    res.status(201).json(newMenu[0]);
  } catch (error) {
    next(error);
  }
});

// PATCH /api/menus/:menuId
router.patch('/:menuId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const menuId = parseInt(req.params.menuId);
    const data = updateMenuSchema.parse(req.body);

    const updates: string[] = [];
    const values: any[] = [];

    if (data.name !== undefined) {
      updates.push('name = ?');
      values.push(data.name);
    }
    if (data.isActive !== undefined) {
      updates.push('is_active = ?');
      values.push(data.isActive);
    }
    if (data.effectiveStart !== undefined) {
      updates.push('effective_start = ?');
      values.push(data.effectiveStart);
    }
    if (data.effectiveEnd !== undefined) {
      updates.push('effective_end = ?');
      values.push(data.effectiveEnd);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    values.push(menuId);
    await pool.query(`UPDATE fnb_menus SET ${updates.join(', ')} WHERE id = ?`, values);

    const [updatedMenu] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM fnb_menus WHERE id = ?`,
      [menuId]
    );

    res.json(updatedMenu[0]);
  } catch (error) {
    next(error);
  }
});

// GET /api/menus/:menuId/items
router.get('/:menuId/items', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const menuId = parseInt(req.params.menuId);
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM fnb_menu_items WHERE menu_id = ? ORDER BY category, name`,
      [menuId]
    );
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

// POST /api/menus/:menuId/items
router.post('/:menuId/items', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const menuId = parseInt(req.params.menuId);
    const data = createMenuItemSchema.parse(req.body);

    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO fnb_menu_items (menu_id, sku, name, category, price, taxable, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        menuId,
        data.sku,
        data.name,
        data.category || null,
        data.price,
        data.taxable ?? true,
        data.isActive ?? true,
      ]
    );

    const [newItem] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM fnb_menu_items WHERE id = ?`,
      [result.insertId]
    );

    res.status(201).json(newItem[0]);
  } catch (error) {
    next(error);
  }
});

// PATCH /api/menu-items/:itemId
router.patch('/items/:itemId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const itemId = parseInt(req.params.itemId);
    const data = updateMenuItemSchema.parse(req.body);

    const updates: string[] = [];
    const values: any[] = [];

    if (data.sku !== undefined) {
      updates.push('sku = ?');
      values.push(data.sku);
    }
    if (data.name !== undefined) {
      updates.push('name = ?');
      values.push(data.name);
    }
    if (data.category !== undefined) {
      updates.push('category = ?');
      values.push(data.category);
    }
    if (data.price !== undefined) {
      updates.push('price = ?');
      values.push(data.price);
    }
    if (data.taxable !== undefined) {
      updates.push('taxable = ?');
      values.push(data.taxable);
    }
    if (data.isActive !== undefined) {
      updates.push('is_active = ?');
      values.push(data.isActive);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    values.push(itemId);
    await pool.query(`UPDATE fnb_menu_items SET ${updates.join(', ')} WHERE id = ?`, values);

    const [updatedItem] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM fnb_menu_items WHERE id = ?`,
      [itemId]
    );

    res.json(updatedItem[0]);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/menu-items/:itemId (soft delete)
router.delete('/items/:itemId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const itemId = parseInt(req.params.itemId);
    await pool.query(`UPDATE fnb_menu_items SET is_active = FALSE WHERE id = ?`, [itemId]);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;
