import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import './Home.css';

export default function Home() {
  const [banners, setBanners] = useState<any[]>([]);
  const [currentBanner, setCurrentBanner] = useState(0);
  const [courses, setCourses] = useState<any[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([
      api.get('/auth/banners'),
      api.get('/courses', { params: { limit: 6 } }),
      api.get('/posts', { params: { limit: 5, sort: 'hot' } }),
      api.get('/users/leaderboard', { params: { type: 'total' } }),
    ]).then(([bannersRes, coursesRes, postsRes, leaderRes]) => {
      setBanners(bannersRes.data || []);
      setCourses(coursesRes.data.courses || []);
      setPosts(postsRes.data.posts || []);
      setLeaderboard((leaderRes.data || []).slice(0, 5));
    }).catch(console.error);
  }, []);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentBanner(prev => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  const difficultyMap: Record<string, string> = { beginner: '入门', intermediate: '进阶', advanced: '高级' };
  const coverGradients = [
    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
  ];

  return (
    <div className="home">
      {/* Banner */}
      <section className="banner-section">
        <div className="banner-carousel">
          {banners.map((banner, index) => (
            <div key={banner.id} className={`banner-slide ${index === currentBanner ? 'active' : ''}`} style={{ background: banner.bg_gradient }}>
              <div className="container banner-content">
                <h1 className="banner-title">{banner.title}</h1>
                <p className="banner-subtitle">{banner.subtitle}</p>
                {banner.link_url && (
                  <Link to={banner.link_url} className="btn btn-primary btn-lg banner-cta">
                    {banner.link_text || '了解更多'} →
                  </Link>
                )}
              </div>
              <div className="banner-decoration"></div>
            </div>
          ))}
          {banners.length === 0 && (
            <div className="banner-slide active" style={{ background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)' }}>
              <div className="container banner-content">
                <h1 className="banner-title">从零开始，系统学习股票投资</h1>
                <p className="banner-subtitle">专业课程体系 · 实战经验分享 · 互动成长社区</p>
                <Link to="/courses" className="btn btn-primary btn-lg banner-cta">开始学习 →</Link>
              </div>
              <div className="banner-decoration"></div>
            </div>
          )}
        </div>
        {banners.length > 1 && (
          <div className="banner-dots">
            {banners.map((_, i) => (
              <button key={i} className={`banner-dot ${i === currentBanner ? 'active' : ''}`} onClick={() => setCurrentBanner(i)} />
            ))}
          </div>
        )}
      </section>

      {/* Quick Stats */}
      <section className="quick-stats">
        <div className="container">
          <div className="stats-row">
            <div className="stat-card-mini">
              <span className="stat-card-mini-icon">📚</span>
              <div><span className="stat-card-mini-value">{courses.length}+</span><span className="stat-card-mini-label">精品课程</span></div>
            </div>
            <div className="stat-card-mini">
              <span className="stat-card-mini-icon">👥</span>
              <div><span className="stat-card-mini-value">{leaderboard.length * 100}+</span><span className="stat-card-mini-label">活跃学员</span></div>
            </div>
            <div className="stat-card-mini">
              <span className="stat-card-mini-icon">💬</span>
              <div><span className="stat-card-mini-value">{posts.length * 50}+</span><span className="stat-card-mini-label">经验帖子</span></div>
            </div>
            <div className="stat-card-mini">
              <span className="stat-card-mini-icon">🏆</span>
              <div><span className="stat-card-mini-value">5</span><span className="stat-card-mini-label">成长等级</span></div>
            </div>
          </div>
        </div>
      </section>

      {/* Courses */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div className="section-title-group">
              <h2>推荐课程</h2>
              <p className="section-subtitle">从入门到进阶，系统化学习路径</p>
            </div>
            <Link to="/courses" className="btn btn-outline btn-sm">查看全部 →</Link>
          </div>
          <div className="course-grid">
            {courses.map((course, idx) => (
              <Link to={`/courses/${course.id}`} key={course.id} className="course-card card">
                <div className="course-cover" style={{background: coverGradients[idx % coverGradients.length]}}>
                  <span className="course-cover-icon">📖</span>
                  <span className={`course-cover-badge badge-${course.difficulty === 'beginner' ? 'success' : course.difficulty === 'advanced' ? 'danger' : 'warning'}`}>
                    {difficultyMap[course.difficulty]}
                  </span>
                </div>
                <div className="card-body">
                  <h3 className="course-title">{course.title}</h3>
                  <p className="course-desc">{course.description}</p>
                  <div className="course-footer">
                    <span className="course-lessons">📝 {course.lesson_count || 0} 课时</span>
                    <span className="course-students">👤 {course.student_count}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Community & Leaderboard */}
      <section className="section section-alt">
        <div className="container home-grid">
          <div className="home-posts">
            <div className="section-header">
              <div className="section-title-group">
                <h2>热门讨论</h2>
                <p className="section-subtitle">和万千股民交流分享</p>
              </div>
              <Link to="/community" className="btn btn-outline btn-sm">查看全部 →</Link>
            </div>
            <div className="post-list-home">
              {posts.map((post, idx) => (
                <Link to={`/posts/${post.id}`} key={post.id} className="post-item-home">
                  <span className="post-item-index">{idx + 1}</span>
                  <div className="post-item-content">
                    <h4>{post.title}</h4>
                    <div className="post-item-meta">
                      <span className="post-item-author">{post.nickname}</span>
                      <span>👍 {post.like_count}</span>
                      <span>💬 {post.comment_count}</span>
                    </div>
                  </div>
                  <span className="post-item-arrow">›</span>
                </Link>
              ))}
              {posts.length === 0 && <div className="empty"><p>暂无帖子</p></div>}
            </div>
          </div>
          <div className="home-leaderboard">
            <div className="section-header">
              <div className="section-title-group">
                <h2>积分排行</h2>
              </div>
              <Link to="/leaderboard" className="btn btn-ghost btn-sm">更多 →</Link>
            </div>
            <div className="leaderboard-list">
              {leaderboard.map((user, index) => (
                <div key={user.id} className="leaderboard-item">
                  <span className={`rank rank-${index + 1}`}>
                    {index < 3 ? ['🥇','🥈','🥉'][index] : index + 1}
                  </span>
                  <span className="leaderboard-avatar">{user.nickname[0]}</span>
                  <div className="leaderboard-info">
                    <span className="leaderboard-name">{user.nickname}</span>
                    <span className="leaderboard-points">{user.total_points} 积分</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
