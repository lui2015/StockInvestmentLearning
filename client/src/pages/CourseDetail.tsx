import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuthStore } from '../store/auth';
import './CourseDetail.css';

export default function CourseDetail() {
  const { id } = useParams();
  const [course, setCourse] = useState<any>(null);
  const [progress, setProgress] = useState<any>(null);
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/courses/${id}`).then(res => setCourse(res.data)).catch(console.error);
    if (isAuthenticated) {
      api.get(`/courses/${id}/progress`).then(res => setProgress(res.data)).catch(() => {});
    }
  }, [id, isAuthenticated]);

  if (!course) return <div className="container"><div className="empty"><p>加载中...</p></div></div>;

  const difficultyMap: Record<string, string> = { beginner: '入门', intermediate: '进阶', advanced: '高级' };
  const totalLessons = course.chapters?.reduce((acc: number, ch: any) => acc + (ch.lessons?.length || 0), 0) || 0;

  return (
    <div className="container course-detail-page">
      <div className="course-detail-header">
        <div className="course-detail-info">
          <div className="course-detail-meta">
            <span className={`badge badge-${course.difficulty === 'beginner' ? 'success' : course.difficulty === 'intermediate' ? 'warning' : 'danger'}`}>
              {difficultyMap[course.difficulty]}
            </span>
            <span className="tag">{course.category_name}</span>
          </div>
          <h1>{course.title}</h1>
          <p className="course-detail-desc">{course.description}</p>
          <div className="course-detail-stats">
            <span>📚 {totalLessons} 课时</span>
            <span>👤 {course.student_count} 人学习</span>
            {course.chapters?.length > 0 && <span>📂 {course.chapters.length} 章节</span>}
          </div>
          {progress && (
            <div className="course-progress">
              <div className="progress-info">
                <span>学习进度</span>
                <span>{progress.progress}%（{progress.completed}/{progress.total}）</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${progress.progress}%` }}></div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="course-chapters">
        <h2>课程目录</h2>
        {course.chapters?.map((chapter: any, chIndex: number) => (
          <div key={chapter.id} className="chapter-item">
            <div className="chapter-header">
              <span className="chapter-index">第{chIndex + 1}章</span>
              <span className="chapter-title">{chapter.title}</span>
              <span className="chapter-count">{chapter.lessons?.length || 0} 课时</span>
            </div>
            <div className="lesson-list">
              {chapter.lessons?.map((lesson: any, lIndex: number) => {
                const isCompleted = progress?.completed_lesson_ids?.includes(lesson.id);
                return (
                  <Link
                    to={isAuthenticated ? `/lessons/${lesson.id}` : '/login'}
                    key={lesson.id}
                    className={`lesson-item ${isCompleted ? 'completed' : ''}`}
                  >
                    <span className="lesson-index">{chIndex + 1}.{lIndex + 1}</span>
                    <span className="lesson-icon">{lesson.type === 'video' ? '🎬' : '📄'}</span>
                    <span className="lesson-title">{lesson.title}</span>
                    {isCompleted && <span className="lesson-done">✓ 已完成</span>}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
