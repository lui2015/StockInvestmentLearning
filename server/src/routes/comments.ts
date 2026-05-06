import { Router, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import db from '../database';
import { AuthRequest, authMiddleware } from '../middleware/auth';
import { addPoints } from './courses';

const router = Router();

// 获取帖子评论列表
router.get('/post/:postId', (req: AuthRequest, res: Response) => {
  try {
    const { postId } = req.params;
    const { page = '1', limit = '20' } = req.query;
    const offset = (parseInt(page as string) - 1) * parseInt(limit as string);

    const comments = db.prepare(`
      SELECT c.*, u.nickname, u.avatar, u.level
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.post_id = ? AND c.status = 'active'
      ORDER BY c.created_at ASC
      LIMIT ? OFFSET ?
    `).all(postId, parseInt(limit as string), offset);

    // 获取等级信息
    const commentsWithLevel = comments.map((comment: any) => {
      const levelInfo: any = db.prepare('SELECT * FROM levels WHERE id = ?').get(comment.level);
      return { ...comment, level_info: levelInfo };
    });

    const total: any = db.prepare("SELECT COUNT(*) as count FROM comments WHERE post_id = ? AND status = 'active'").get(postId);

    res.json({ comments: commentsWithLevel, total: total.count });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 创建评论
router.post('/', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const { post_id, content, parent_id } = req.body;

    if (!post_id || !content) {
      return res.status(400).json({ error: '内容不能为空' });
    }

    const id = uuidv4();
    db.prepare(`
      INSERT INTO comments (id, post_id, user_id, parent_id, content)
      VALUES (?, ?, ?, ?, ?)
    `).run(id, post_id, req.userId, parent_id || null, content);

    // 更新帖子评论数
    db.prepare('UPDATE posts SET comment_count = comment_count + 1 WHERE id = ?').run(post_id);

    // 加积分
    addPoints(req.userId!, 'create_comment', 5, '发表评论');

    const comment: any = db.prepare(`
      SELECT c.*, u.nickname, u.avatar, u.level
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.id = ?
    `).get(id);

    const levelInfo: any = db.prepare('SELECT * FROM levels WHERE id = ?').get(comment.level);

    res.json({ ...comment, level_info: levelInfo });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 点赞评论
router.post('/:id/like', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const commentId = req.params.id;
    const existing = db.prepare("SELECT id FROM likes WHERE user_id = ? AND target_type = 'comment' AND target_id = ?").get(req.userId, commentId);

    if (existing) {
      db.prepare("DELETE FROM likes WHERE user_id = ? AND target_type = 'comment' AND target_id = ?").run(req.userId, commentId);
      db.prepare('UPDATE comments SET like_count = MAX(0, like_count - 1) WHERE id = ?').run(commentId);
      return res.json({ liked: false });
    }

    db.prepare("INSERT INTO likes (id, user_id, target_type, target_id) VALUES (?, ?, 'comment', ?)").run(uuidv4(), req.userId, commentId);
    db.prepare('UPDATE comments SET like_count = like_count + 1 WHERE id = ?').run(commentId);

    res.json({ liked: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 删除评论
router.delete('/:id', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const comment: any = db.prepare('SELECT * FROM comments WHERE id = ?').get(req.params.id);
    if (!comment) return res.status(404).json({ error: '评论不存在' });
    if (comment.user_id !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({ error: '无权删除此评论' });
    }

    db.prepare("UPDATE comments SET status = 'deleted' WHERE id = ?").run(req.params.id);
    db.prepare('UPDATE posts SET comment_count = MAX(0, comment_count - 1) WHERE id = ?').run(comment.post_id);

    res.json({ message: '删除成功' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
