import { Router, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import db from '../database';
import { AuthRequest, authMiddleware, adminMiddleware } from '../middleware/auth';

const router = Router();

// 所有管理后台接口都需要认证和管理员权限
router.use(authMiddleware);
router.use(adminMiddleware);

// ======== 数据统计 ========
router.get('/stats', (req: AuthRequest, res: Response) => {
  try {
    const userCount: any = db.prepare('SELECT COUNT(*) as count FROM users').get();
    const courseCount: any = db.prepare('SELECT COUNT(*) as count FROM courses').get();
    const postCount: any = db.prepare("SELECT COUNT(*) as count FROM posts WHERE status != 'deleted'").get();
    const commentCount: any = db.prepare("SELECT COUNT(*) as count FROM comments WHERE status = 'active'").get();
    
    const todayUsers: any = db.prepare("SELECT COUNT(*) as count FROM users WHERE date(created_at) = date('now')").get();
    const todayPosts: any = db.prepare("SELECT COUNT(*) as count FROM posts WHERE date(created_at) = date('now')").get();
    
    const pendingPosts: any = db.prepare("SELECT COUNT(*) as count FROM posts WHERE status = 'pending'").get();
    const pendingReports: any = db.prepare("SELECT COUNT(*) as count FROM reports WHERE status = 'pending'").get();

    res.json({
      user_count: userCount.count,
      course_count: courseCount.count,
      post_count: postCount.count,
      comment_count: commentCount.count,
      today_users: todayUsers.count,
      today_posts: todayPosts.count,
      pending_posts: pendingPosts.count,
      pending_reports: pendingReports.count
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ======== 课程分类管理 ========
router.post('/categories', (req: AuthRequest, res: Response) => {
  try {
    const { name, description, icon, difficulty, sort_order } = req.body;
    const id = uuidv4();
    db.prepare('INSERT INTO categories (id, name, description, icon, difficulty, sort_order) VALUES (?, ?, ?, ?, ?, ?)')
      .run(id, name, description || '', icon || '', difficulty || 'beginner', sort_order || 0);
    const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
    res.json(category);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/categories/:id', (req: AuthRequest, res: Response) => {
  try {
    const { name, description, icon, difficulty, sort_order } = req.body;
    db.prepare(`
      UPDATE categories SET name = COALESCE(?, name), description = COALESCE(?, description),
      icon = COALESCE(?, icon), difficulty = COALESCE(?, difficulty), sort_order = COALESCE(?, sort_order)
      WHERE id = ?
    `).run(name, description, icon, difficulty, sort_order, req.params.id);
    const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(req.params.id);
    res.json(category);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/categories/:id', (req: AuthRequest, res: Response) => {
  try {
    const courses: any = db.prepare('SELECT COUNT(*) as count FROM courses WHERE category_id = ?').get(req.params.id);
    if (courses.count > 0) {
      return res.status(400).json({ error: '该分类下还有课程，无法删除' });
    }
    db.prepare('DELETE FROM categories WHERE id = ?').run(req.params.id);
    res.json({ message: '删除成功' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ======== 课程管理 ========
router.post('/courses', (req: AuthRequest, res: Response) => {
  try {
    const { category_id, title, description, cover, difficulty, status } = req.body;
    const id = uuidv4();
    db.prepare(`
      INSERT INTO courses (id, category_id, title, description, cover, difficulty, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, category_id, title, description || '', cover || '', difficulty || 'beginner', status || 'draft');
    const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(id);
    res.json(course);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/courses/:id', (req: AuthRequest, res: Response) => {
  try {
    const { category_id, title, description, cover, difficulty, status, sort_order } = req.body;
    db.prepare(`
      UPDATE courses SET category_id = COALESCE(?, category_id), title = COALESCE(?, title),
      description = COALESCE(?, description), cover = COALESCE(?, cover),
      difficulty = COALESCE(?, difficulty), status = COALESCE(?, status),
      sort_order = COALESCE(?, sort_order), updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(category_id, title, description, cover, difficulty, status, sort_order, req.params.id);
    const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(req.params.id);
    res.json(course);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/courses/:id', (req: AuthRequest, res: Response) => {
  try {
    db.prepare('DELETE FROM courses WHERE id = ?').run(req.params.id);
    res.json({ message: '删除成功' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ======== 章节管理 ========
router.post('/chapters', (req: AuthRequest, res: Response) => {
  try {
    const { course_id, title, sort_order } = req.body;
    const id = uuidv4();
    db.prepare('INSERT INTO chapters (id, course_id, title, sort_order) VALUES (?, ?, ?, ?)')
      .run(id, course_id, title, sort_order || 0);
    const chapter = db.prepare('SELECT * FROM chapters WHERE id = ?').get(id);
    res.json(chapter);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/chapters/:id', (req: AuthRequest, res: Response) => {
  try {
    const { title, sort_order } = req.body;
    db.prepare('UPDATE chapters SET title = COALESCE(?, title), sort_order = COALESCE(?, sort_order) WHERE id = ?')
      .run(title, sort_order, req.params.id);
    const chapter = db.prepare('SELECT * FROM chapters WHERE id = ?').get(req.params.id);
    res.json(chapter);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/chapters/:id', (req: AuthRequest, res: Response) => {
  try {
    db.prepare('DELETE FROM chapters WHERE id = ?').run(req.params.id);
    res.json({ message: '删除成功' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ======== 课时管理 ========
router.post('/lessons', (req: AuthRequest, res: Response) => {
  try {
    const { chapter_id, title, type, content, video_url, duration, sort_order } = req.body;
    const id = uuidv4();
    db.prepare(`
      INSERT INTO lessons (id, chapter_id, title, type, content, video_url, duration, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, chapter_id, title, type || 'text', content || '', video_url || '', duration || 0, sort_order || 0);
    const lesson = db.prepare('SELECT * FROM lessons WHERE id = ?').get(id);
    res.json(lesson);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/lessons/:id', (req: AuthRequest, res: Response) => {
  try {
    const { title, type, content, video_url, duration, sort_order } = req.body;
    db.prepare(`
      UPDATE lessons SET title = COALESCE(?, title), type = COALESCE(?, type),
      content = COALESCE(?, content), video_url = COALESCE(?, video_url),
      duration = COALESCE(?, duration), sort_order = COALESCE(?, sort_order),
      updated_at = CURRENT_TIMESTAMP WHERE id = ?
    `).run(title, type, content, video_url, duration, sort_order, req.params.id);
    const lesson = db.prepare('SELECT * FROM lessons WHERE id = ?').get(req.params.id);
    res.json(lesson);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/lessons/:id', (req: AuthRequest, res: Response) => {
  try {
    db.prepare('DELETE FROM lessons WHERE id = ?').run(req.params.id);
    res.json({ message: '删除成功' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ======== 帖子审核 ========
router.get('/posts', (req: AuthRequest, res: Response) => {
  try {
    const { status = 'all', page = '1', limit = '20' } = req.query;
    let where = "WHERE 1=1";
    const params: any[] = [];

    if (status !== 'all') {
      where += " AND p.status = ?";
      params.push(status);
    }

    const offset = (parseInt(page as string) - 1) * parseInt(limit as string);
    const total: any = db.prepare(`SELECT COUNT(*) as count FROM posts p ${where}`).get(...params);

    const posts = db.prepare(`
      SELECT p.*, u.nickname, u.avatar
      FROM posts p JOIN users u ON p.user_id = u.id
      ${where} ORDER BY p.created_at DESC LIMIT ? OFFSET ?
    `).all(...params, parseInt(limit as string), offset);

    res.json({ posts, total: total.count });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/posts/:id/status', (req: AuthRequest, res: Response) => {
  try {
    const { status, is_pinned, is_featured } = req.body;
    if (status) {
      db.prepare('UPDATE posts SET status = ? WHERE id = ?').run(status, req.params.id);
    }
    if (is_pinned !== undefined) {
      db.prepare('UPDATE posts SET is_pinned = ? WHERE id = ?').run(is_pinned ? 1 : 0, req.params.id);
    }
    if (is_featured !== undefined) {
      db.prepare('UPDATE posts SET is_featured = ? WHERE id = ?').run(is_featured ? 1 : 0, req.params.id);
      if (is_featured) {
        const post: any = db.prepare('SELECT user_id, title FROM posts WHERE id = ?').get(req.params.id);
        if (post) {
          const { addPoints } = require('./courses');
          addPoints(post.user_id, 'post_featured', 100, '帖子被设为精华：' + post.title);
        }
      }
    }
    res.json({ message: '更新成功' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ======== 用户管理 ========
router.get('/users', (req: AuthRequest, res: Response) => {
  try {
    const { page = '1', limit = '20', search, status } = req.query;
    let where = "WHERE 1=1";
    const params: any[] = [];

    if (search) {
      where += " AND (nickname LIKE ? OR username LIKE ?)";
      params.push(`%${search}%`, `%${search}%`);
    }
    if (status) {
      where += " AND status = ?";
      params.push(status);
    }

    const offset = (parseInt(page as string) - 1) * parseInt(limit as string);
    const total: any = db.prepare(`SELECT COUNT(*) as count FROM users ${where}`).get(...params);

    const users = db.prepare(`
      SELECT id, username, nickname, avatar, role, level, total_points, status, created_at
      FROM users ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?
    `).all(...params, parseInt(limit as string), offset);

    res.json({ users, total: total.count });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/users/:id/status', (req: AuthRequest, res: Response) => {
  try {
    const { status } = req.body;
    db.prepare('UPDATE users SET status = ? WHERE id = ?').run(status, req.params.id);
    res.json({ message: '更新成功' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/users/:id/points', (req: AuthRequest, res: Response) => {
  try {
    const { points, description } = req.body;
    const id = uuidv4();
    db.prepare('INSERT INTO point_records (id, user_id, action_type, points, description) VALUES (?, ?, ?, ?, ?)')
      .run(id, req.params.id, 'admin_adjust', points, description || '管理员调整');
    db.prepare('UPDATE users SET total_points = MAX(0, total_points + ?) WHERE id = ?').run(points, req.params.id);
    
    // 更新等级
    const user: any = db.prepare('SELECT total_points FROM users WHERE id = ?').get(req.params.id);
    const newLevel: any = db.prepare('SELECT id FROM levels WHERE min_points <= ? ORDER BY min_points DESC LIMIT 1').get(user.total_points);
    if (newLevel) {
      db.prepare('UPDATE users SET level = ? WHERE id = ?').run(newLevel.id, req.params.id);
    }

    res.json({ message: '积分调整成功' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ======== 积分规则管理 ========
router.put('/point-rules/:id', (req: AuthRequest, res: Response) => {
  try {
    const { points, daily_limit } = req.body;
    db.prepare('UPDATE point_rules SET points = COALESCE(?, points), daily_limit = COALESCE(?, daily_limit) WHERE id = ?')
      .run(points, daily_limit, req.params.id);
    res.json({ message: '更新成功' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ======== 等级管理 ========
router.put('/levels/:id', (req: AuthRequest, res: Response) => {
  try {
    const { name, min_points, badge_icon } = req.body;
    db.prepare('UPDATE levels SET name = COALESCE(?, name), min_points = COALESCE(?, min_points), badge_icon = COALESCE(?, badge_icon) WHERE id = ?')
      .run(name, min_points, badge_icon, req.params.id);
    res.json({ message: '更新成功' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ======== 阶段配置管理 ========
router.get('/stages', (req: AuthRequest, res: Response) => {
  try {
    const row: any = db.prepare("SELECT value FROM settings WHERE key = 'stages'").get();
    res.json(row ? JSON.parse(row.value) : []);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/stages', (req: AuthRequest, res: Response) => {
  try {
    const { stages } = req.body;
    if (!Array.isArray(stages)) {
      return res.status(400).json({ error: '阶段数据格式错误' });
    }
    const value = JSON.stringify(stages);
    db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES ('stages', ?)").run(value);
    res.json({ message: '更新成功', stages });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// ======== Banner管理 ========
router.get('/banners', (req: AuthRequest, res: Response) => {
  try {
    const banners = db.prepare('SELECT * FROM banners ORDER BY sort_order ASC').all();
    res.json(banners);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/banners', (req: AuthRequest, res: Response) => {
  try {
    const { title, subtitle, image_url, link_url, link_text, bg_gradient, sort_order, is_active } = req.body;
    const id = uuidv4();
    db.prepare(`
      INSERT INTO banners (id, title, subtitle, image_url, link_url, link_text, bg_gradient, sort_order, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, title, subtitle || '', image_url || '', link_url || '', link_text || '', bg_gradient || 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)', sort_order || 0, is_active !== undefined ? (is_active ? 1 : 0) : 1);
    const banner = db.prepare('SELECT * FROM banners WHERE id = ?').get(id);
    res.json(banner);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/banners/:id', (req: AuthRequest, res: Response) => {
  try {
    const { title, subtitle, image_url, link_url, link_text, bg_gradient, sort_order, is_active } = req.body;
    db.prepare(`
      UPDATE banners SET title = COALESCE(?, title), subtitle = COALESCE(?, subtitle),
      image_url = COALESCE(?, image_url), link_url = COALESCE(?, link_url),
      link_text = COALESCE(?, link_text), bg_gradient = COALESCE(?, bg_gradient),
      sort_order = COALESCE(?, sort_order), is_active = COALESCE(?, is_active)
      WHERE id = ?
    `).run(title, subtitle, image_url, link_url, link_text, bg_gradient, sort_order, is_active !== undefined ? (is_active ? 1 : 0) : undefined, req.params.id);
    const banner = db.prepare('SELECT * FROM banners WHERE id = ?').get(req.params.id);
    res.json(banner);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/banners/:id', (req: AuthRequest, res: Response) => {
  try {
    db.prepare('DELETE FROM banners WHERE id = ?').run(req.params.id);
    res.json({ message: '删除成功' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
