import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../utils/api';
import './CourseList.css';

export default function CourseList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [courses, setCourses] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [stages, setStages] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const currentCategory = searchParams.get('category') || '';
  const currentDifficulty = searchParams.get('difficulty') || '';
  const currentPage = parseInt(searchParams.get('page') || '1');

  useEffect(() => {
    api.get('/courses/categories').then(res => setCategories(res.data)).catch(console.error);
    api.get('/auth/stages').then(res => setStages(res.data)).catch(console.error);
  }, []);

  useEffect(() => {
    setLoading(true);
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
  }, [currentCategory, currentDifficulty, currentPage]);

  const difficultyMap: Record<string, string> = {};
  stages.forEach(s => { difficultyMap[s.key] = s.label; });

  return (
    <div className="container course-list-page">
      <h1 className="page-title">课程中心</h1>

      <div className="filter-bar">
        <div className="filter-group">
          <span className="filter-label">阶段：</span>
          <button className={`filter-tag ${!currentDifficulty ? 'active' : ''}`}
            onClick={() => { searchParams.delete('difficulty'); setSearchParams(searchParams); }}>全部</button>
          {stages.map(s => (
            <button key={s.key} className={`filter-tag ${currentDifficulty === s.key ? 'active' : ''}`}
              onClick={() => { searchParams.set('difficulty', s.key); searchParams.set('page', '1'); setSearchParams(searchParams); }}>
              {s.label}
            </button>
          ))}
        </div>
        <div className="filter-group">
          <span className="filter-label">分类：</span>
          <button className={`filter-tag ${!currentCategory ? 'active' : ''}`}
            onClick={() => { searchParams.delete('category'); setSearchParams(searchParams); }}>全部</button>
          {categories.map(cat => (
            <button key={cat.id} className={`filter-tag ${currentCategory === cat.id ? 'active' : ''}`}
              onClick={() => { searchParams.set('category', cat.id); searchParams.set('page', '1'); setSearchParams(searchParams); }}>
              {cat.icon} {cat.name}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="empty"><p>加载中...</p></div>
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
              <button disabled={currentPage <= 1} onClick={() => { searchParams.set('page', String(currentPage - 1)); setSearchParams(searchParams); }}>上一页</button>
              <span>第 {currentPage} 页</span>
              <button disabled={currentPage * 12 >= total} onClick={() => { searchParams.set('page', String(currentPage + 1)); setSearchParams(searchParams); }}>下一页</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
