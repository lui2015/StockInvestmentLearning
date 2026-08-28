import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';
import { useAuthStore } from '../store/auth';
import './LessonView.css';

export default function LessonView() {
  const { id } = useParams();
  const [lesson, setLesson] = useState<any>(null);
  const [completed, setCompleted] = useState(false);
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/courses/lessons/${id}`).then(res => setLesson(res.data)).catch(console.error);
  }, [id]);

  const handleComplete = async () => {
    try {
      const res = await api.post(`/courses/lessons/${id}/complete`);
      setCompleted(true);
      if (!res.data.already_completed) {
        alert(`🎉 课时完成！获得 ${res.data.points_earned || 10} 积分`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (!lesson) return <div className="container"><div className="empty"><p>加载中...</p></div></div>;

  return (
    <div className="lesson-page">
      <div className="container">
        <div className="lesson-header">
          <button className="btn btn-ghost" onClick={() => navigate(-1)}>← 返回课程</button>
          <h1>{lesson.title}</h1>
          <div className="lesson-meta">
            <span className="tag">{lesson.type === 'video' ? '🎬 视频课时' : '📄 图文课时'}</span>
            {lesson.chapter_title && <span className="tag">{lesson.chapter_title}</span>}
          </div>
        </div>

        <div className="lesson-content-wrapper">
          {lesson.video_url && (
            <div className="lesson-video">
              <video controls src={lesson.video_url} className="video-player">
                您的浏览器不支持视频播放
              </video>
            </div>
          )}

          <div className="lesson-content" dangerouslySetInnerHTML={{ __html: lesson.content }} />

          <div className="lesson-actions">
            {isAuthenticated ? (
              !completed ? (
                <button className="btn btn-primary btn-lg" onClick={handleComplete}>
                  ✓ 标记为已完成
                </button>
              ) : (
                <div className="lesson-completed">
                  <span>✅ 已完成此课时</span>
                </div>
              )
            ) : (
              <Link to="/login" className="btn btn-outline">登录后可记录学习进度</Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
