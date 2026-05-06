import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuthStore } from '../store/auth';
import './CreatePost.css';

const categories = [
  { value: 'experience', label: '经验分享' },
  { value: 'record', label: '实盘记录' },
  { value: 'question', label: '提问求助' },
  { value: 'insight', label: '投资心得' },
  { value: 'discussion', label: '热点讨论' },
];

export default function CreatePost() {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('experience');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const editorRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  if (!isAuthenticated) {
    navigate('/login');
    return null;
  }

  const execCommand = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return alert('请选择图片文件');
    if (file.size > 10 * 1024 * 1024) return alert('图片大小不能超过10MB');

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.post('/upload?type=images', formData);
      execCommand('insertHTML', `<img src="${res.data.url}" style="max-width:100%;border-radius:8px;margin:12px 0;" />`);
    } catch (err) {
      alert('图片上传失败');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('video/')) return alert('请选择视频文件');
    if (file.size > 100 * 1024 * 1024) return alert('视频大小不能超过100MB');

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.post('/upload?type=videos', formData);
      execCommand('insertHTML', `<div class="post-video-wrapper"><video controls src="${res.data.url}" style="max-width:100%;border-radius:8px;margin:12px 0;">您的浏览器不支持视频播放</video></div>`);
    } catch (err) {
      alert('视频上传失败');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = editorRef.current?.innerHTML || '';
    if (!title.trim()) return alert('请输入标题');
    if (!content.trim() || content === '<br>') return alert('请输入内容');
    setLoading(true);
    try {
      const res = await api.post('/posts', { title, content, category });
      navigate(`/posts/${res.data.id}`);
    } catch (err: any) {
      alert(err.response?.data?.error || '发帖失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container create-post-page">
      <h1>发布帖子</h1>
      <form className="post-form" onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group" style={{flex:1}}>
            <label className="form-label">帖子分类</label>
            <select className="form-select" value={category} onChange={e => setCategory(e.target.value)}>
              {categories.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">标题</label>
          <input className="form-input" placeholder="请输入帖子标题" value={title} onChange={e => setTitle(e.target.value)} required />
        </div>
        <div className="form-group">
          <label className="form-label">内容</label>
          {/* Rich Text Toolbar */}
          <div className="editor-toolbar">
            <button type="button" className="toolbar-btn" onClick={() => execCommand('bold')} title="加粗"><b>B</b></button>
            <button type="button" className="toolbar-btn" onClick={() => execCommand('italic')} title="斜体"><i>I</i></button>
            <button type="button" className="toolbar-btn" onClick={() => execCommand('underline')} title="下划线"><u>U</u></button>
            <span className="toolbar-divider"></span>
            <button type="button" className="toolbar-btn" onClick={() => execCommand('formatBlock', 'h2')} title="标题">H2</button>
            <button type="button" className="toolbar-btn" onClick={() => execCommand('formatBlock', 'h3')} title="小标题">H3</button>
            <button type="button" className="toolbar-btn" onClick={() => execCommand('formatBlock', 'p')} title="正文">P</button>
            <span className="toolbar-divider"></span>
            <button type="button" className="toolbar-btn" onClick={() => execCommand('insertUnorderedList')} title="无序列表">• 列表</button>
            <button type="button" className="toolbar-btn" onClick={() => execCommand('insertOrderedList')} title="有序列表">1. 列表</button>
            <span className="toolbar-divider"></span>
            <button type="button" className="toolbar-btn" onClick={() => fileInputRef.current?.click()} title="插入图片">🖼️ 图片</button>
            <button type="button" className="toolbar-btn" onClick={() => videoInputRef.current?.click()} title="上传视频">🎬 视频</button>
            <span className="toolbar-divider"></span>
            <button type="button" className="toolbar-btn" onClick={() => {
              const url = prompt('请输入链接地址：');
              if (url) execCommand('createLink', url);
            }} title="插入链接">🔗</button>
            {uploading && <span className="toolbar-uploading">上传中...</span>}
          </div>
          {/* Editor Area */}
          <div
            ref={editorRef}
            className="rich-editor"
            contentEditable
            data-placeholder="分享你的投资知识和经验..."
            onPaste={(e) => {
              // 粘贴时保留基本格式
              const html = e.clipboardData.getData('text/html');
              if (!html) return; // let plain text paste through
            }}
          />
          {/* Hidden file inputs */}
          <input type="file" ref={fileInputRef} accept="image/*" style={{display:'none'}} onChange={handleImageUpload} />
          <input type="file" ref={videoInputRef} accept="video/*" style={{display:'none'}} onChange={handleVideoUpload} />
        </div>
        <div className="post-form-actions">
          <button type="button" className="btn btn-outline" onClick={() => navigate(-1)}>取消</button>
          <button type="submit" className="btn btn-primary" disabled={loading || uploading}>
            {loading ? '发布中...' : '发布帖子'}
          </button>
        </div>
      </form>
    </div>
  );
}
