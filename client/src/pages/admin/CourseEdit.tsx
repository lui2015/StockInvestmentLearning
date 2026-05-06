import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import './Admin.css';
import './CourseEdit.css';

export default function AdminCourseEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState<any>(null);
  const [showChapterModal, setShowChapterModal] = useState(false);
  const [showLessonModal, setShowLessonModal] = useState(false);
  const [editChapter, setEditChapter] = useState<any>(null);
  const [editLesson, setEditLesson] = useState<any>(null);
  const [chapterForm, setChapterForm] = useState({ title: '', sort_order: 0 });
  const [lessonForm, setLessonForm] = useState({ chapter_id: '', title: '', type: 'text', content: '', video_url: '', sort_order: 0 });
  const [showPreview, setShowPreview] = useState(false);

  const loadCourse = () => {
    api.get(`/courses/${id}`).then(res => setCourse(res.data)).catch(console.error);
  };

  useEffect(() => { loadCourse(); }, [id]);

  // Chapter operations
  const openAddChapter = () => {
    setEditChapter(null);
    setChapterForm({ title: '', sort_order: (course?.chapters?.length || 0) });
    setShowChapterModal(true);
  };

  const openEditChapter = (ch: any) => {
    setEditChapter(ch);
    setChapterForm({ title: ch.title, sort_order: ch.sort_order });
    setShowChapterModal(true);
  };

  const saveChapter = async () => {
    if (!chapterForm.title.trim()) return alert('请输入章节标题');
    try {
      if (editChapter) {
        await api.put(`/admin/chapters/${editChapter.id}`, chapterForm);
      } else {
        await api.post('/admin/chapters', { course_id: id, ...chapterForm });
      }
      setShowChapterModal(false);
      loadCourse();
    } catch (err: any) {
      alert(err.response?.data?.error || '操作失败');
    }
  };

  const deleteChapter = async (chId: string) => {
    if (!confirm('确定删除此章节及其所有课时？此操作不可恢复。')) return;
    await api.delete(`/admin/chapters/${chId}`);
    loadCourse();
  };

  // Lesson operations
  const openAddLesson = (chapterId: string) => {
    setEditLesson(null);
    const chapter = course.chapters.find((ch: any) => ch.id === chapterId);
    setLessonForm({ chapter_id: chapterId, title: '', type: 'text', content: '', video_url: '', sort_order: chapter?.lessons?.length || 0 });
    setShowPreview(false);
    setShowLessonModal(true);
  };

  const openEditLesson = (lesson: any, chapterId: string) => {
    setEditLesson(lesson);
    setLessonForm({ chapter_id: chapterId, title: lesson.title, type: lesson.type, content: lesson.content || '', video_url: lesson.video_url || '', sort_order: lesson.sort_order });
    setShowPreview(false);
    setShowLessonModal(true);
  };

  const saveLesson = async () => {
    if (!lessonForm.title.trim()) return alert('请输入课时标题');
    try {
      if (editLesson) {
        await api.put(`/admin/lessons/${editLesson.id}`, lessonForm);
      } else {
        await api.post('/admin/lessons', lessonForm);
      }
      setShowLessonModal(false);
      loadCourse();
    } catch (err: any) {
      alert(err.response?.data?.error || '操作失败');
    }
  };

  const deleteLesson = async (lessonId: string) => {
    if (!confirm('确定删除此课时？')) return;
    await api.delete(`/admin/lessons/${lessonId}`);
    loadCourse();
  };

  if (!course) return <div className="empty"><p>加载中...</p></div>;

  const totalLessons = course.chapters?.reduce((acc: number, ch: any) => acc + (ch.lessons?.length || 0), 0) || 0;

  return (
    <div className="course-edit-page">
      <div className="admin-toolbar">
        <div className="admin-toolbar-left">
          <button className="btn btn-ghost" onClick={() => navigate('/admin/courses')}>← 返回课程列表</button>
        </div>
        <button className="btn btn-primary" onClick={openAddChapter}>+ 添加章节</button>
      </div>

      {/* Course info summary */}
      <div className="course-edit-info">
        <h2>{course.title}</h2>
        <div className="course-edit-stats">
          <span className="tag">{course.chapters?.length || 0} 个章节</span>
          <span className="tag">{totalLessons} 个课时</span>
          <span className={`badge ${course.status === 'published' ? 'badge-success' : 'badge-warning'}`}>
            {course.status === 'published' ? '已发布' : course.status === 'draft' ? '草稿' : '已归档'}
          </span>
        </div>
      </div>

      {/* Chapters & Lessons editor */}
      <div className="chapters-editor">
        {course.chapters?.length === 0 && (
          <div className="empty" style={{background:'var(--bg-card)', borderRadius:'var(--radius-lg)', border:'1px dashed var(--border)'}}>
            <div className="empty-icon">📂</div>
            <p>暂无章节，点击上方「添加章节」开始构建课程结构</p>
          </div>
        )}
        {course.chapters?.map((chapter: any, chIdx: number) => (
          <div key={chapter.id} className="chapter-editor-item">
            <div className="chapter-editor-header">
              <div className="chapter-editor-left">
                <span className="chapter-editor-index">第{chIdx + 1}章</span>
                <span className="chapter-editor-title">{chapter.title}</span>
                <span className="chapter-editor-count">{chapter.lessons?.length || 0} 课时</span>
              </div>
              <div className="chapter-editor-actions">
                <button className="btn btn-sm btn-primary" onClick={() => openAddLesson(chapter.id)}>+ 添加课时</button>
                <button className="btn btn-sm btn-outline" onClick={() => openEditChapter(chapter)}>编辑章节</button>
                <button className="btn btn-sm btn-danger" onClick={() => deleteChapter(chapter.id)}>删除</button>
              </div>
            </div>
            <div className="lessons-editor">
              {chapter.lessons?.map((lesson: any, lIdx: number) => (
                <div key={lesson.id} className="lesson-editor-item">
                  <span className="lesson-editor-icon">{lesson.type === 'video' ? '🎬' : lesson.type === 'mixed' ? '📽️' : '📄'}</span>
                  <span className="lesson-editor-title">{chIdx + 1}.{lIdx + 1} {lesson.title}</span>
                  <span className="lesson-editor-type tag">{lesson.type === 'video' ? '视频' : lesson.type === 'mixed' ? '混合' : '图文'}</span>
                  <span className="lesson-editor-has-content tag" style={{color: lesson.content ? 'var(--success)' : 'var(--text-lighter)'}}>
                    {lesson.content ? '有内容' : '待编辑'}
                  </span>
                  <div className="lesson-editor-actions">
                    <button className="btn btn-sm btn-outline" onClick={() => openEditLesson(lesson, chapter.id)}>编辑内容</button>
                    <button className="btn btn-sm btn-danger" onClick={() => deleteLesson(lesson.id)}>删除</button>
                  </div>
                </div>
              ))}
              {(!chapter.lessons || chapter.lessons.length === 0) && (
                <div className="lesson-editor-empty">
                  暂无课时，点击上方「添加课时」
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Chapter Modal */}
      {showChapterModal && (
        <div className="admin-modal-overlay" onClick={() => setShowChapterModal(false)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()}>
            <h3>{editChapter ? '编辑章节' : '添加章节'}</h3>
            <div className="form-group">
              <label className="form-label">章节标题</label>
              <input className="form-input" value={chapterForm.title} onChange={e => setChapterForm({...chapterForm, title: e.target.value})} placeholder="如：认识股票市场" autoFocus />
            </div>
            <div className="form-group">
              <label className="form-label">排序（越小越靠前）</label>
              <input type="number" className="form-input" value={chapterForm.sort_order} onChange={e => setChapterForm({...chapterForm, sort_order: parseInt(e.target.value) || 0})} />
            </div>
            <div className="admin-modal-actions">
              <button className="btn btn-outline" onClick={() => setShowChapterModal(false)}>取消</button>
              <button className="btn btn-primary" onClick={saveChapter}>保存</button>
            </div>
          </div>
        </div>
      )}

      {/* Lesson Modal - Full Featured Editor */}
      {showLessonModal && (
        <div className="admin-modal-overlay" onClick={() => setShowLessonModal(false)}>
          <div className="admin-modal lesson-edit-modal" onClick={e => e.stopPropagation()}>
            <h3>{editLesson ? '编辑课时内容' : '添加课时'}</h3>
            
            <div style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'12px'}}>
              <div className="form-group">
                <label className="form-label">课时标题 *</label>
                <input className="form-input" value={lessonForm.title} onChange={e => setLessonForm({...lessonForm, title: e.target.value})} placeholder="课时标题" />
              </div>
              <div className="form-group">
                <label className="form-label">内容类型</label>
                <select className="form-select" value={lessonForm.type} onChange={e => setLessonForm({...lessonForm, type: e.target.value})}>
                  <option value="text">📄 图文</option>
                  <option value="video">🎬 视频</option>
                  <option value="mixed">📽️ 混合</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">排序</label>
                <input type="number" className="form-input" value={lessonForm.sort_order} onChange={e => setLessonForm({...lessonForm, sort_order: parseInt(e.target.value) || 0})} />
              </div>
            </div>

            {(lessonForm.type === 'video' || lessonForm.type === 'mixed') && (
              <div className="form-group">
                <label className="form-label">视频URL</label>
                <input className="form-input" value={lessonForm.video_url} onChange={e => setLessonForm({...lessonForm, video_url: e.target.value})} placeholder="https://example.com/video.mp4" />
              </div>
            )}

            <div className="form-group">
              <div className="content-editor-header">
                <label className="form-label" style={{marginBottom:0}}>课时内容（支持HTML）</label>
                <div className="content-editor-toolbar">
                  <button type="button" className={`btn btn-sm ${!showPreview ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setShowPreview(false)}>编辑</button>
                  <button type="button" className={`btn btn-sm ${showPreview ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setShowPreview(true)}>预览</button>
                </div>
              </div>
              {!showPreview ? (
                <textarea
                  className="form-textarea content-editor"
                  value={lessonForm.content}
                  onChange={e => setLessonForm({...lessonForm, content: e.target.value})}
                  placeholder={`输入HTML内容，例如：\n<h2>标题</h2>\n<p>正文内容</p>\n<ul>\n  <li>列表项</li>\n</ul>`}
                />
              ) : (
                <div className="content-preview" dangerouslySetInnerHTML={{ __html: lessonForm.content || '<p style="color:var(--text-lighter)">暂无内容</p>' }} />
              )}
              <div className="content-editor-tips">
                <span>支持标签：h2, h3, p, ul, ol, li, table, strong, em, a, img</span>
              </div>
            </div>

            <div className="admin-modal-actions">
              <button className="btn btn-outline" onClick={() => setShowLessonModal(false)}>取消</button>
              <button className="btn btn-primary" onClick={saveLesson}>保存课时</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
