import { Router } from 'express';
import pool from '../db';
import { RowDataPacket } from 'mysql2/promise';

const router = Router();

// GET /api/revenue-centers
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT rc.*, d.code as department_code, d.name as department_name
       FROM revenue_centers rc
       JOIN departments d ON rc.department_id = d.id
       WHERE rc.is_active = TRUE
       ORDER BY rc.code`
    );
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

export default router;
