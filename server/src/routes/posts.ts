import { Router, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import db from '../database';
import { AuthRequest, authMiddleware } from '../middleware/auth';
import { addPoints } from './courses';

const router = Router();

// 获取帖子列表
router.get('/', (req: AuthRequest, res: Response) => {
  try {
    const { category, category_id, difficulty, sort = 'latest', page = '1', limit = '20', search } = req.query;
    
    let where = "WHERE p.status = 'published'";
    const params: any[] = [];

    if (category_id) {
      where += " AND p.category_id = ?";
      params.push(category_id);
    } else if (category && category !== 'all') {
      where += " AND p.category = ?";
      params.push(category);
    }
    if (difficulty) {
      where += " AND p.category_id IN (SELECT id FROM categories WHERE difficulty = ?)";
      params.push(difficulty);
    }
    if (search) {
      where += " AND (p.title LIKE ? OR p.content LIKE ?)";
      params.push(`%${search}%`, `%${search}%`);
    }

    let orderBy = 'ORDER BY p.is_pinned DESC, ';
    switch (sort) {
      case 'hot':
        orderBy += 'p.like_count DESC, p.comment_count DESC';
        break;
      case 'featured':
        where += " AND p.is_featured = 1";
        orderBy += 'p.created_at DESC';
        break;
      default:
        orderBy += 'p.created_at DESC';
    }

    const offset = (parseInt(page as string) - 1) * parseInt(limit as string);
    const total: any = db.prepare(`SELECT COUNT(*) as count FROM posts p ${where}`).get(...params);

    const posts = db.prepare(`
      SELECT p.*, u.nickname, u.avatar, u.level, cat.name as academy_name, cat.icon as academy_icon
      FROM posts p
      JOIN users u ON p.user_id = u.id
      LEFT JOIN categories cat ON p.category_id = cat.id
      ${where}
      ${orderBy}
      LIMIT ? OFFSET ?
    `).all(...params, parseInt(limit as string), offset);

    res.json({ posts, total: total.count, page: parseInt(page as string) });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 获取帖子详情
router.get('/:id', (req: AuthRequest, res: Response) => {
  try {
    const post: any = db.prepare(`
      SELECT p.*, u.nickname, u.avatar, u.level, u.bio as user_bio
      FROM posts p
      JOIN users u ON p.user_id = u.id
      WHERE p.id = ? AND p.status != 'deleted'
    `).get(req.params.id);

    if (!post) {
      return res.status(404).json({ error: '帖子不存在' });
    }

    // 增加浏览量
    db.prepare('UPDATE posts SET view_count = view_count + 1 WHERE id = ?').run(req.params.id);

    // 获取等级信息
    const levelInfo: any = db.prepare('SELECT * FROM levels WHERE id = ?').get(post.level);
    post.level_info = levelInfo;

    res.json(post);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 创建帖子
router.post('/', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const { title, content, category = 'experience' } = req.body;

    if (!title || !content) {
      return res.status(400).json({ error: '标题和内容不能为空' });
    }

    const id = uuidv4();
    db.prepare(`
      INSERT INTO posts (id, user_id, title, content, category, status)
      VALUES (?, ?, ?, ?, ?, 'published')
    `).run(id, req.userId, title, content, category);

    // 加积分
    addPoints(req.userId!, 'create_post', 20, '发布帖子：' + title);

    const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(id);
    res.json(post);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 更新帖子
router.put('/:id', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const { title, content, category } = req.body;
    const post: any = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);

    if (!post) {
      return res.status(404).json({ error: '帖子不存在' });
    }
    if (post.user_id !== req.userId) {
      return res.status(403).json({ error: '无权编辑此帖子' });
    }

    db.prepare(`
      UPDATE posts SET title = COALESCE(?, title), content = COALESCE(?, content), 
      category = COALESCE(?, category), updated_at = CURRENT_TIMESTAMP WHERE id = ?
    `).run(title, content, category, req.params.id);

    res.json({ message: '更新成功' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 删除帖子
router.delete('/:id', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const post: any = db.prepare('SELECT * FROM posts WHERE id = ?').get(req.params.id);
    if (!post) return res.status(404).json({ error: '帖子不存在' });
    if (post.user_id !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({ error: '无权删除此帖子' });
    }

    db.prepare("UPDATE posts SET status = 'deleted' WHERE id = ?").run(req.params.id);
    res.json({ message: '删除成功' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 点赞帖子
router.post('/:id/like', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const postId = req.params.id;
    const existing = db.prepare("SELECT id FROM likes WHERE user_id = ? AND target_type = 'post' AND target_id = ?").get(req.userId, postId);

    if (existing) {
      db.prepare("DELETE FROM likes WHERE user_id = ? AND target_type = 'post' AND target_id = ?").run(req.userId, postId);
      db.prepare('UPDATE posts SET like_count = MAX(0, like_count - 1) WHERE id = ?').run(postId);
      return res.json({ liked: false });
    }

    db.prepare("INSERT INTO likes (id, user_id, target_type, target_id) VALUES (?, ?, 'post', ?)").run(uuidv4(), req.userId, postId);
    db.prepare('UPDATE posts SET like_count = like_count + 1 WHERE id = ?').run(postId);

    // 给帖子作者加积分
    const post: any = db.prepare('SELECT user_id FROM posts WHERE id = ?').get(postId);
    if (post && post.user_id !== req.userId) {
      addPoints(post.user_id, 'receive_like', 2, '帖子获得点赞');
    }

    res.json({ liked: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 收藏帖子
router.post('/:id/favorite', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const postId = req.params.id;
    const existing = db.prepare("SELECT id FROM favorites WHERE user_id = ? AND target_type = 'post' AND target_id = ?").get(req.userId, postId);

    if (existing) {
      db.prepare("DELETE FROM favorites WHERE user_id = ? AND target_type = 'post' AND target_id = ?").run(req.userId, postId);
      db.prepare('UPDATE posts SET favorite_count = MAX(0, favorite_count - 1) WHERE id = ?').run(postId);
      return res.json({ favorited: false });
    }

    db.prepare("INSERT INTO favorites (id, user_id, target_type, target_id) VALUES (?, ?, 'post', ?)").run(uuidv4(), req.userId, postId);
    db.prepare('UPDATE posts SET favorite_count = favorite_count + 1 WHERE id = ?').run(postId);

    const post: any = db.prepare('SELECT user_id FROM posts WHERE id = ?').get(postId);
    if (post && post.user_id !== req.userId) {
      addPoints(post.user_id, 'receive_favorite', 3, '帖子被收藏');
    }

    res.json({ favorited: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 检查是否已点赞/收藏
router.get('/:id/interactions', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const postId = req.params.id;
    const liked = db.prepare("SELECT id FROM likes WHERE user_id = ? AND target_type = 'post' AND target_id = ?").get(req.userId, postId);
    const favorited = db.prepare("SELECT id FROM favorites WHERE user_id = ? AND target_type = 'post' AND target_id = ?").get(req.userId, postId);

    res.json({ liked: !!liked, favorited: !!favorited });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
