import { Router, Response } from 'express';
import db from '../database';
import { AuthRequest, authMiddleware } from '../middleware/auth';

const router = Router();

// 获取用户个人资料
router.get('/profile/:id', (req: AuthRequest, res: Response) => {
  try {
    const user: any = db.prepare(`
      SELECT id, nickname, avatar, bio, role, level, total_points, created_at
      FROM users WHERE id = ?
    `).get(req.params.id);

    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }

    const levelInfo: any = db.prepare('SELECT * FROM levels WHERE id = ?').get(user.level);
    const postCount = db.prepare('SELECT COUNT(*) as count FROM posts WHERE user_id = ? AND status = ?').get(req.params.id, 'published') as any;
    const followerCount = db.prepare('SELECT COUNT(*) as count FROM follows WHERE following_id = ?').get(req.params.id) as any;
    const followingCount = db.prepare('SELECT COUNT(*) as count FROM follows WHERE follower_id = ?').get(req.params.id) as any;

    res.json({
      ...user,
      level_info: levelInfo,
      post_count: postCount.count,
      follower_count: followerCount.count,
      following_count: followingCount.count
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 更新个人资料
router.put('/profile', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const { nickname, avatar, bio } = req.body;

    db.prepare(`
      UPDATE users SET nickname = COALESCE(?, nickname), avatar = COALESCE(?, avatar), bio = COALESCE(?, bio), updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(nickname, avatar, bio, req.userId);

    const user: any = db.prepare('SELECT id, email, nickname, avatar, bio, role, level, total_points FROM users WHERE id = ?').get(req.userId);
    res.json(user);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 关注用户
router.post('/follow/:id', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    if (id === req.userId) {
      return res.status(400).json({ error: '不能关注自己' });
    }

    const existing = db.prepare('SELECT id FROM follows WHERE follower_id = ? AND following_id = ?').get(req.userId, id);
    if (existing) {
      db.prepare('DELETE FROM follows WHERE follower_id = ? AND following_id = ?').run(req.userId, id);
      return res.json({ followed: false });
    }

    const { v4: uuidv4 } = require('uuid');
    db.prepare('INSERT INTO follows (id, follower_id, following_id) VALUES (?, ?, ?)').run(uuidv4(), req.userId, id);
    res.json({ followed: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 获取学习记录
router.get('/learning-records', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const records = db.prepare(`
      SELECT lr.*, l.title as lesson_title, c.title as course_title, c.cover as course_cover
      FROM learning_records lr
      JOIN lessons l ON lr.lesson_id = l.id
      JOIN chapters ch ON l.chapter_id = ch.id
      JOIN courses c ON lr.course_id = c.id
      WHERE lr.user_id = ?
      ORDER BY lr.updated_at DESC
      LIMIT 50
    `).all(req.userId);

    res.json(records);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 获取排行榜
router.get('/leaderboard', (req: AuthRequest, res: Response) => {
  try {
    const { type = 'total' } = req.query;
    
    let users;
    if (type === 'total') {
      users = db.prepare(`
        SELECT id, nickname, avatar, level, total_points
        FROM users WHERE status = 'active'
        ORDER BY total_points DESC
        LIMIT 50
      `).all();
    } else {
      // 本周排行
      users = db.prepare(`
        SELECT u.id, u.nickname, u.avatar, u.level, 
          COALESCE(SUM(pr.points), 0) as period_points
        FROM users u
        LEFT JOIN point_records pr ON u.id = pr.user_id 
          AND pr.created_at >= date('now', '-7 days')
        WHERE u.status = 'active'
        GROUP BY u.id
        ORDER BY period_points DESC
        LIMIT 50
      `).all();
    }

    res.json(users);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
