import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import db from '../database';
import { AuthRequest, authMiddleware, generateToken } from '../middleware/auth';

const router = Router();

// 注册（用户名注册）
router.post('/register', (req: AuthRequest, res: Response) => {
  try {
    const { username, password, nickname } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: '请填写用户名和密码' });
    }

    if (username.length < 3 || username.length > 20) {
      return res.status(400).json({ error: '用户名长度3-20个字符' });
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      return res.status(400).json({ error: '用户名只能包含字母、数字和下划线' });
    }

    const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
    if (existing) {
      return res.status(400).json({ error: '该用户名已被注册' });
    }

    const id = uuidv4();
    const password_hash = bcrypt.hashSync(password, 10);
    const displayName = nickname || username;

    db.prepare(`
      INSERT INTO users (id, username, password_hash, nickname, level, total_points)
      VALUES (?, ?, ?, ?, 1, 0)
    `).run(id, username, password_hash, displayName);

    const token = generateToken(id, 'user');

    res.json({
      token,
      user: { id, username, nickname: displayName, role: 'user', level: 1, total_points: 0, avatar: '', bio: '' }
    });
  } catch (error: any) {
    res.status(500).json({ error: '注册失败：' + error.message });
  }
});

// 登录（用户名登录）
router.post('/login', (req: AuthRequest, res: Response) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: '请填写用户名和密码' });
    }

    const user: any = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
    if (!user) {
      return res.status(400).json({ error: '用户名或密码错误' });
    }

    if (user.status === 'banned') {
      return res.status(403).json({ error: '账号已被封禁' });
    }

    if (!bcrypt.compareSync(password, user.password_hash)) {
      return res.status(400).json({ error: '用户名或密码错误' });
    }

    const token = generateToken(user.id, user.role);

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        nickname: user.nickname,
        avatar: user.avatar,
        bio: user.bio,
        role: user.role,
        level: user.level,
        total_points: user.total_points
      }
    });
  } catch (error: any) {
    res.status(500).json({ error: '登录失败：' + error.message });
  }
});

// 获取当前用户信息
router.get('/me', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const user: any = db.prepare(`
      SELECT id, username, nickname, avatar, bio, role, level, total_points, status, created_at
      FROM users WHERE id = ?
    `).get(req.userId);

    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }

    const levelInfo: any = db.prepare('SELECT * FROM levels WHERE id = ?').get(user.level);

    res.json({ ...user, level_info: levelInfo });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 获取Banner列表（公开）
router.get('/banners', (req: AuthRequest, res: Response) => {
  try {
    const banners = db.prepare('SELECT * FROM banners WHERE is_active = 1 ORDER BY sort_order ASC').all();
    res.json(banners);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 获取阶段配置（公开）
router.get('/stages', (req: AuthRequest, res: Response) => {
  try {
    const row: any = db.prepare("SELECT value FROM settings WHERE key = 'stages'").get();
    res.json(row ? JSON.parse(row.value) : [
      { key: 'beginner', label: '入门' },
      { key: 'intermediate', label: '进阶' },
      { key: 'advanced', label: '高级' },
    ]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
