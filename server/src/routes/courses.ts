import { Router, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import db from '../database';
import { AuthRequest, authMiddleware } from '../middleware/auth';

const router = Router();

// 获取课程分类列表
router.get('/categories', (req: AuthRequest, res: Response) => {
  try {
    const categories = db.prepare(`
      SELECT cat.*, COUNT(c.id) as course_count
      FROM categories cat
      LEFT JOIN courses c ON c.category_id = cat.id AND c.status = 'published'
      GROUP BY cat.id
      ORDER BY cat.sort_order ASC
    `).all();
    res.json(categories);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 获取课程列表
router.get('/', (req: AuthRequest, res: Response) => {
  try {
    const { category_id, difficulty, status = 'published', page = '1', limit = '12', search } = req.query;
    
    let where = "WHERE 1=1";
    const params: any[] = [];

    if (status && status !== 'all') {
      where += " AND c.status = ?";
      params.push(status);
    }

    if (category_id) {
      where += " AND c.category_id = ?";
      params.push(category_id);
    }
    if (difficulty) {
      where += " AND c.difficulty = ?";
      params.push(difficulty);
    }
    if (search) {
      where += " AND (c.title LIKE ? OR c.description LIKE ?)";
      params.push(`%${search}%`, `%${search}%`);
    }

    const offset = (parseInt(page as string) - 1) * parseInt(limit as string);
    
    const total: any = db.prepare(`SELECT COUNT(*) as count FROM courses c ${where}`).get(...params);
    
    const courses = db.prepare(`
      SELECT c.*, cat.name as category_name
      FROM courses c
      LEFT JOIN categories cat ON c.category_id = cat.id
      ${where}
      ORDER BY c.sort_order ASC, c.created_at DESC
      LIMIT ? OFFSET ?
    `).all(...params, parseInt(limit as string), offset);

    // 附带每个课程的章节数和课时数
    const coursesWithStats = courses.map((course: any) => {
      const chapterCount: any = db.prepare('SELECT COUNT(*) as count FROM chapters WHERE course_id = ?').get(course.id);
      const lessonCount: any = db.prepare(`
        SELECT COUNT(*) as count FROM lessons l 
        JOIN chapters ch ON l.chapter_id = ch.id 
        WHERE ch.course_id = ?
      `).get(course.id);
      return { ...course, chapter_count: chapterCount.count, lesson_count: lessonCount.count };
    });

    res.json({ courses: coursesWithStats, total: total.count, page: parseInt(page as string), limit: parseInt(limit as string) });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 获取课程详情
router.get('/:id', (req: AuthRequest, res: Response) => {
  try {
    const course: any = db.prepare(`
      SELECT c.*, cat.name as category_name
      FROM courses c
      LEFT JOIN categories cat ON c.category_id = cat.id
      WHERE c.id = ?
    `).get(req.params.id);

    if (!course) {
      return res.status(404).json({ error: '课程不存在' });
    }

    // 获取章节和课时
    const chapters = db.prepare('SELECT * FROM chapters WHERE course_id = ? ORDER BY sort_order ASC').all(course.id);
    const chaptersWithLessons = chapters.map((chapter: any) => {
      const lessons = db.prepare('SELECT * FROM lessons WHERE chapter_id = ? ORDER BY sort_order ASC').all(chapter.id);
      return { ...chapter, lessons };
    });

    res.json({ ...course, chapters: chaptersWithLessons });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 获取课时详情
router.get('/lessons/:id', (req: AuthRequest, res: Response) => {
  try {
    const lesson: any = db.prepare(`
      SELECT l.*, ch.course_id, ch.title as chapter_title
      FROM lessons l
      JOIN chapters ch ON l.chapter_id = ch.id
      WHERE l.id = ?
    `).get(req.params.id);

    if (!lesson) {
      return res.status(404).json({ error: '课时不存在' });
    }

    res.json(lesson);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 标记课时完成
router.post('/lessons/:id/complete', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const lessonId = req.params.id;
    const lesson: any = db.prepare(`
      SELECT l.*, ch.course_id FROM lessons l
      JOIN chapters ch ON l.chapter_id = ch.id
      WHERE l.id = ?
    `).get(lessonId);

    if (!lesson) {
      return res.status(404).json({ error: '课时不存在' });
    }

    const existing: any = db.prepare('SELECT * FROM learning_records WHERE user_id = ? AND lesson_id = ?').get(req.userId, lessonId);

    if (existing && existing.status === 'completed') {
      return res.json({ message: '已完成', already_completed: true });
    }

    if (existing) {
      db.prepare(`
        UPDATE learning_records SET status = 'completed', progress = 100, completed_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
        WHERE user_id = ? AND lesson_id = ?
      `).run(req.userId, lessonId);
    } else {
      db.prepare(`
        INSERT INTO learning_records (id, user_id, lesson_id, course_id, status, progress, completed_at)
        VALUES (?, ?, ?, ?, 'completed', 100, CURRENT_TIMESTAMP)
      `).run(uuidv4(), req.userId, lessonId, lesson.course_id);
    }

    // 加积分
    addPoints(req.userId!, 'complete_lesson', 10, '完成课时：' + lesson.title);

    // 检查是否完成整个课程
    const totalLessons: any = db.prepare(`
      SELECT COUNT(*) as count FROM lessons l
      JOIN chapters ch ON l.chapter_id = ch.id
      WHERE ch.course_id = ?
    `).get(lesson.course_id);

    const completedLessons: any = db.prepare(`
      SELECT COUNT(*) as count FROM learning_records
      WHERE user_id = ? AND course_id = ? AND status = 'completed'
    `).get(req.userId, lesson.course_id);

    if (totalLessons.count === completedLessons.count) {
      addPoints(req.userId!, 'complete_course', 50, '完成课程');
    }

    res.json({ message: '标记完成', points_earned: 10 });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 获取课程学习进度
router.get('/:id/progress', authMiddleware, (req: AuthRequest, res: Response) => {
  try {
    const courseId = req.params.id;
    
    const totalLessons: any = db.prepare(`
      SELECT COUNT(*) as count FROM lessons l
      JOIN chapters ch ON l.chapter_id = ch.id
      WHERE ch.course_id = ?
    `).get(courseId);

    const completedLessons: any = db.prepare(`
      SELECT COUNT(*) as count FROM learning_records
      WHERE user_id = ? AND course_id = ? AND status = 'completed'
    `).get(req.userId, courseId);

    const completedIds = db.prepare(`
      SELECT lesson_id FROM learning_records
      WHERE user_id = ? AND course_id = ? AND status = 'completed'
    `).all(req.userId, courseId);

    res.json({
      total: totalLessons.count,
      completed: completedLessons.count,
      progress: totalLessons.count > 0 ? Math.round((completedLessons.count / totalLessons.count) * 100) : 0,
      completed_lesson_ids: completedIds.map((r: any) => r.lesson_id)
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 积分工具函数
function addPoints(userId: string, actionType: string, points: number, description: string) {
  try {
    // 检查每日上限
    const rule: any = db.prepare('SELECT * FROM point_rules WHERE action_type = ?').get(actionType);
    if (rule && rule.daily_limit > 0) {
      const todayPoints: any = db.prepare(`
        SELECT COALESCE(SUM(points), 0) as total FROM point_records
        WHERE user_id = ? AND action_type = ? AND date(created_at) = date('now')
      `).get(userId, actionType);
      
      if (todayPoints.total >= rule.daily_limit) {
        return; // 已达每日上限
      }
    }

    db.prepare('INSERT INTO point_records (id, user_id, action_type, points, description) VALUES (?, ?, ?, ?, ?)')
      .run(uuidv4(), userId, actionType, points, description);

    db.prepare('UPDATE users SET total_points = total_points + ? WHERE id = ?').run(points, userId);

    // 检查是否升级
    const user: any = db.prepare('SELECT total_points FROM users WHERE id = ?').get(userId);
    const newLevel: any = db.prepare('SELECT id FROM levels WHERE min_points <= ? ORDER BY min_points DESC LIMIT 1').get(user.total_points);
    
    if (newLevel) {
      db.prepare('UPDATE users SET level = ? WHERE id = ?').run(newLevel.id, userId);
    }
  } catch (error) {
    console.error('Add points error:', error);
  }
}

export { addPoints };
export default router;
