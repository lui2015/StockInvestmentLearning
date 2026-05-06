import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import './Admin.css';

export default function AdminCourses() {
  const [activeTab, setActiveTab] = useState<'courses' | 'categories'>('courses');
  const [courses, setCourses] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showCatModal, setShowCatModal] = useState(false);
  const [editCourse, setEditCourse] = useState<any>(null);
  const [editCategory, setEditCategory] = useState<any>(null);
  const [form, setForm] = useState({ title: '', description: '', category_id: '', difficulty: 'beginner', status: 'draft' });
  const [catForm, setCatForm] = useState({ name: '', description: '', icon: '', difficulty: 'beginner', sort_order: 0 });

  const loadData = () => {
    api.get('/courses', { params: { status: 'all', limit: 100 } }).then(res => setCourses(res.data.courses || [])).catch(console.error);
    api.get('/courses/categories').then(res => setCategories(res.data)).catch(console.error);
  };

  useEffect(() => { loadData(); }, []);

  // === Course operations ===
  const openCreateCourse = () => {
    setEditCourse(null);
    setForm({ title: '', description: '', category_id: categories[0]?.id || '', difficulty: 'beginner', status: 'draft' });
    setShowModal(true);
  };

  const openEditCourse = (course: any) => {
    setEditCourse(course);
    setForm({ title: course.title, description: course.description, category_id: course.category_id, difficulty: course.difficulty, status: course.status });
    setShowModal(true);
  };

  const handleSaveCourse = async () => {
    try {
      if (editCourse) {
        await api.put(`/admin/courses/${editCourse.id}`, form);
      } else {
        await api.post('/admin/courses', form);
      }
      setShowModal(false);
      loadData();
    } catch (err: any) {
      alert(err.response?.data?.error || '操作失败');
    }
  };

  const handleDeleteCourse = async (id: string) => {
    if (!confirm('确定删除此课程？')) return;
    await api.delete(`/admin/courses/${id}`);
    loadData();
  };

  // === Category operations ===
  const openCreateCategory = () => {
    setEditCategory(null);
    setCatForm({ name: '', description: '', icon: '', difficulty: 'beginner', sort_order: categories.length });
    setShowCatModal(true);
  };

  const openEditCategory = (cat: any) => {
    setEditCategory(cat);
    setCatForm({ name: cat.name, description: cat.description || '', icon: cat.icon || '', difficulty: cat.difficulty, sort_order: cat.sort_order });
    setShowCatModal(true);
  };

  const handleSaveCategory = async () => {
    try {
      if (editCategory) {
        await api.put(`/admin/categories/${editCategory.id}`, catForm);
      } else {
        await api.post('/admin/categories', catForm);
      }
      setShowCatModal(false);
      loadData();
    } catch (err: any) {
      alert(err.response?.data?.error || '操作失败');
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm('确定删除此分类？分类下不能有课程。')) return;
    try {
      await api.delete(`/admin/categories/${id}`);
      loadData();
    } catch (err: any) {
      alert(err.response?.data?.error || '删除失败');
    }
  };

  const difficultyMap: Record<string, string> = { beginner: '入门', intermediate: '进阶', advanced: '高级' };
  const statusMap: Record<string, string> = { draft: '草稿', published: '已发布', archived: '已归档' };

  return (
    <div>
      <div className="admin-toolbar">
        <div className="admin-toolbar-left">
          <h2>课程管理</h2>
        </div>
        <div className="admin-toolbar-right">
          {activeTab === 'courses' && (
            <button className="btn btn-primary" onClick={openCreateCourse}>+ 新建课程</button>
          )}
          {activeTab === 'categories' && (
            <button className="btn btn-primary" onClick={openCreateCategory}>+ 新建分类</button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs" style={{marginBottom: '20px'}}>
        <button className={`tab ${activeTab === 'courses' ? 'active' : ''}`} onClick={() => setActiveTab('courses')}>课程列表</button>
        <button className={`tab ${activeTab === 'categories' ? 'active' : ''}`} onClick={() => setActiveTab('categories')}>分类目录</button>
      </div>

      {/* Courses Tab */}
      {activeTab === 'courses' && (
        <div className="admin-table">
          <table>
            <thead>
              <tr>
                <th>课程名称</th>
                <th>分类</th>
                <th>难度</th>
                <th>状态</th>
                <th>章节/课时</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {courses.length === 0 && (
                <tr><td colSpan={6} style={{textAlign:'center', padding:'40px', color:'var(--text-lighter)'}}>暂无课程，点击上方按钮创建</td></tr>
              )}
              {courses.map(course => (
                <tr key={course.id}>
                  <td><strong style={{color: 'var(--text)'}}>{course.title}</strong></td>
                  <td>{course.category_name || '-'}</td>
                  <td><span className="badge badge-secondary">{difficultyMap[course.difficulty]}</span></td>
                  <td><span className={`badge ${course.status === 'published' ? 'badge-success' : course.status === 'draft' ? 'badge-warning' : 'badge-danger'}`}>{statusMap[course.status]}</span></td>
                  <td>{course.chapter_count || 0} 章 / {course.lesson_count || 0} 课时</td>
                  <td>
                    <div style={{display:'flex',gap:'6px'}}>
                      <Link to={`/admin/courses/${course.id}`} className="btn btn-sm btn-primary">编辑内容</Link>
                      <button className="btn btn-sm btn-outline" onClick={() => openEditCourse(course)}>修改信息</button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDeleteCourse(course.id)}>删除</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Categories Tab */}
      {activeTab === 'categories' && (
        <div className="admin-table">
          <table>
            <thead>
              <tr>
                <th>排序</th>
                <th>图标</th>
                <th>分类名称</th>
                <th>描述</th>
                <th>难度级别</th>
                <th>课程数</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {categories.length === 0 && (
                <tr><td colSpan={7} style={{textAlign:'center', padding:'40px', color:'var(--text-lighter)'}}>暂无分类，点击上方按钮创建</td></tr>
              )}
              {categories.map(cat => {
                const courseCount = courses.filter(c => c.category_id === cat.id).length;
                return (
                  <tr key={cat.id}>
                    <td>{cat.sort_order}</td>
                    <td style={{fontSize:'20px'}}>{cat.icon || '📁'}</td>
                    <td><strong style={{color: 'var(--text)'}}>{cat.name}</strong></td>
                    <td style={{color: 'var(--text-light)', maxWidth:'200px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>{cat.description || '-'}</td>
                    <td><span className="badge badge-secondary">{difficultyMap[cat.difficulty]}</span></td>
                    <td>{courseCount}</td>
                    <td>
                      <div style={{display:'flex',gap:'6px'}}>
                        <button className="btn btn-sm btn-outline" onClick={() => openEditCategory(cat)}>编辑</button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleDeleteCategory(cat.id)}>删除</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Course Modal */}
      {showModal && (
        <div className="admin-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()}>
            <h3>{editCourse ? '编辑课程' : '新建课程'}</h3>
            <div className="form-group">
              <label className="form-label">课程名称</label>
              <input className="form-input" value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="请输入课程名称" />
            </div>
            <div className="form-group">
              <label className="form-label">描述</label>
              <textarea className="form-textarea" value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="课程简要描述" />
            </div>
            <div className="form-group">
              <label className="form-label">所属分类</label>
              <select className="form-select" value={form.category_id} onChange={e => setForm({...form, category_id: e.target.value})}>
                <option value="">请选择分类</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
              </select>
            </div>
            <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px'}}>
              <div className="form-group">
                <label className="form-label">难度</label>
                <select className="form-select" value={form.difficulty} onChange={e => setForm({...form, difficulty: e.target.value})}>
                  <option value="beginner">入门</option>
                  <option value="intermediate">进阶</option>
                  <option value="advanced">高级</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">状态</label>
                <select className="form-select" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                  <option value="draft">草稿</option>
                  <option value="published">已发布</option>
                  <option value="archived">已归档</option>
                </select>
              </div>
            </div>
            <div className="admin-modal-actions">
              <button className="btn btn-outline" onClick={() => setShowModal(false)}>取消</button>
              <button className="btn btn-primary" onClick={handleSaveCourse}>保存</button>
            </div>
          </div>
        </div>
      )}

      {/* Category Modal */}
      {showCatModal && (
        <div className="admin-modal-overlay" onClick={() => setShowCatModal(false)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()}>
            <h3>{editCategory ? '编辑分类' : '新建分类'}</h3>
            <div className="form-group">
              <label className="form-label">分类名称</label>
              <input className="form-input" value={catForm.name} onChange={e => setCatForm({...catForm, name: e.target.value})} placeholder="如：股票基础、技术分析" />
            </div>
            <div className="form-group">
              <label className="form-label">描述</label>
              <input className="form-input" value={catForm.description} onChange={e => setCatForm({...catForm, description: e.target.value})} placeholder="分类简要描述" />
            </div>
            <div style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'12px'}}>
              <div className="form-group">
                <label className="form-label">图标（Emoji）</label>
                <input className="form-input" value={catForm.icon} onChange={e => setCatForm({...catForm, icon: e.target.value})} placeholder="📚" />
              </div>
              <div className="form-group">
                <label className="form-label">难度级别</label>
                <select className="form-select" value={catForm.difficulty} onChange={e => setCatForm({...catForm, difficulty: e.target.value})}>
                  <option value="beginner">入门</option>
                  <option value="intermediate">进阶</option>
                  <option value="advanced">高级</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">排序</label>
                <input type="number" className="form-input" value={catForm.sort_order} onChange={e => setCatForm({...catForm, sort_order: parseInt(e.target.value) || 0})} />
              </div>
            </div>
            <div className="admin-modal-actions">
              <button className="btn btn-outline" onClick={() => setShowCatModal(false)}>取消</button>
              <button className="btn btn-primary" onClick={handleSaveCategory}>保存</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
