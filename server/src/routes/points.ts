import { Router, Response } from 'express';
import db from '../database';
import { AuthRequest, authMiddleware } from '../middleware/auth';

const router = Router();

// 获取用户积分记录
router.get('/records', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const { page = '1', limit = '20' } = req.query;
    const offset = (parseInt(page as string) - 1) * parseInt(limit as string);

    const records = db.prepare(`
      SELECT * FROM point_records WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `).all(req.userId, parseInt(limit as string), offset);

    const total: any = db.prepare('SELECT COUNT(*) as count FROM point_records WHERE user_id = ?').get(req.userId);

    res.json({ records, total: total.count });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 获取积分规则
router.get('/rules', (req: AuthRequest, res: Response) => {
  try {
    const rules = db.prepare('SELECT * FROM point_rules ORDER BY id').all();
    res.json(rules);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 获取等级列表
router.get('/levels', (req: AuthRequest, res: Response) => {
  try {
    const levels = db.prepare('SELECT * FROM levels ORDER BY id').all();
    res.json(levels);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
