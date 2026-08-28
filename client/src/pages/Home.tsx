import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import './Home.css';

const difficultyMap: Record<string, string> = { beginner: '入门', intermediate: '进阶', advanced: '高级' };

function articleExcerpt(html: string) {
  return (html || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 80);
}
const coverGradients = [
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
];

export default function Home() {
  const [categories, setCategories] = useState<any[]>([]);
  const [articles, setArticles] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([
      api.get('/courses/categories'),
      api.get('/posts', { params: { limit: 4, sort: 'hot' } }),
      api.get('/courses', { params: { limit: 6 } }),
    ]).then(([categoriesRes, articlesRes, coursesRes]) => {
      setCategories(Array.isArray(categoriesRes.data) ? categoriesRes.data : []);
      setArticles(Array.isArray(articlesRes.data?.posts) ? articlesRes.data.posts : []);
      setCourses(Array.isArray(coursesRes.data?.courses) ? coursesRes.data.courses : []);
    }).catch(console.error);
  }, []);

  return (
    <div className="home">
      <section className="section academy-section">
        <div className="container">
          <div className="section-header">
            <div className="section-title-group">
              <h2>学堂分类</h2>
              <p className="section-subtitle">按主题系统学习，选一个学堂开始</p>
            </div>
            <Link to="/courses" className="btn btn-outline btn-sm">全部课程 →</Link>
          </div>
          <div className="academy-grid">
            {categories.map((cat) => (
              <Link to={`/courses?category=${cat.id}`} key={cat.id} className="academy-card">
                <span className="academy-icon">{cat.icon || '📘'}</span>
                <div className="academy-body">
                  <h3>{cat.name}</h3>
                  <p>{cat.description}</p>
                  <div className="academy-meta">
                    <span className={`academy-level academy-level-${cat.difficulty}`}>
                      {difficultyMap[cat.difficulty] || '入门'}
                    </span>
                    <span className="academy-count">{cat.course_count || 0} 门课程</span>
                  </div>
                </div>
                <span className="academy-arrow">→</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <div className="section-title-group">
              <h2>推荐文章</h2>
              <p className="section-subtitle">精选投资思考与实战分享</p>
            </div>
            <Link to="/courses?type=article" className="btn btn-outline btn-sm">查看全部 →</Link>
          </div>
          <div className="article-grid">
            {articles.map((article) => (
              <Link to={`/posts/${article.id}`} key={article.id} className="article-card">
                <span className="article-tag">{article.academy_icon} {article.academy_name || '文章'}</span>
                <h3>{article.title}</h3>
                <p>{articleExcerpt(article.content)}</p>
                <div className="article-meta">
                  <span>{article.nickname}</span>
                  <span>👁 {article.view_count || 0}</span>
                  <span>👍 {article.like_count || 0}</span>
                </div>
              </Link>
            ))}
            {articles.length === 0 && <div className="empty"><p>暂无文章</p></div>}
          </div>
        </div>
      </section>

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
    </div>
  );
}
