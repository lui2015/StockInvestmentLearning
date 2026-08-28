import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_PATH = path.join(__dirname, '..', 'data', 'database.sqlite');

// Ensure data directory exists
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(DB_PATH);

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDatabase() {
  db.exec(`
    -- 用户表
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE,
      phone TEXT UNIQUE,
      password_hash TEXT NOT NULL,
      nickname TEXT NOT NULL,
      avatar TEXT DEFAULT '',
      bio TEXT DEFAULT '',
      role TEXT DEFAULT 'user' CHECK(role IN ('user', 'admin')),
      level INTEGER DEFAULT 1,
      total_points INTEGER DEFAULT 0,
      status TEXT DEFAULT 'active' CHECK(status IN ('active', 'banned', 'muted')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Banner轮播图表
    CREATE TABLE IF NOT EXISTS banners (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      subtitle TEXT DEFAULT '',
      image_url TEXT DEFAULT '',
      link_url TEXT DEFAULT '',
      link_text TEXT DEFAULT '',
      bg_gradient TEXT DEFAULT 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)',
      sort_order INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- 课程分类表
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      icon TEXT DEFAULT '',
      difficulty TEXT DEFAULT 'beginner' CHECK(difficulty IN ('beginner', 'intermediate', 'advanced')),
      sort_order INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- 课程表
    CREATE TABLE IF NOT EXISTS courses (
      id TEXT PRIMARY KEY,
      category_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      cover TEXT DEFAULT '',
      difficulty TEXT DEFAULT 'beginner' CHECK(difficulty IN ('beginner', 'intermediate', 'advanced')),
      status TEXT DEFAULT 'draft' CHECK(status IN ('draft', 'published', 'archived')),
      student_count INTEGER DEFAULT 0,
      rating REAL DEFAULT 0,
      sort_order INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );

    -- 章节表
    CREATE TABLE IF NOT EXISTS chapters (
      id TEXT PRIMARY KEY,
      course_id TEXT NOT NULL,
      title TEXT NOT NULL,
      sort_order INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
    );

    -- 课时表
    CREATE TABLE IF NOT EXISTS lessons (
      id TEXT PRIMARY KEY,
      chapter_id TEXT NOT NULL,
      title TEXT NOT NULL,
      type TEXT DEFAULT 'text' CHECK(type IN ('text', 'video', 'mixed')),
      content TEXT DEFAULT '',
      video_url TEXT DEFAULT '',
      duration INTEGER DEFAULT 0,
      sort_order INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (chapter_id) REFERENCES chapters(id) ON DELETE CASCADE
    );

    -- 学习记录表
    CREATE TABLE IF NOT EXISTS learning_records (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      lesson_id TEXT NOT NULL,
      course_id TEXT NOT NULL,
      status TEXT DEFAULT 'in_progress' CHECK(status IN ('in_progress', 'completed')),
      progress INTEGER DEFAULT 0,
      completed_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, lesson_id),
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (lesson_id) REFERENCES lessons(id)
    );

    -- 帖子表
    CREATE TABLE IF NOT EXISTS posts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      category TEXT DEFAULT 'experience' CHECK(category IN ('experience', 'record', 'question', 'insight', 'discussion')),
      category_id TEXT,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      status TEXT DEFAULT 'published' CHECK(status IN ('pending', 'published', 'rejected', 'deleted')),
      is_pinned INTEGER DEFAULT 0,
      is_featured INTEGER DEFAULT 0,
      view_count INTEGER DEFAULT 0,
      like_count INTEGER DEFAULT 0,
      comment_count INTEGER DEFAULT 0,
      favorite_count INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    -- 评论表
    CREATE TABLE IF NOT EXISTS comments (
      id TEXT PRIMARY KEY,
      post_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      parent_id TEXT,
      content TEXT NOT NULL,
      like_count INTEGER DEFAULT 0,
      status TEXT DEFAULT 'active' CHECK(status IN ('active', 'deleted')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (parent_id) REFERENCES comments(id)
    );

    -- 点赞表
    CREATE TABLE IF NOT EXISTS likes (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      target_type TEXT NOT NULL CHECK(target_type IN ('post', 'comment')),
      target_id TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, target_type, target_id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    -- 收藏表
    CREATE TABLE IF NOT EXISTS favorites (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      target_type TEXT NOT NULL CHECK(target_type IN ('post', 'lesson', 'course')),
      target_id TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, target_type, target_id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    -- 关注表
    CREATE TABLE IF NOT EXISTS follows (
      id TEXT PRIMARY KEY,
      follower_id TEXT NOT NULL,
      following_id TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(follower_id, following_id),
      FOREIGN KEY (follower_id) REFERENCES users(id),
      FOREIGN KEY (following_id) REFERENCES users(id)
    );

    -- 积分记录表
    CREATE TABLE IF NOT EXISTS point_records (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      action_type TEXT NOT NULL,
      points INTEGER NOT NULL,
      description TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    -- 等级配置表
    CREATE TABLE IF NOT EXISTS levels (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      min_points INTEGER NOT NULL,
      badge_icon TEXT DEFAULT '',
      description TEXT DEFAULT ''
    );

    -- 积分规则配置表
    CREATE TABLE IF NOT EXISTS point_rules (
      id TEXT PRIMARY KEY,
      action_type TEXT UNIQUE NOT NULL,
      points INTEGER NOT NULL,
      daily_limit INTEGER DEFAULT 0,
      description TEXT DEFAULT ''
    );

    -- 举报表
    CREATE TABLE IF NOT EXISTS reports (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      target_type TEXT NOT NULL CHECK(target_type IN ('post', 'comment', 'user')),
      target_id TEXT NOT NULL,
      reason TEXT NOT NULL,
      status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'resolved', 'dismissed')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    -- 通知表
    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      content TEXT DEFAULT '',
      is_read INTEGER DEFAULT 0,
      related_id TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    -- 系统配置表
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    -- 初始化阶段配置
    INSERT OR IGNORE INTO settings (key, value) VALUES
      ('stages', '[{"key":"beginner","label":"入门"},{"key":"intermediate","label":"进阶"},{"key":"advanced","label":"高级"}]');

    -- 初始化等级数据
    DELETE FROM levels;
    INSERT INTO levels (id, name, min_points, badge_icon, description) VALUES
      (1, '书生', 0, '📖', '初入股市，勤学好问'),
      (2, '秀才', 200, '🎓', '略有所成，崭露头角'),
      (3, '榜样', 1000, '🌟', '学有所长，乐于分享'),
      (4, '探花', 3000, '🌸', '投资达人，社区之星'),
      (5, '状元', 8000, '👑', '股市导师，众望所归');

    -- 初始化积分规则
    INSERT OR IGNORE INTO point_rules (id, action_type, points, daily_limit, description) VALUES
      ('pr1', 'complete_lesson', 10, 100, '完成一个课时'),
      ('pr2', 'complete_course', 50, 0, '完成一门课程'),
      ('pr3', 'streak_7days', 30, 0, '连续学习打卡7天'),
      ('pr4', 'create_post', 20, 60, '发布一篇帖子'),
      ('pr5', 'post_featured', 100, 0, '帖子被评为精华'),
      ('pr6', 'create_comment', 5, 50, '发表一条评论'),
      ('pr7', 'receive_like', 2, 30, '获得一个点赞'),
      ('pr8', 'receive_favorite', 3, 30, '帖子被收藏');

    -- 初始化Banner数据
    INSERT OR IGNORE INTO banners (id, title, subtitle, link_url, link_text, bg_gradient, sort_order, is_active) VALUES
      ('b1', '从零开始，系统学习股票投资', '专业课程体系 · 实战经验分享 · 互动成长社区', '/courses', '开始学习', 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)', 0, 1),
      ('b2', '加入社区，与万千股民交流', '分享投资心得，碰撞智慧火花，一起成长进步', '/community', '加入社区', 'linear-gradient(135deg, #000428 0%, #004e92 100%)', 1, 1),
      ('b3', '成长体系，记录你的投资进阶之路', '学习积分·等级徽章·排行榜，激励持续成长', '/leaderboard', '查看排行', 'linear-gradient(135deg, #1a002e 0%, #6a0572 50%, #0f0c29 100%)', 2, 1);
  `);

  try {
    const cols: any[] = db.prepare('PRAGMA table_info(posts)').all();
    if (!cols.some((col) => col.name === 'category_id')) {
      db.exec('ALTER TABLE posts ADD COLUMN category_id TEXT');
    }
  } catch (error) {
    console.error('Migrate posts.category_id failed:', error);
  }
}

export default db;
