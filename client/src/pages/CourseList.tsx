import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../utils/api';
import './CourseList.css';

function articleExcerpt(html: string) {
  return (html || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 80);
}

export default function CourseList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [courses, setCourses] = useState<any[]>([]);
  const [articles, setArticles] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [stages, setStages] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const currentType = searchParams.get('type') === 'article' ? 'article' : 'course';
  const currentCategory = searchParams.get('category') || '';
  const currentDifficulty = searchParams.get('difficulty') || '';
  const currentPage = parseInt(searchParams.get('page') || '1');
  const isArticle = currentType === 'article';

  useEffect(() => {
    api.get('/courses/categories').then(res => setCategories(Array.isArray(res.data) ? res.data : [])).catch(console.error);
    api.get('/auth/stages').then(res => setStages(Array.isArray(res.data) ? res.data : [])).catch(console.error);
  }, []);

  useEffect(() => {
    setLoading(true);
    if (isArticle) {
      const params: any = { page: currentPage, limit: 12, sort: 'latest' };
      if (currentCategory) params.category_id = currentCategory;
      if (currentDifficulty) params.difficulty = currentDifficulty;
      api.get('/posts', { params })
        .then(res => {
          setArticles(res.data.posts || []);
          setTotal(res.data.total || 0);
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    } else {
      const params: any = { page: currentPage, limit: 12 };
      if (currentCategory) params.category_id = currentCategory;
      if (currentDifficulty) params.difficulty = currentDifficulty;
      api.get('/courses', { params })
        .then(res => {
          setCourses(res.data.courses || []);
          setTotal(res.data.total || 0);
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [currentType, currentCategory, currentDifficulty, currentPage, isArticle]);

  const difficultyMap: Record<string, string> = { beginner: '入门', intermediate: '进阶', advanced: '高级' };
  stages.forEach(s => { difficultyMap[s.key] = s.label; });

  const updateParams = (mutate: (params: URLSearchParams) => void) => {
    const next = new URLSearchParams(searchParams);
    mutate(next);
    setSearchParams(next);
  };

  const switchType = (type: 'course' | 'article') => {
    updateParams(p => {
      if (type === 'article') p.set('type', 'article');
      else p.delete('type');
      p.set('page', '1');
    });
  };

  return (
    <div className="container course-list-page">
      <h1 className="page-title">学习中心</h1>

      <div className="filter-bar">
        <div className="filter-group">
          <span className="filter-label">阶段：</span>
          <button className={`filter-tag ${!currentDifficulty ? 'active' : ''}`}
            onClick={() => { updateParams(p => { p.delete('difficulty'); p.set('page', '1'); }); }}>全部</button>
          {stages.map(s => (
            <button key={s.key} className={`filter-tag ${currentDifficulty === s.key ? 'active' : ''}`}
              onClick={() => { updateParams(p => { p.set('difficulty', s.key); p.set('page', '1'); }); }}>
              {s.label}
            </button>
          ))}
        </div>
        <div className="filter-group">
          <span className="filter-label">分类：</span>
          <button className={`filter-tag ${!currentCategory ? 'active' : ''}`}
            onClick={() => { updateParams(p => { p.delete('category'); p.set('page', '1'); }); }}>全部</button>
          {categories.map(cat => (
            <button key={cat.id} className={`filter-tag ${currentCategory === cat.id ? 'active' : ''}`}
              onClick={() => { updateParams(p => { p.set('category', cat.id); p.set('page', '1'); }); }}>
              {cat.icon} {cat.name}
            </button>
          ))}
        </div>
        <div className="filter-group">
          <span className="filter-label">类型：</span>
          <button className={`filter-tag ${!isArticle ? 'active' : ''}`} onClick={() => switchType('course')}>课程</button>
          <button className={`filter-tag ${isArticle ? 'active' : ''}`} onClick={() => switchType('article')}>文章</button>
        </div>
      </div>

      {loading ? (
        <div className="empty"><p>加载中...</p></div>
      ) : isArticle ? (
        articles.length === 0 ? (
          <div className="empty"><div className="empty-icon">📭</div><p>暂无文章</p></div>
        ) : (
          <>
            <div className="article-grid">
              {articles.map(article => (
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
            </div>
            {total > 12 && (
              <div className="pagination">
                <button disabled={currentPage <= 1} onClick={() => { updateParams(p => { p.set('page', String(currentPage - 1)); }); }}>上一页</button>
                <span>第 {currentPage} 页</span>
                <button disabled={currentPage * 12 >= total} onClick={() => { updateParams(p => { p.set('page', String(currentPage + 1)); }); }}>下一页</button>
              </div>
            )}
          </>
        )
      ) : courses.length === 0 ? (
        <div className="empty"><div className="empty-icon">📭</div><p>暂无课程</p></div>
      ) : (
        <>
          <div className="course-grid">
            {courses.map(course => (
              <Link to={`/courses/${course.id}`} key={course.id} className="course-card card">
                <div className="course-cover" style={{background: course.difficulty === 'beginner' ? 'linear-gradient(135deg, #43cea2, #185a9d)' : course.difficulty === 'intermediate' ? 'linear-gradient(135deg, #f093fb, #f5576c)' : 'linear-gradient(135deg, #4facfe, #00f2fe)'}}>
                  <span className="course-cover-icon">📖</span>
                </div>
                <div className="card-body">
                  <div className="course-meta">
                    <span className={`badge badge-${course.difficulty === 'beginner' ? 'success' : course.difficulty === 'advanced' ? 'danger' : 'warning'}`}>
                      {difficultyMap[course.difficulty] || course.difficulty}
                    </span>
                    <span className="course-stats">{course.lesson_count || 0} 课时</span>
                  </div>
                  <h3 className="course-title">{course.title}</h3>
                  <p className="course-desc">{course.description}</p>
                  <div className="course-footer">
                    <span>👤 {course.student_count} 人学习</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          {total > 12 && (
            <div className="pagination">
              <button disabled={currentPage <= 1} onClick={() => { updateParams(p => { p.set('page', String(currentPage - 1)); }); }}>上一页</button>
              <span>第 {currentPage} 页</span>
              <button disabled={currentPage * 12 >= total} onClick={() => { updateParams(p => { p.set('page', String(currentPage + 1)); }); }}>下一页</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
